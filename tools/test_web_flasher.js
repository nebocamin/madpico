// SPDX-License-Identifier: Apache-2.0
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
vm.runInThisContext(fs.readFileSync(path.join(root, 'web/uf2.js'), 'utf8'), { filename: 'uf2.js' });
const U = globalThis.UF2Patch;

const firmwarePath = process.argv[2] || path.join(root, '.pio/build/pico2w-web/firmware.uf2');
const original = new Uint8Array(fs.readFileSync(firmwarePath));
const settings = {
	ssid: 'MeinWLAN',
	password: 'geheim123',
	tcpHost: 'rns.example.org',
	tcpPort: 4242,
	nodeName: 'test-node',
};

assert.strictEqual(U.crc32(new TextEncoder().encode('123456789')), 0xCBF43926, 'CRC-32 Testvektor');

const unpatched = U.extractConfig(original);
assert.strictEqual(Buffer.from(unpatched.config.subarray(0, 8)).toString(), U.MAGIC);
assert.strictEqual(new DataView(unpatched.config.buffer, unpatched.config.byteOffset).getUint32(12, true), 0,
	'unpatches Image muss ungueltige CRC haben');
assert.strictEqual(unpatched.addr % 256, 0, 'Konfigurationsblock muss seitenausgerichtet sein');

const patched = U.patch(original, settings);
assert.strictEqual(patched.length, original.length, 'Laenge darf sich nicht aendern');

const spot = U.extractConfig(patched);
assert.strictEqual(spot.addr, unpatched.addr);
const cfg = spot.config;
const view = new DataView(cfg.buffer, cfg.byteOffset, cfg.byteLength);
const str = (offset, len) => Buffer.from(cfg.subarray(offset, offset + len)).toString('utf8').split('\0')[0];

assert.strictEqual(str(16, 32), settings.ssid);
assert.strictEqual(str(48, 64), settings.password);
assert.strictEqual(str(112, 64), settings.tcpHost);
assert.strictEqual(view.getUint16(176, true), settings.tcpPort);
assert.strictEqual(str(178, 32), settings.nodeName);
assert.strictEqual(view.getUint32(12, true), U.crc32(cfg.subarray(16)), 'CRC muss ueber die Felder stimmen');

const sectors = U.sectors(patched);
assert.ok(sectors.length > 0);
assert.ok(sectors.every(s => s.addr % 4096 === 0));
assert.ok(sectors.every(s => s.data.length > 0 && s.data.length % 256 === 0));
const expected = new Map();
for (const block of U.parse(patched)) {
	const sectorStart = Math.floor(block.targetAddr / 4096) * 4096;
	expected.set(sectorStart, Math.max(expected.get(sectorStart) || 0,
		block.targetAddr + block.payload.length - sectorStart));
}
assert.strictEqual(sectors.length, expected.size);
for (const sector of sectors) {
	assert.strictEqual(sector.data.length, expected.get(sector.addr), 'Sektoren duerfen sich nicht ueberschreiben');
}

const secretsPath = path.join(root, 'src/secrets.h');
if (fs.existsSync(secretsPath)) {
	const secrets = fs.readFileSync(secretsPath, 'utf8');
	const leaked = [];
	for (const match of secrets.matchAll(/"([^"]+)"/g)) {
		const value = match[1];
		if (value.length >= 6 && Buffer.from(original).includes(Buffer.from(value))) leaked.push(value);
	}
	assert.deepStrictEqual(leaked, [], 'lokale Secrets duerfen nicht im Web-Image stehen');
	console.log('OK: UF2-Patcher, CRC, Sektoren und Secrets geprueft (' + sectors.length + ' Sektoren)');
} else {
	console.log('OK: UF2-Patcher, CRC und Sektoren geprueft (' + sectors.length + ' Sektoren; kein lokales secrets.h vorhanden)');
}
