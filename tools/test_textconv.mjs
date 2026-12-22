// Tests for web/textconv.js (Markdown <-> Gemtext <-> Micron) and web/md2mu.js.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ctx = { globalThis: {} };
vm.createContext(ctx);
for (const f of ['web/md2mu.js', 'web/textconv.js']) {
	vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
}
const T = ctx.globalThis.TextConv;

// Gemtext -> Micron must match the checked-in reference conversions.
const backup = path.join(root, 'backup');
let refs = 0;
if (fs.existsSync(backup)) {
	for (const f of fs.readdirSync(backup).filter(f => f.endsWith('.gmi') && f !== 'index.gmi')) {
		// backup/index.mu is an unrelated demo page, not the converted index.gmi
		const muPath = path.join(backup, f.replace(/\.gmi$/, '.mu'));
		if (!fs.existsSync(muPath)) continue;
		assert.equal(T.gmi2mu(fs.readFileSync(path.join(backup, f), 'utf8')),
			fs.readFileSync(muPath, 'utf8'), 'gmi2mu: ' + f);
		refs++;
	}
}

// Fixed fixture so CI (without the local backup/ folder) also checks gmi2mu.
assert.equal(
	T.gmi2mu('# Titel\n\nEin `rnsd`-Test.\n\n* 2,7 %\n\n> Zitat\n\n=> 01-cpu.gmi Folge 1\n'),
	'>Titel\n\nEin \\`rnsd\\`-Test.\n\n \u2022 2,7 %\n\n \u2503 `*Zitat`*\n\n`[Folge 1`:/page/01-cpu.mu]\n'
);

// Markdown -> Micron must emit real Micron markup, not escaped backticks.
const md = '# Titel\n\n**Fett** und *kursiv*, `code` und [Link](other.md).\n\n- eins\n\n> Zitat\n';
const mu = T.md2mu(md);
assert.ok(mu.startsWith('>Titel\n'), 'heading');
assert.ok(mu.includes('`!Fett`!'), 'bold');
assert.ok(mu.includes('`*kursiv`*'), 'italic');
assert.ok(mu.includes('`!code`!'), 'inline code');
assert.ok(mu.includes('`[Link`:/page/other.mu]'), 'link');
assert.ok(mu.includes(' • eins'), 'bullet');
assert.ok(mu.includes(' ┃ `*Zitat`*'), 'quote');
assert.ok(!mu.includes('\\`!'), 'no double escaping');

// Roundtrips through Markdown.
const back = T.mu2md(mu);
assert.ok(back.includes('# Titel'), 'mu -> md heading');
assert.ok(back.includes('**Fett**'), 'mu -> md bold');
assert.ok(back.includes('[Link](/page/other.mu)'), 'mu -> md link');
assert.ok(back.includes('- eins'), 'mu -> md bullet');
assert.ok(back.includes('> Zitat'), 'mu -> md quote');

const gmi = T.md2gmi(md);
assert.ok(gmi.includes('# Titel'), 'md -> gmi heading');
assert.ok(gmi.includes('* eins'), 'md -> gmi bullet');
assert.ok(gmi.includes('=> :/page/other.mu Link'), 'md -> gmi link');
const gmiBack = T.gmi2md(gmi);
assert.ok(gmiBack.includes('# Titel'), 'gmi -> md heading');
assert.ok(gmiBack.includes('- eins'), 'gmi -> md bullet');
const gmiMu = T.gmi2mu(gmi); // Gemtext has no inline bold/code, so compare structure
assert.ok(gmiMu.startsWith('>Titel\n'), 'gmi -> mu heading');
assert.ok(gmiMu.includes('`[Link`:/page/other.mu]'), 'gmi -> mu link');
assert.ok(gmiMu.includes(' • eins'), 'gmi -> mu bullet');
assert.ok(gmiMu.includes(' ┃ `*Zitat`*'), 'gmi -> mu quote');

// Gemtext link resolution.
assert.equal(T.gmi2mu('=> 01-cpu.gmi Folge 1\n'),
	'`[Folge 1`:/page/01-cpu.mu]\n');
assert.equal(T.gmi2mu('=> https://example.org Beispiel\n'),
	'Beispiel: `*https://example.org`*\n');

console.log(`OK: Markdown/Gemtext/Micron Konverter (${refs} Referenzdateien geprueft)`);
