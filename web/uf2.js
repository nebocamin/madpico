// SPDX-License-Identifier: Apache-2.0
(function (root) {
	'use strict';

	const MAGIC = 'MADPCFG1';
	const CONFIG_SIZE = 256;
	const BLOCK_SIZE = 512;
	const MAGIC_START_0 = 0x0A324655;
	const MAGIC_START_1 = 0x9E5D5157;
	const MAGIC_END = 0x0AB16F30;
	const RP2350_ARM_S_FAMILY = 0xE48BFF59;
	const SECTOR_SIZE = 4096;
	const encoder = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;

	function ascii(str) {
		if (!encoder) throw new Error('TextEncoder is not available');
		return encoder.encode(str);
	}

	function crc32(bytes) {
		let crc = 0xFFFFFFFF;
		for (let i = 0; i < bytes.length; ++i) {
			crc ^= bytes[i];
			for (let k = 0; k < 8; ++k) {
				crc = (crc >>> 1) ^ (0xEDB88320 & (0 - (crc & 1)));
			}
		}
		return (crc ^ 0xFFFFFFFF) >>> 0;
	}

	function parse(data) {
		const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
		if (bytes.length === 0 || bytes.length % BLOCK_SIZE !== 0) {
			throw new Error('Ungültige UF2-Datei: Länge ist kein Vielfaches von 512');
		}
		const blocks = [];
		for (let offset = 0; offset < bytes.length; offset += BLOCK_SIZE) {
			const view = new DataView(bytes.buffer, bytes.byteOffset + offset, BLOCK_SIZE);
			if (view.getUint32(0, true) !== MAGIC_START_0 ||
				view.getUint32(4, true) !== MAGIC_START_1 ||
				view.getUint32(508, true) !== MAGIC_END) {
				throw new Error('Ungültiger UF2-Block bei Offset ' + offset);
			}
			const family = view.getUint32(28, true);
			if (family !== RP2350_ARM_S_FAMILY) {
				throw new Error('Falsche UF2-Familie 0x' + family.toString(16) + ' (RP2350 ARM-S erwartet)');
			}
			const payloadSize = view.getUint32(16, true);
			if (payloadSize > 256) throw new Error('UF2-Block mit unzulässiger Nutzlastgröße');
			blocks.push({
				offset: offset,
				targetAddr: view.getUint32(12, true),
				payload: bytes.subarray(offset + 32, offset + 32 + payloadSize),
			});
		}
		return blocks;
	}

	function find(haystack, needle) {
		outer: for (let i = 0; i <= haystack.length - needle.length; ++i) {
			for (let j = 0; j < needle.length; ++j) {
				if (haystack[i + j] !== needle[j]) continue outer;
			}
			return i;
		}
		return -1;
	}

	function putString(target, offset, maxLen, value, label) {
		const encoded = ascii(value || '');
		if (encoded.length > maxLen - 1) {
			throw new Error(label + ' ist zu lang (max. ' + (maxLen - 1) + ' Bytes)');
		}
		target.set(encoded, offset);
	}

	function makeConfig(settings) {
		const config = new Uint8Array(CONFIG_SIZE);
		const view = new DataView(config.buffer);
		config.set(ascii(MAGIC), 0);
		view.setUint32(8, 1, true);
		putString(config, 16, 32, settings.ssid, 'SSID');
		putString(config, 48, 64, settings.password, 'Passwort');
		putString(config, 112, 64, settings.tcpHost, 'TCP-Ziel');
		let port = Number(settings.tcpPort);
		if (!Number.isInteger(port) || port < 1 || port > 65535) {
			throw new Error('TCP-Port muss zwischen 1 und 65535 liegen');
		}
		view.setUint16(176, port, true);
		putString(config, 178, 32, settings.nodeName, 'Knotenname');
		view.setUint32(12, crc32(config.subarray(16)), true);
		return config;
	}

	function writeAt(data, blocks, addr, bytes) {
		const end = addr + bytes.length;
		for (const block of blocks) {
			const start = Math.max(addr, block.targetAddr);
			const stop = Math.min(end, block.targetAddr + block.payload.length);
			if (start >= stop) continue;
			const outOffset = block.offset + 32 + (start - block.targetAddr);
			data.set(bytes.subarray(start - addr, stop - addr), outOffset);
		}
	}

	function extractConfig(data) {
		const blocks = parse(data);
		const magic = ascii(MAGIC);
		let found = null;
		for (const block of blocks) {
			const pos = find(block.payload, magic);
			if (pos < 0) continue;
			if (found) throw new Error('Mehrere Konfigurationsblöcke in der Firmware gefunden');
			found = { addr: block.targetAddr + pos, config: block.payload.subarray(pos, pos + CONFIG_SIZE) };
		}
		if (!found) throw new Error('Kein Konfigurationsblock in der Firmware gefunden');
		if (found.config.length !== CONFIG_SIZE) {
			throw new Error('Konfigurationsblock liegt über einer Blockgrenze');
		}
		return found;
	}

	function patch(data, settings) {
		const bytes = new Uint8Array(data);
		const blocks = parse(bytes);
		const spot = extractConfig(bytes);
		const config = makeConfig(settings);
		writeAt(bytes, blocks, spot.addr, config);
		return bytes;
	}

	// One write+erase per 4 KB sector. Erasing a sector twice would delete
	// data written for a neighbouring UF2 block.
	function sectors(data) {
		const blocks = parse(data);
		const groups = new Map();
		for (const block of blocks) {
			const sectorStart = Math.floor(block.targetAddr / SECTOR_SIZE) * SECTOR_SIZE;
			if (!groups.has(sectorStart)) groups.set(sectorStart, []);
			groups.get(sectorStart).push(block);
		}
		const result = [];
		for (const [addr, group] of groups) {
			let end = addr;
			for (const block of group) end = Math.max(end, block.targetAddr + block.payload.length);
			const buf = new Uint8Array(end - addr).fill(0xFF);
			for (const block of group) buf.set(block.payload, block.targetAddr - addr);
			result.push({ addr: addr, data: buf });
		}
		result.sort((a, b) => a.addr - b.addr);
		return result;
	}

	root.UF2Patch = {
		MAGIC: MAGIC,
		CONFIG_SIZE: CONFIG_SIZE,
		crc32: crc32,
		parse: parse,
		patch: patch,
		extractConfig: extractConfig,
		sectors: sectors,
		makeConfig: makeConfig,
	};
})(typeof globalThis !== 'undefined' ? globalThis : this);
