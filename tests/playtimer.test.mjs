import {readFileSync} from 'node:fs'; import assert from 'node:assert';
const src=readFileSync(new URL('../arcreel-demo/app.js',import.meta.url),'utf8');
// render() must clear playTimer when leaving view
const render=src.slice(src.indexOf('function render()'),src.indexOf('window.addEventListener("hashchange"'));
assert.match(render,/clearInterval\(playTimer\)/,'render must clear playTimer');
assert.match(src,/var pt = \$\("#player-time"\); if \(pt\)/,'interval must null-guard #player-time');
assert.match(src,/var pb = \$\("\.play-btn"\); if \(pb\)/,'must null-guard .play-btn');
console.log('playtimer regression OK');
