import {stripTypeScriptTypes} from 'node:module';
import {readFileSync,writeFileSync} from 'node:fs';
const files=['story','scenery','sprites','game'];
const code=files.map(f=>stripTypeScriptTypes(readFileSync('src/'+f+'.ts','utf8'),{mode:'transform'})).join('\n');
writeFileSync('dist/game.js', '(() => { "use strict";\n'+code+'\n})();\n');
