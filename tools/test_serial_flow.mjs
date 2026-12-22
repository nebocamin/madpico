// Runs the WebSerial flows of web/index.html (reboot button, announce stamp
// after flashing / on connect) against a simulated madpico node. The mock port
// behaves like Chrome's SerialPort and arduino-pico's USB CDC (1200-baud touch).
// Time is virtual, so slow boots are simulated instantly.
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

// ---- virtual clock ----
let now = 1000000;
Date.now = () => now;
const sleep = (ms) => { now += ms; return new Promise((r) => setImmediate(r)); };

// ---- stamp miner: the real one, at low difficulty ----
new Function('globalThis', fs.readFileSync(path.join(root, 'web/stamp.js'), 'utf8'))(globalThis);
const RealStamp = globalThis.Stamp;
const TEST_BITS = 12;
const Stamp = {
	DEFAULT_BITS: TEST_BITS,
	mine: async (material, opts) => {
		let tries = 0;
		while (true) {
			const r = RealStamp.mineChunk(material, TEST_BITS, webcrypto.getRandomValues(new Uint8Array(6)), 1 << 16);
			tries += r.tries;
			if (opts.onProgress) opts.onProgress(tries, 0.1);
			if (r.stamp) return { stamp: r.stamp, tries: tries, seconds: 0.1 };
			await new Promise((res) => setImmediate(res));
		}
	}
};

// ---- mock WebSerial ----
class FakeSerial {
	constructor() { this.listeners = []; this.ports = []; this.granted = new Set(); this.chooser = null; }
	addEventListener(type, fn) { if (type === 'disconnect') this.listeners.push(fn); }
	removeEventListener(type, fn) { this.listeners = this.listeners.filter((f) => f !== fn); }
	async getPorts() { return this.ports.filter((p) => this.granted.has(p) && p.present); }
	async requestPort() {
		const p = this.chooser ? this.chooser() : null;
		if (!p) { const e = new Error('No port selected by the user.'); e.name = 'NotFoundError'; throw e; }
		this.granted.add(p);
		return p;
	}
	emitDisconnect(port) { for (const fn of this.listeners.slice()) fn({ target: port }); }
}
const serial = new FakeSerial();

// A madpico node: answers '!' commands once setup() is done, reboots into
// BOOTSEL on the 1200-baud touch (arduino-pico SerialUSB::checkSerialReset).
class FakePico {
	constructor(opts = {}) {
		const appear = opts.appearAfter || 0;
		this.stamp = opts.stamp || 'none';
		this.material = webcrypto.getRandomValues(new Uint8Array(64));
		this.heldElsewhere = !!opts.heldElsewhere;
		this.noTouch = !!opts.noTouch;
		this.rebootedToBootsel = false;
		this.bootedAt = now + appear + (opts.bootMs || 0);
		this.loseAt = opts.loseAfter ? now + opts.loseAfter : 0;
		this.rx = [];
		this.port = new FakePort(this, now + appear);
	}
}

class FakePort {
	constructor(dev, appearAt) {
		this.dev = dev; this.appearAt = appearAt; this.gone = false;
		this.isOpen = false; this.baud = 0; this.dtr = false;
		this.readable = null; this.writable = null; this.pumping = false;
	}
	get present() { return now >= this.appearAt && !this.gone; }
	getInfo() { return { usbVendorId: 0x2E8A, usbProductId: 0xF00F }; }
	async open(opts) {
		if (this.isOpen) { const e = new Error('The port is already open.'); e.name = 'InvalidStateError'; throw e; }
		if (!this.present || this.dev.heldElsewhere) { const e = new Error('Failed to open serial port.'); e.name = 'NetworkError'; throw e; }
		this.isOpen = true;
		this.baud = opts.baudRate;
		this.dtr = true; // the OS raises DTR on open
		const port = this;
		this.readable = new ReadableStream({ start(c) { port.ctrl = c; } });
		this.writable = new WritableStream({ write(chunk) { port.onWrite(chunk); } });
		this.touchCheck();
	}
	async setSignals(s) {
		if (!this.isOpen) throw new Error('port not open');
		if (this.gone) { const e = new Error('The device has been lost.'); e.name = 'NetworkError'; throw e; }
		if ('dataTerminalReady' in s) this.dtr = s.dataTerminalReady;
		this.touchCheck();
	}
	touchCheck() {
		if (!this.dev.noTouch && this.baud === 1200 && !this.dtr && !this.gone) {
			this.dev.rebootedToBootsel = true;
			this.lose();
		}
	}
	lose() {
		this.gone = true;
		try { if (this.ctrl) this.ctrl.error(Object.assign(new Error('The device has been lost.'), { name: 'NetworkError' })); } catch {}
		setImmediate(() => serial.emitDisconnect(this));
	}
	async close() {
		// like Chrome: close() rejects while a reader/writer still holds the streams
		if (this.readable && this.readable.locked) throw new TypeError('Cannot cancel a locked stream');
		if (this.writable && this.writable.locked) throw new TypeError('Cannot abort a locked stream');
		if (!this.isOpen) { const e = new Error('The port is already closed.'); e.name = 'InvalidStateError'; throw e; }
		this.isOpen = false;
		try { if (this.ctrl) this.ctrl.close(); } catch {}
		this.readable = null; this.writable = null;
	}
	onWrite(chunk) {
		for (const b of chunk) this.dev.rx.push(b);
		this.pump();
	}
	send(line) { try { this.ctrl.enqueue(new TextEncoder().encode(line + '\r\n')); } catch {} }
	pump() {
		if (!this.isOpen || this.gone) return;
		if (this.dev.loseAt && now >= this.dev.loseAt) { this.lose(); return; }
		if (now < this.dev.bootedAt) {
			// still in setup(): input stays queued in the USB buffer
			if (!this.pumping) {
				this.pumping = true;
				setImmediate(() => { this.pumping = false; this.pump(); });
			}
			return;
		}
		// loop(): every complete line in the buffer is handled at once
		while (true) {
			const nl = this.dev.rx.indexOf(10);
			if (nl < 0) break;
			const line = new TextDecoder().decode(new Uint8Array(this.dev.rx.splice(0, nl + 1))).trim();
			if (!line.startsWith('!')) continue;
			const [cmd, arg] = line.slice(1).split(' ');
			const hex = (b) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
			if (cmd === 'ping') this.send('!ok madpico test');
			else if (cmd === 'stampinfo') {
				this.send('!ok ' + hex(this.dev.material) + ' ' + this.dev.stamp + (this.dev.stamp === 'valid' ? ' 25' : ''));
			} else if (cmd === 'stamp') {
				const bytes = new Uint8Array(arg.match(/../g).map((h) => parseInt(h, 16)));
				const bits = RealStamp.leadingZeroBits(this.dev.material, bytes);
				if (bits >= TEST_BITS) { this.dev.stamp = 'valid'; this.send('!ok ' + bits); }
				else this.send('!err stamp has ' + bits + ' bits');
			} else this.send('!err unknown command');
		}
	}
}

// ---- load the app code from web/index.html ----
const html = fs.readFileSync(path.join(root, 'web/index.html'), 'utf8');
const js = html.split('<script type="module">')[1].split('</script>')[0];
function between(start, end) {
	const i = js.indexOf(start);
	const j = js.indexOf(end, i);
	assert.ok(i >= 0 && j > i, 'section not found in index.html: ' + start);
	return js.slice(i, j);
}
const appCode = [
	between('function hostOs()', 'function fprogress'),
	between('function waitForSerialDisconnect', 'async function flashFirmware'),
	between('/* ---------------- announce stamp', 'if (!window.isSecureContext)'),
	between('class PicoSerial {', '/* ---------------- editor + sync'),
	between('async function disconnect()', 'async function selectRemote'),
].join('\n');

const log = [];
const statuses = [];
const deps = {
	t: (key) => key,
	sleep: sleep,
	flog: (key) => log.push(key),
	flogUpdate: (key) => { if (log[log.length - 1] !== key) log.push(key); },
	setStatus: (key) => statuses.push({ key: key, busy: app.busy }),
	setConn: () => {},
	renderFileList: () => {},
	Stamp: Stamp,
	navigator: { serial: serial, platform: 'Linux x86_64' },
	// waitForSerialDisconnect() uses a real timeout; keep the "no reaction" case short
	setTimeout: (fn, ms) => setTimeout(fn, Math.min(ms, 200)),
};
const app = new Function('deps', `
	const { t, sleep, flog, flogUpdate, setStatus, setConn, renderFileList, Stamp, navigator, setTimeout } = deps;
	let busy = false, remoteFiles = [], selectedRemote = null, lastDf = null;
	${appCode}
	const pico = new PicoSerial();
	return { pico, rebootToBootloader, ensureStamp, get busy() { return busy; }, get nodeAddress() { return nodeAddress; } };
`)(deps);
const pico = app.pico;

// ---- scenarios ----
function addDevice(opts = {}) {
	const dev = new FakePico(opts);
	serial.ports.push(dev.port);
	if (opts.granted !== false) serial.granted.add(dev.port);
	return dev;
}
const statusKeys = () => statuses.map((s) => s.key);
let failed = 0;
async function scenario(name, fn) {
	log.length = 0; statuses.length = 0;
	serial.ports = []; serial.granted.clear(); serial.chooser = null;
	try {
		await fn();
	} catch (e) {
		failed++;
		console.error('FAIL ' + name + ': ' + e.message +
			'\n     log=' + JSON.stringify(log) + ' status=' + JSON.stringify(statusKeys()));
	} finally {
		await pico.disconnect();
	}
}

await scenario('reboot button while Write/Sync holds the port', async () => {
	const dev = addDevice();
	serial.chooser = () => dev.port; // Chrome hands out the same, already open port
	await pico.connect(dev.port);
	await app.rebootToBootloader();
	assert.ok(dev.rebootedToBootsel, 'device did not reboot');
	assert.deepEqual(log, ['rebootTriggered']);
	assert.equal(pico.connected, false);
});

await scenario('reboot button via port chooser', async () => {
	const dev = addDevice({ granted: false });
	serial.chooser = () => dev.port;
	await app.rebootToBootloader();
	assert.ok(dev.rebootedToBootsel);
	assert.deepEqual(log, ['rebootTriggered']);
});

await scenario('reboot button: chooser cancelled (e.g. already in BOOTSEL)', async () => {
	await app.rebootToBootloader();
	assert.deepEqual(log, ['rebootNoPort']);
});

await scenario('reboot button: port held by another program', async () => {
	const dev = addDevice({ heldElsewhere: true });
	serial.chooser = () => dev.port;
	await app.rebootToBootloader();
	assert.ok(!dev.rebootedToBootsel);
	assert.deepEqual(log, ['rebootFailed', 'serialBusy']);
});

await scenario('reboot button: firmware without 1200-baud reset', async () => {
	const dev = addDevice({ noTouch: true });
	serial.chooser = () => dev.port;
	await app.rebootToBootloader();
	assert.deepEqual(log, ['rebootNoReaction']);
	assert.equal(dev.port.isOpen, false);
});

await scenario('after flash: slow first boot, missing stamp is mined and stored', async () => {
	const dev = addDevice({ appearAfter: 2000, bootMs: 40000, stamp: 'none' });
	await app.ensureStamp({ afterFlash: true });
	assert.equal(dev.stamp, 'valid');
	assert.deepEqual(log.filter((k) => k !== 'stampProgress'),
		['stampWaiting', 'stampConnecting', 'stampMining', 'stampStoring', 'stampDone']);
	assert.equal(dev.port.isOpen, false, 'serial port must be released after flashing');
});

await scenario('after flash: stamp already valid (identity kept in LittleFS)', async () => {
	const dev = addDevice({ appearAfter: 1000, bootMs: 8000, stamp: 'valid' });
	await app.ensureStamp({ afterFlash: true });
	assert.deepEqual(log, ['stampWaiting', 'stampConnecting', 'stampAlreadyValid']);
	assert.equal(dev.port.isOpen, false);
	// the node address shown to the user is the destination hash at the start of the material
	assert.equal(app.nodeAddress, Buffer.from(dev.material.subarray(0, 16)).toString('hex'));
});

await scenario('Write tab: disconnect forgets the node address', async () => {
	const dev = addDevice({ stamp: 'valid' });
	await pico.connect(dev.port);
	await app.ensureStamp({ auto: true });
	assert.equal(app.nodeAddress.length, 32);
	await app.rebootToBootloader();
	assert.equal(app.nodeAddress, null);
});

await scenario('after flash: no granted port gives a hint and never opens a chooser', async () => {
	addDevice({ granted: false, appearAfter: 1000 });
	serial.chooser = () => { throw new Error('chooser opened without a click'); };
	await app.ensureStamp({ afterFlash: true });
	assert.deepEqual(log, ['stampWaiting', 'stampNeedClick']);
});

await scenario('after flash: Pico unplugged while booting', async () => {
	addDevice({ appearAfter: 500, bootMs: 60000, loseAfter: 5000 });
	await app.ensureStamp({ afterFlash: true });
	assert.deepEqual(log, ['stampWaiting', 'stampConnecting', 'stampDeferred']);
	assert.equal(pico.connected, false);
});

await scenario('Write/Sync connected: valid stamp check stays silent', async () => {
	const dev = addDevice({ stamp: 'valid' });
	await pico.connect(dev.port);
	await app.ensureStamp({ auto: true });
	assert.deepEqual(log, []);
	assert.deepEqual(statusKeys(), []);
	assert.equal(pico.connected, true, 'must keep the Write/Sync connection');
	assert.equal(app.busy, false);
});

await scenario('Write/Sync connected: missing stamp mined while editing is blocked', async () => {
	const dev = addDevice({ stamp: 'none' });
	await pico.connect(dev.port);
	await app.ensureStamp({ auto: true });
	assert.equal(dev.stamp, 'valid');
	assert.deepEqual(statusKeys().filter((k) => k !== 'stampProgress'), ['stampMining', 'stampStoring', 'stampDone']);
	assert.ok(statuses.every((s) => s.busy), 'busy must be set while stamping');
	assert.equal(app.busy, false);
	assert.match(await pico.ping(), /madpico/, 'protocol out of sync afterwards');
});

await scenario('"Set announce stamp" uses the granted port without a chooser', async () => {
	const dev = addDevice({ stamp: 'none' });
	serial.chooser = () => { throw new Error('should use the granted port'); };
	await app.ensureStamp();
	assert.equal(dev.stamp, 'valid');
	assert.equal(dev.port.isOpen, false);
});

if (failed) process.exit(1);
console.log('OK: WebSerial flows (reboot to bootloader, announce stamp after flashing and on connect)');
