// Cuts the parts of index.html that need no browser out of it, so that the tests run what the page runs.
import { readFileSync } from 'fs';
export const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
export const script = page.match(/<script type="module">\n([^]*?)<\/script>/)[1];
export const sky = JSON.parse(page.match(/<script type="application\/json" id="sky">([^]*?)<\/script>/)[1]);
export function section(n) { const at = script.search(new RegExp(`/\\* ─+ §${n} `)), rest = script.slice(at + 10), end = rest.search(/\/\* ─+ §\d+ /); return script.slice(at, end < 0 ? undefined : at + 10 + end); }
const night = section(10);
const maths = section(2) + night.slice(0, night.indexOf('const moonP')).replace("$('#sky').textContent", 'SKYTEXT');
export const { heavens, declination, V, Q, RAD, SKY, bytes, onSky, S, DEFAULTS } = new Function('SKYTEXT', 'localStorage', `${maths}\nreturn { heavens, declination, V, Q, RAD, SKY, bytes, onSky, S, DEFAULTS };`)(JSON.stringify(sky), { getItem: () => '{"ipd":"broken","depth":44,"place":{"lat":null}}', setItem() {} });
