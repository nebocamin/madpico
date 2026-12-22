// SPDX-License-Identifier: Apache-2.0
// Format conversions between Markdown, Gemtext (.gmi) and Micron (.mu).
// Micron output for Markdown delegates to Md2Mu (md2mu.js); Gemtext -> Micron
// mirrors backup/gmi2mu.py. No external dependencies.
(function (root) {
	'use strict';

	function toLines(text) {
		let s = String(text == null ? '' : text).replace(/\r\n?/g, '\n');
		let lines = s.split('\n');
		if (lines.length && lines[lines.length - 1] === '') lines.pop();
		return lines;
	}

	function join(lines) {
		if (!lines.length) return '';
		return lines.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
	}

	function escMu(text) {
		return String(text).replace(/\\/g, '\\\\').replace(/`/g, '\\`');
	}

	function escMuLine(text) {
		if (text.length > 0 && '#><-'.indexOf(text[0]) !== -1) {
			return '\\' + text[0] + escMu(text.slice(1));
		}
		return escMu(text);
	}

	function linkLabel(text) {
		return String(text).replace(/`/g, "'").replace(/]/g, ')').trim();
	}

	function normalizeTarget(target, pagePrefix) {
		let t = String(target || '').trim();
		if (!t) return '';
		if (t.startsWith(':/page/') || t.startsWith(':/file/') || t.startsWith('lxmf@') || t.startsWith('nomadnetwork://')) return t;
		if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(t) || t.startsWith('//')) return t;
		if (t.startsWith('#')) return t;
		let path = t.split('#')[0].split('?')[0].replace(/\\/g, '/');
		let base = path;
		if (base.endsWith('/')) base += 'index.mu';
		else if (base.endsWith('.md') || base.endsWith('.markdown')) base = base.replace(/\.(md|markdown)$/, '.mu');
		else if (base.endsWith('.gmi') || base.endsWith('.gemini')) base = base.replace(/\.(gmi|gemini)$/, '.mu');
		else if (!base.endsWith('.mu')) base += '.mu';
		base = base.replace(/^\/+/, '');
		return (pagePrefix || ':/page/') + base;
	}

	/* ---------------- Gemtext -> Micron ---------------- */
	function gmi2mu(gmi, opts) {
		opts = opts || {};
		let pagePrefix = opts.pagePrefix || ':/page/';
		let filePrefix = opts.filePrefix || ':/file/';
		let out = [];
		let inPre = false;

		for (let line of toLines(gmi)) {
			if (line.startsWith('```')) {
				inPre = !inPre;
				out.push('`=');
				continue;
			}
			if (inPre) {
				out.push(line === '`=' ? '\\`=' : line);
				continue;
			}
			if (/^\s*$/.test(line)) {
				out.push('');
				continue;
			}
			let h = line.match(/^(#{1,3})\s*(.*)$/);
			if (h) {
				let text = h[2].trim();
				out.push('>'.repeat(h[1].length) + (text.startsWith('>') ? '\\' : '') + escMu(text));
				continue;
			}
			let link = line.match(/^=>\s*(\S+)(?:\s+(.*))?$/);
			if (link) {
				let url = link[1];
				let label = (link[2] || '').trim();
				if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(url) || url.startsWith('//')) {
					out.push((label ? escMuLine(label) + ': ' : '') + '`*' + escMu(url) + '`*');
				} else if (url.startsWith(':/')) {
					out.push('`[' + linkLabel(label || url) + '`' + url + ']');
				} else {
					let path = url.split('#')[0].split('?')[0];
					if (path === '' || path.endsWith('/')) path += 'index.gmi';
					path = path.replace(/^\/+/, '');
					while (path.startsWith('../')) path = path.slice(3);
					let target = path.endsWith('.gmi') || path.endsWith('.gemini')
						? pagePrefix + path.replace(/\.(gmi|gemini)$/, '.mu')
						: filePrefix + path;
					out.push('`[' + linkLabel(label || url) + '`' + target + ']');
				}
				continue;
			}
			if (/^\*\s+/.test(line)) {
				out.push(' \u2022 ' + escMu(line.slice(2).trim()));
				continue;
			}
			let quote = line.match(/^>\s?(.*)$/);
			if (quote) {
				out.push(' \u2503 `*' + escMu(quote[1].trim()) + '`*');
				continue;
			}
			out.push(escMuLine(line));
		}
		if (inPre) out.push('`=');
		return join(out);
	}

	/* ---------------- Micron -> Markdown ---------------- */
	// Inline Micron markup -> Markdown plain/inline equivalents.
	function inlineMuToMd(text) {
		// Older converters escaped the backticks of generated Micron markup;
		// recover those tokens while keeping escaped literal backticks intact.
		text = String(text).replace(/\\`(?=[!*_~\[\]])/g, '`');
		let out = '';
		let i = 0;
		while (i < text.length) {
			// escaped character
			if (text[i] === '\\' && i + 1 < text.length) {
				let c = text[i + 1];
				out += '\\' + c;
				i += 2;
				continue;
			}
			// link `[label`:target]
			if (text.startsWith('`[', i)) {
				let close = text.indexOf('`', i + 2);
				if (close !== -1 && text[close + 1] === ':') {
					let end = text.indexOf(']', close + 2);
					if (end !== -1) {
						let label = text.slice(i + 2, close).replace(/]/g, ')').trim();
						let target = text.slice(close + 2, end).trim();
						out += '[' + inlineMuToMd(label) + '](' + target + ')';
						i = end + 1;
						continue;
					}
				}
			}
			// emphasis / inline code `!...`!, `*...`*, `_...`_, `~...`~
			let m = text.slice(i).match(/^`([!*_~])([\s\S]+?)`\1/);
			if (m) {
				let inner = inlineMuToMd(m[2]);
				if (m[1] === '!') out += '**' + inner + '**';
				else if (m[1] === '~') out += '~~' + inner + '~~';
				else out += '*' + inner + '*';
				i += m[0].length;
				continue;
			}
			out += text[i];
			i++;
		}
		return out;
	}

	function mu2md(mu) {
		let out = [];
		let inPre = false;
		for (let line of toLines(mu)) {
			if (line === '`=') {
				inPre = !inPre;
				out.push('```');
				continue;
			}
			if (inPre) {
				out.push(line);
				continue;
			}
			if (/^\s*$/.test(line)) {
				out.push('');
				continue;
			}
			// depth reset marker
			if (line === '<') continue;
			// horizontal rule
			if (line === '-') {
				out.push('---');
				continue;
			}
			// headings >>> -> ###
			let h = line.match(/^(>{1,6})(.*)$/);
			if (h) {
				let level = Math.min(h[1].length, 6);
				let text = inlineMuToMd(h[2].trim());
				out.push('#'.repeat(level) + ' ' + text);
				continue;
			}
			// blockquote: " ┃ `*...`*"
			let bq = line.match(/^\s*\u2503\s*`\*([\s\S]*)`\*\s*$/);
			if (bq) {
				out.push('> ' + inlineMuToMd(bq[1].trim()));
				continue;
			}
			// bullet / ordered list
			let ul = line.match(/^\s*\u2022\s+(.*)$/);
			if (ul) {
				out.push('- ' + inlineMuToMd(ul[1].trim()));
				continue;
			}
			let ol = line.match(/^\s*(\d+)\.\s+(.*)$/);
			if (ol) {
				out.push(ol[1] + '. ' + inlineMuToMd(ol[2].trim()));
				continue;
			}
			let conv = inlineMuToMd(line);
			// prevent accidental heading / list / quote syntax after unescaping
			if (/^#{1,6}(\s|$)|^[>*+-](\s|$)/.test(conv)) conv = '\\' + conv[0] + conv.slice(1);
			out.push(conv);
		}
		return join(out);
	}

	/* ---------------- Markdown -> Gemtext ---------------- */
	function inlineMdToGmi(text) {
		return String(text)
			.replace(/\\([\\`*_[\]#><-])/g, '$1')
			.replace(/`([^`]+)`/g, '`$1`')
			.replace(/\*\*([^*]+)\*\*/g, '$1')
			.replace(/__([^_]+)__/g, '$1')
			.replace(/\*([^*]+)\*/g, '$1')
			.replace(/_([^_]+)_/g, '$1');
	}

	function extractMdLinks(text) {
		let links = [];
		let out = '';
		let i = 0;
		while (i < text.length) {
			if (text[i] === '\\' && i + 1 < text.length) {
				out += text[i + 1];
				i += 2;
				continue;
			}
			if (text[i] === '[') {
				let depth = 0, close = -1;
				for (let j = i; j < text.length; j++) {
					if (text[j] === '[') depth++;
					else if (text[j] === ']') { depth--; if (depth === 0) { close = j; break; } }
				}
				if (close !== -1 && text[close + 1] === '(') {
					let end = text.indexOf(')', close + 2);
					if (end !== -1) {
						let label = inlineMdToGmi(text.slice(i + 1, close));
						let target = text.slice(close + 2, end).trim();
						links.push({ target: normalizeTarget(target), label: label || target });
						out += label;
						i = end + 1;
						continue;
					}
				}
			}
			out += text[i];
			i++;
		}
		return { text: out, links: links };
	}

	function md2gmi(md) {
		let out = [];
		let inCode = false;
		for (let line of toLines(md)) {
			let fence = line.match(/^```/);
			if (fence) {
				inCode = !inCode;
				out.push('```');
				continue;
			}
			if (inCode) {
				out.push(line);
				continue;
			}
			if (/^\s*$/.test(line)) {
				out.push('');
				continue;
			}
			let h = line.match(/^(#{1,3})\s+(.*)$/);
			if (h) {
				let text = h[2].replace(/\s+#+\s*$/, '').trim();
				let r = extractMdLinks(text);
				out.push('#'.repeat(h[1].length) + ' ' + r.text);
				for (let l of r.links) out.push('=> ' + l.target + ' ' + l.label);
				continue;
			}
			if (/^(\*{3,}|-{3,}|_{3,})\s*$/.test(line)) {
				out.push('---');
				continue;
			}
			let bq = line.match(/^>\s?(.*)$/);
			if (bq) {
				let r = extractMdLinks(bq[1]);
				out.push('> ' + r.text);
				for (let l of r.links) out.push('=> ' + l.target + ' ' + l.label);
				continue;
			}
			let ul = line.match(/^\s*[-*+]\s+(.*)$/);
			if (ul) {
				let r = extractMdLinks(ul[1]);
				out.push('* ' + r.text);
				for (let l of r.links) out.push('=> ' + l.target + ' ' + l.label);
				continue;
			}
			let ol = line.match(/^\s*(\d+)[.)]\s+(.*)$/);
			if (ol) {
				let r = extractMdLinks(ol[2]);
				out.push('* ' + ol[1] + '. ' + r.text);
				for (let l of r.links) out.push('=> ' + l.target + ' ' + l.label);
				continue;
			}
			let r = extractMdLinks(line);
			let plain = r.text;
			if (/^#{1,3}(\s|$)/.test(plain)) plain = '\\' + plain;
			out.push(plain);
			for (let l of r.links) out.push('=> ' + l.target + ' ' + l.label);
		}
		return join(out);
	}

	/* ---------------- Gemtext -> Markdown ---------------- */
	function gmi2md(gmi) {
		let out = [];
		let inCode = false;
		for (let line of toLines(gmi)) {
			if (line.startsWith('```')) {
				inCode = !inCode;
				out.push('```');
				continue;
			}
			if (inCode) {
				out.push(line);
				continue;
			}
			if (/^\s*$/.test(line)) {
				out.push('');
				continue;
			}
			let h = line.match(/^(#{1,3})\s*(.*)$/);
			if (h) {
				let text = h[2].trim().replace(/^\\/, '');
				out.push('#'.repeat(h[1].length) + ' ' + text);
				continue;
			}
			let link = line.match(/^=>\s*(\S+)(?:\s+(.*))?$/);
			if (link) {
				let url = link[1];
				let label = (link[2] || '').trim();
				if (url.startsWith(':/page/') && (url.endsWith('.gmi') || url.endsWith('.gemini'))) {
					url = url.replace(/\.(gmi|gemini)$/, '.mu');
				}
				out.push('[' + (label || url) + '](' + url + ')');
				continue;
			}
			if (/^\*\s+/.test(line)) {
				out.push('- ' + line.slice(2).trim());
				continue;
			}
			let bq = line.match(/^>\s?(.*)$/);
			if (bq) {
				out.push('> ' + bq[1].trim());
				continue;
			}
			out.push(line.startsWith('\\#') ? line.slice(1) : line);
		}
		return join(out);
	}

	/* ---------------- dispatch ---------------- */
	function md2mu(md, opts) {
		if (root.Md2Mu && typeof root.Md2Mu.convert === 'function') {
			return root.Md2Mu.convert(md, opts);
		}
		return gmi2mu(md2gmi(md), opts); // fallback only if md2mu.js is absent
	}

	function convert(from, to, text, opts) {
		if (!text || from === to) return text;
		if (from === 'md') {
			if (to === 'mu') return md2mu(text, opts);
			if (to === 'gmi') return md2gmi(text);
		} else if (from === 'gmi') {
			if (to === 'mu') return gmi2mu(text, opts);
			if (to === 'md') return gmi2md(text);
		} else if (from === 'mu') {
			if (to === 'md') return mu2md(text);
			if (to === 'gmi') return md2gmi(mu2md(text));
		}
		return text;
	}

	root.TextConv = {
		convert: convert,
		md2mu: md2mu,
		mu2md: mu2md,
		md2gmi: md2gmi,
		gmi2md: gmi2md,
		gmi2mu: gmi2mu,
		normalizeTarget: normalizeTarget
	};
})(typeof globalThis !== 'undefined' ? globalThis : this);
