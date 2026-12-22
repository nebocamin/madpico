// Checks German/English dictionary parity and all i18n keys used in index.html.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
globalThis.window = {};
const i18nPath = path.join(root, 'web/i18n.js');
const code = fs.readFileSync(i18nPath, 'utf8');
new Function('globalThis', 'window', code)(globalThis, globalThis.window);
const dict = globalThis.I18N.dict;

const de = Object.keys(dict.de);
const en = Object.keys(dict.en);
assert.deepEqual(de.slice().sort(), en.slice().sort(), 'DE and EN keys must match');

function vars(str) {
	return [...str.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join(',');
}
for (const key of de) {
	assert.equal(vars(dict.de[key]), vars(dict.en[key]), 'placeholder mismatch: ' + key);
	assert.ok(dict.de[key].trim() && dict.en[key].trim(), 'empty text: ' + key);
}

const html = fs.readFileSync(path.join(root, 'web/index.html'), 'utf8');
const used = new Set();
// static markup
for (const m of html.matchAll(/data-i18n(?:-html|-placeholder|-title)?="([A-Za-z0-9_]+)"/g)) used.add(m[1]);
// t('key'), flog('key'), setStatus('key', ...) and friends, including `cond ? 'a' : 'b'` arguments
const calls = '\\b(?:t|flog|flogUpdate|say|setStatus|setFwInfo)\\(';
for (const m of html.matchAll(new RegExp(calls + "\\s*'([A-Za-z0-9_]+)'", 'g'))) used.add(m[1]);
for (const m of html.matchAll(new RegExp(calls + "[^()]*?\\?\\s*'([A-Za-z0-9_]+)'\\s*:\\s*'([A-Za-z0-9_]+)'", 'g'))) {
	used.add(m[1]);
	used.add(m[2]);
}
// validation errors: { field: 'ssid', key: 'errSsidMissing' }
for (const m of html.matchAll(/\bkey:\s*'([A-Za-z0-9_]+)'/g)) used.add(m[1]);
// lookup tables
const tables = { LOG_CLASS: 'keys', USB_DENIED_HINT: 'values', MODE_HELP: 'values', PLACEHOLDER: 'values', SUPPORT_HINT: 'values' };
for (const [table, part] of Object.entries(tables)) {
	const body = html.match(new RegExp('const ' + table + ' = \\{([\\s\\S]*?)\\};'));
	assert.ok(body, 'lookup table not found: ' + table);
	const re = part === 'keys' ? /([A-Za-z0-9_]+):/g : /:\s*'([A-Za-z0-9_]+)'/g;
	for (const m of body[1].matchAll(re)) used.add(m[1]);
}
used.add('flashAccessDeniedOther');
for (const mode of ['Md', 'Mu', 'Gmi']) used.add('placeholder' + mode);
for (const key of used) {
	assert.ok(key in dict.de, 'missing DE key: ' + key);
	assert.ok(key in dict.en, 'missing EN key: ' + key);
}

globalThis.I18N.setLang('en');
assert.match(globalThis.I18N.t('tabWrite'), /Write/);
globalThis.I18N.setLang('de');
assert.match(globalThis.I18N.t('tabWrite'), /Seiten/);

console.log(`OK: DE/EN dictionaries (${de.length} keys) and ${used.size} used i18n keys`);
