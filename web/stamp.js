// SPDX-License-Identifier: Apache-2.0
// RNS 1.6.2 announce stamp miner for the browser (same PoW as tools/madpico.py).
//
// A 14-byte stamp is valid for `material` when SHA-256(material + stamp) has at
// least 25 leading zero bits (required value 23.5, like Python RNS). `material`
// comes from the node via `!stampinfo`. Mining runs in Web Workers with a
// pure-JS SHA-256 that pre-hashes the material once, so each candidate only
// needs one final compression block.
(function (root) {
	'use strict';

	const STAMP_SIZE = 14;
	const DEFAULT_BITS = 25;
	const CHUNK = 1 << 17;
	const EMPTY = new Uint8Array(0);

	const K = new Uint32Array([
		0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
		0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
		0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
		0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
		0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
		0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
		0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
		0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
	]);
	const INIT = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
		0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];

	function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }

	// Single-threaded per realm (each Web Worker has its own W).
	const W = new Uint32Array(64);

	function compress(state, block) {
		for (let i = 0; i < 16; ++i) {
			const j = i * 4;
			W[i] = (block[j] << 24) | (block[j + 1] << 16) | (block[j + 2] << 8) | block[j + 3];
		}
		for (let i = 16; i < 64; ++i) {
			const x = W[i - 15], y = W[i - 2];
			const s0 = rotr(x, 7) ^ rotr(x, 18) ^ (x >>> 3);
			const s1 = rotr(y, 17) ^ rotr(y, 19) ^ (y >>> 10);
			W[i] = (W[i - 16] + s0 + W[i - 7] + s1) | 0;
		}
		let a = state[0], b = state[1], c = state[2], d = state[3];
		let e = state[4], f = state[5], g = state[6], h = state[7];
		for (let i = 0; i < 64; ++i) {
			const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
			const ch = (e & f) ^ (~e & g);
			const t1 = (h + S1 + ch + K[i] + W[i]) | 0;
			const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
			const maj = (a & b) ^ (a & c) ^ (b & c);
			const t2 = (S0 + maj) | 0;
			h = g; g = f; f = e; e = (d + t1) | 0;
			d = c; c = b; b = a; a = (t1 + t2) | 0;
		}
		state[0] = (state[0] + a) | 0; state[1] = (state[1] + b) | 0;
		state[2] = (state[2] + c) | 0; state[3] = (state[3] + d) | 0;
		state[4] = (state[4] + e) | 0; state[5] = (state[5] + f) | 0;
		state[6] = (state[6] + g) | 0; state[7] = (state[7] + h) | 0;
	}

	// Pre-compress full 64-byte blocks of material, keep its remainder.
	function prepare(material) {
		const full = Math.floor(material.length / 64);
		const state = new Uint32Array(INIT);
		const block = new Uint8Array(64);
		for (let i = 0; i < full; ++i) {
			block.set(material.subarray(i * 64, i * 64 + 64));
			compress(state, block);
		}
		return { state: state, tail: material.subarray(full * 64), totalLen: material.length };
	}

	function writeLength(block, bits) {
		for (let i = 0; i < 8; ++i) block[56 + i] = Math.floor(bits / Math.pow(2, 56 - 8 * i)) & 0xFF;
	}

	// Final block(s) for prep.state + suffix, i.e. SHA-256(material + suffix).
	function finish(prep, suffix, out) {
		const tail = prep.tail;
		const bitLen = (prep.totalLen + suffix.length) * 8;
		const block = new Uint8Array(64);
		let pos = 0;
		let src = tail, i = 0;
		while (true) {
			const n = Math.min(64 - pos, src.length - i);
			if (n > 0) {
				block.set(src.subarray(i, i + n), pos);
				pos += n; i += n;
			}
			if (pos === 64) { compress(out, block); block.fill(0); pos = 0; }
			if (i < src.length) continue;
			if (src === tail) { src = suffix; i = 0; continue; }
			break;
		}
		block[pos] = 0x80;
		if (++pos > 56) { compress(out, block); block.fill(0); pos = 0; }
		writeLength(block, bitLen);
		compress(out, block);
	}

	function sha256(data) {
		const prep = prepare(data);
		const out = new Uint32Array(prep.state);
		finish(prep, EMPTY, out);
		const bytes = new Uint8Array(32);
		for (let i = 0; i < 8; ++i) {
			bytes[i * 4] = (out[i] >>> 24) & 0xFF;
			bytes[i * 4 + 1] = (out[i] >>> 16) & 0xFF;
			bytes[i * 4 + 2] = (out[i] >>> 8) & 0xFF;
			bytes[i * 4 + 3] = out[i] & 0xFF;
		}
		return bytes;
	}

	function leadingZeroBits(material, stamp) {
		const prep = prepare(material);
		const out = new Uint32Array(prep.state);
		finish(prep, stamp, out);
		let bits = 0;
		for (let i = 0; i < 8; ++i) {
			let w = out[i] >>> 0;
			if (w === 0) { bits += 32; continue; }
			while (!(w & 0x80000000)) { ++bits; w <<= 1; }
			break;
		}
		return bits;
	}

	function good(prefixWord, bits) {
		if (bits <= 32) return (prefixWord >>> (32 - bits)) === 0;
		return prefixWord === 0;
	}

	function randomBytes(n) {
		const out = new Uint8Array(n);
		if (root.crypto && root.crypto.getRandomValues) root.crypto.getRandomValues(out);
		else for (let i = 0; i < n; ++i) out[i] = Math.floor(Math.random() * 256);
		return out;
	}

	// Mines up to `count` candidates with a fixed 6-byte random prefix and an
	// 8-byte big-endian counter. Returns { stamp, tries } or { tries }.
	function mineChunk(material, bits, prefixBytes, count) {
		const prep = prepare(material);
		const offset = prep.tail.length;
		const fast = offset + STAMP_SIZE < 56;
		const stamp = new Uint8Array(STAMP_SIZE);
		stamp.set(prefixBytes, 0);
		const block = new Uint8Array(64);
		if (fast) {
			block.set(prep.tail, 0);
			block.set(prefixBytes, offset);
			block[offset + STAMP_SIZE] = 0x80;
			writeLength(block, (prep.totalLen + STAMP_SIZE) * 8);
		}
		const out = new Uint32Array(prep.state);
		let lo = 0, hi = 0;
		for (let c = 0; c < count; ++c) {
			stamp[6] = (hi >>> 24) & 0xFF; stamp[7] = (hi >>> 16) & 0xFF;
			stamp[8] = (hi >>> 8) & 0xFF;  stamp[9] = hi & 0xFF;
			stamp[10] = (lo >>> 24) & 0xFF; stamp[11] = (lo >>> 16) & 0xFF;
			stamp[12] = (lo >>> 8) & 0xFF;  stamp[13] = lo & 0xFF;
			out.set(prep.state);
			if (fast) {
				block[offset + 6] = stamp[6];  block[offset + 7] = stamp[7];
				block[offset + 8] = stamp[8];  block[offset + 9] = stamp[9];
				block[offset + 10] = stamp[10]; block[offset + 11] = stamp[11];
				block[offset + 12] = stamp[12]; block[offset + 13] = stamp[13];
				compress(out, block);
			} else {
				finish(prep, stamp, out);
			}
			if (good(out[0], bits)) return { stamp: stamp.slice(), tries: c + 1 };
			lo = (lo + 1) >>> 0;
			if (lo === 0) hi = (hi + 1) >>> 0;
		}
		return { tries: count };
	}

	function workerSource() {
		return [
			'const K = new Uint32Array(' + JSON.stringify(Array.from(K)) + ');',
			'const INIT = ' + JSON.stringify(INIT) + ';',
			'const W = new Uint32Array(64);',
			'const EMPTY = new Uint8Array(0);',
			'const STAMP_SIZE = ' + STAMP_SIZE + ';',
			rotr.toString(), compress.toString(), prepare.toString(),
			writeLength.toString(), finish.toString(), good.toString(), mineChunk.toString(),
			'self.onmessage = (e) => {',
			'  const { material, bits, count } = e.data;',
			'  const prefix = new Uint8Array(6);',
			'  if (self.crypto && self.crypto.getRandomValues) self.crypto.getRandomValues(prefix);',
			'  else for (let i = 0; i < 6; ++i) prefix[i] = Math.floor(Math.random() * 256);',
			'  const res = mineChunk(new Uint8Array(material), bits, prefix, count);',
			'  self.postMessage(res);',
			'};'
		].join('\n');
	}

	function mine(material, opts = {}) {
		const bits = opts.bits || DEFAULT_BITS;
		const size = opts.chunk || CHUNK;
		const workers = opts.workers != null ? opts.workers :
			(typeof navigator !== 'undefined' && navigator.hardwareConcurrency)
				? Math.min(4, navigator.hardwareConcurrency) : 1;
		const start = Date.now();
		let tries = 0;
		let lastProgress = 0;

		return new Promise((resolve, reject) => {
			let pool = [];
			let blobUrl = null;
			function done(stamp) {
				for (const w of pool) { try { w.terminate(); } catch {} }
				if (blobUrl) URL.revokeObjectURL(blobUrl);
				resolve({ stamp: stamp, tries: tries, seconds: (Date.now() - start) / 1000 });
			}
			function report(force) {
				const now = Date.now();
				if (opts.onProgress && (force || now - lastProgress > 900)) {
					lastProgress = now;
					opts.onProgress(tries, (now - start) / 1000);
				}
			}

			if (typeof Worker === 'undefined' || typeof Blob === 'undefined' || workers <= 1) {
				// Single-threaded fallback, yielding periodically so the UI stays responsive.
				function step() {
					const res = mineChunk(material, bits, randomBytes(6), size);
					tries += res.tries;
					report(false);
					if (res.stamp) { report(true); done(res.stamp); }
					else setTimeout(step, 0);
				}
				setTimeout(step, 0);
				return;
			}

			blobUrl = URL.createObjectURL(new Blob([workerSource()], { type: 'application/javascript' }));
			pool = [];
			let finished = false;
			for (let i = 0; i < workers; ++i) {
				let w;
				try { w = new Worker(blobUrl); }
				catch (e) { reject(e); return; }
				pool.push(w);
				w.onmessage = (e) => {
					if (finished) return;
					tries += e.data.tries;
					if (e.data.stamp) {
						finished = true;
						report(true);
						done(new Uint8Array(e.data.stamp));
					} else report(false);
				};
				w.onerror = (e) => {
					if (finished) return;
					finished = true;
					for (const o of pool) { try { o.terminate(); } catch {} }
					URL.revokeObjectURL(blobUrl);
					reject(new Error(e.message || 'stamp worker failed'));
				};
				w.postMessage({ material: material, bits: bits, count: size });
			}
		});
	}

	root.Stamp = {
		STAMP_SIZE: STAMP_SIZE,
		DEFAULT_BITS: DEFAULT_BITS,
		sha256: sha256,
		leadingZeroBits: leadingZeroBits,
		mine: mine,
		mineChunk: mineChunk,
		workerSource: workerSource
	};
})(typeof globalThis !== 'undefined' ? globalThis : this);
