// SPDX-License-Identifier: Apache-2.0
// Markdown -> Micron (.mu) converter for NomadNet pages.
// Mirrors the style of tools/gmi2mu.py where sensible.
(function (root) {
	'use strict';

	function esc(text) {
		return String(text).replace(/\\/g, '\\\\').replace(/`/g, '\\`');
	}

	function escChar(ch, atLineStart) {
		if (atLineStart && '#><-'.indexOf(ch) !== -1) return '\\' + ch;
		return esc(ch);
	}

	function linkLabel(text) {
		return String(text).replace(/`/g, "'").replace(/]/g, ')').trim();
	}

	function normalizeTarget(target, pagePrefix) {
		let t = String(target || '').trim();
		if (!t) return '';
		// Already a micron/nomadnet target
		if (t.startsWith(':/page/') || t.startsWith(':/file/') || t.startsWith('lxmf@') || t.startsWith('nomadnetwork://')) return t;
		// External URL
		if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(t) || t.startsWith('//')) return t;
		// Anchor-only
		if (t.startsWith('#')) return t;
		// Local path -> page
		let path = t.split('#')[0].split('?')[0];
		let base = path.replace(/\\/g, '/');
		if (base.endsWith('/')) base += 'index.mu';
		if (base.endsWith('.md')) base = base.slice(0, -3) + '.mu';
		else if (base.endsWith('.markdown')) base = base.slice(0, -9) + '.mu';
		else if (base.endsWith('.gmi') || base.endsWith('.gemini')) base = base.slice(0, base.lastIndexOf('.')) + '.mu';
		else if (!base.endsWith('.mu')) base = base + '.mu';
		base = base.replace(/^\/+/, '');
		return (pagePrefix || ':/page/') + base;
	}

	function renderInline(text, pagePrefix, atLineStart) {
		let out = '';
		let i = 0;
		while (i < text.length) {
			// inline code
			if (text[i] === '`') {
				let end = text.indexOf('`', i + 1);
				if (end !== -1) {
					let code = text.slice(i + 1, end);
					// literal backticks are formatting in micron; escape them
					out += '`!' + esc(code) + '`!';
					i = end + 1;
					continue;
				}
			}
			// link [label](target)
			if (text[i] === '[') {
				let close = findClosingBracket(text, i);
				if (close !== -1 && text[close + 1] === '(') {
					let endParen = text.indexOf(')', close + 2);
					if (endParen !== -1) {
						let label = text.slice(i + 1, close);
						let target = text.slice(close + 2, endParen).trim();
						let resolved = normalizeTarget(target, pagePrefix);
						if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(resolved) || resolved.startsWith('//')) {
							// external/web link: micron can link, but nomadnet can't browse web.
							// keep as micron link (works as label) and also readable.
							out += '`[' + linkLabel(renderInlinePlain(label)) + '`' + resolved + ']';
						} else {
							out += '`[' + linkLabel(renderInlinePlain(label)) + '`' + resolved + ']';
						}
						i = endParen + 1;
						continue;
					}
				}
			}
			// bold **text** or __text__
			let bold = matchDelimited(text, i, '**') || matchDelimited(text, i, '__');
			if (bold) {
				out += '`!' + renderInline(bold.inner, pagePrefix) + '`!';
				i = bold.end;
				continue;
			}
			// italic *text* or _text_
			let italic = matchDelimited(text, i, '*') || matchDelimited(text, i, '_');
			if (italic) {
				out += '`*' + renderInline(italic.inner, pagePrefix) + '`*';
				i = italic.end;
				continue;
			}
			// plain char (escape only literal input, never generated Micron markup)
			out += escChar(text[i], atLineStart && i === 0);
			i++;
		}
		return out;
	}

	function renderInlinePlain(text) {
		// strip markdown markers for labels
		return String(text)
			.replace(/`([^`]+)`/g, '$1')
			.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
			.replace(/\*\*([^*]+)\*\*/g, '$1')
			.replace(/__([^_]+)__/g, '$1')
			.replace(/\*([^*]+)\*/g, '$1')
			.replace(/_([^_]+)_/g, '$1');
	}

	function findClosingBracket(text, start) {
		let depth = 0;
		for (let i = start; i < text.length; i++) {
			if (text[i] === '[') depth++;
			else if (text[i] === ']') { depth--; if (depth === 0) return i; }
		}
		return -1;
	}

	function matchDelimited(text, i, delim) {
		if (text.slice(i, i + delim.length) !== delim) return null;
		// don't match if delimiter char repeats (e.g. ***)
		let dch = delim[0];
		if (delim.length === 1) {
			if (i > 0 && text[i - 1] === dch) return null;
			if (text[i + 1] === dch) return null;
		}
		let start = i + delim.length;
		if (start >= text.length) return null;
		if (/\s/.test(text[start])) return null; // no space after opening
		let j = start;
		while (j < text.length) {
			let idx = text.indexOf(delim, j);
			if (idx === -1) return null;
			if (/\s/.test(text[idx - 1])) { j = idx + 1; continue; }
			if (delim.length === 1 && text[idx + 1] === dch) { j = idx + 2; continue; }
			return { inner: text.slice(start, idx), end: idx + delim.length };
		}
		return null;
	}

	function convert(markdown, opts) {
		opts = opts || {};
		let pagePrefix = opts.pagePrefix || ':/page/';
		let resetDepth = !!opts.resetDepth;
		let lines = String(markdown || '').replace(/\r\n?/g, '\n').split('\n');
		// remove trailing empty line from split
		if (lines.length > 0 && lines[lines.length - 1] === '') lines.pop();
		let out = [];
		let inCode = false;
		let inList = false;

		for (let idx = 0; idx < lines.length; idx++) {
			let line = lines[idx];

			// fenced code block
			let fence = line.match(/^```(.*)$/);
			if (fence) {
				inCode = !inCode;
				out.push('`=');
				continue;
			}
			if (inCode) {
				out.push(line === '`=' ? '\\`=' : line);
				continue;
			}

			// blank line
			if (/^\s*$/.test(line)) {
				inList = false;
				out.push('');
				continue;
			}

			// heading
			let hm = line.match(/^(#{1,3})\s+(.*)$/);
			if (hm) {
				inList = false;
				let level = hm[1].length;
				let text = hm[2].trim();
				// strip trailing #s
				text = text.replace(/\s+#+\s*$/, '').trim();
				let prefix = text.startsWith('>') ? '\\' : '';
				out.push('>'.repeat(level) + prefix + renderInline(text, pagePrefix));
				if (resetDepth) out.push('<');
				continue;
			}

			// horizontal rule
			if (/^(\*{3,}|-{3,}|_{3,})\s*$/.test(line)) {
				inList = false;
				out.push('-');
				continue;
			}

			// blockquote
			let bq = line.match(/^>\s?(.*)$/);
			if (bq) {
				inList = false;
				out.push(' \u2503 `*' + renderInline(bq[1].trim(), pagePrefix) + '`*');
				continue;
			}

			// unordered list
			let ul = line.match(/^\s*[-*+]\s+(.*)$/);
			if (ul) {
				inList = true;
				out.push(' \u2022 ' + renderInline(ul[1].trim(), pagePrefix));
				continue;
			}

			// ordered list
			let ol = line.match(/^\s*\d+[.)]\s+(.*)$/);
			if (ol) {
				inList = true;
				let num = line.match(/^\s*(\d+)/)[1];
				out.push(' ' + num + '. ' + renderInline(ol[1].trim(), pagePrefix));
				continue;
			}

			// normal paragraph line
			inList = false;
			out.push(renderInline(line, pagePrefix, true));
		}

		if (inCode) out.push('`=');

		// collapse 3+ blank lines
		let result = out.join('\n').replace(/\n{3,}/g, '\n\n');
		return result.trimEnd() + '\n';
	}

	root.Md2Mu = { convert: convert, normalizeTarget: normalizeTarget };
})(typeof globalThis !== 'undefined' ? globalThis : this);
