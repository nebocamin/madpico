// Verifies the browser announce-stamp miner against Node's SHA-256.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
if (!globalThis.crypto) Object.defineProperty(globalThis, 'crypto', { value: crypto.webcrypto, configurable: true });
new Function('globalThis', fs.readFileSync(path.join(root, 'web/stamp.js'), 'utf8'))(globalThis);
const Stamp = globalThis.Stamp;

function toHex(b) { return Buffer.from(b).toString('hex'); }
function leadingZeros(bytes) {
	return 256 - BigInt('0x' + toHex(bytes)).toString(2).length;
}

for (const len of [0, 1, 14, 41, 42, 55, 56, 57, 63, 64, 65, 78, 96, 128, 200]) {
	const data = crypto.randomBytes(len);
	assert.equal(toHex(Stamp.sha256(data)), crypto.createHash('sha256').update(data).digest('hex'),
		'sha256 mismatch at length ' + len);
}

for (const len of [64, 41, 70, 55]) {
	const material = crypto.randomBytes(len);
	const prefix = crypto.randomBytes(6);
	const res = Stamp.mineChunk(material, 16, prefix, 1 << 21);
	assert.ok(res.stamp, 'no stamp found for material length ' + len);
	assert.equal(res.stamp.length, 14);
	assert.deepEqual(Array.from(res.stamp.subarray(0, 6)), Array.from(prefix));
	const hash = crypto.createHash('sha256').update(Buffer.concat([material, Buffer.from(res.stamp)])).digest();
	assert.ok(leadingZeros(hash) >= 16, 'stamp below target for length ' + len);
	assert.equal(Stamp.leadingZeroBits(material, res.stamp), leadingZeros(hash),
		'leadingZeroBits mismatch for length ' + len);
}

// The generated Web Worker source must be self-contained and mine valid stamps.
let posted = null;
const self = {
	crypto: globalThis.crypto,
	postMessage: (msg) => { posted = msg; }
};
new Function('self', Stamp.workerSource())(self);
const wMaterial = crypto.randomBytes(64);
self.onmessage({ data: { material: wMaterial, bits: 16, count: 1 << 20 } });
assert.ok(posted && posted.stamp, 'worker did not find a stamp');
assert.ok(leadingZeros(crypto.createHash('sha256')
	.update(Buffer.concat([wMaterial, Buffer.from(posted.stamp)])).digest()) >= 16);

console.log('OK: browser announce-stamp miner (SHA-256, PoW, Web Worker)');
