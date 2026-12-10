import {mkdir,copyFile} from 'node:fs/promises';
import {config} from '../config.js';
if(!config.supabaseUrl||!config.publishableKey)throw Error('Publicação bloqueada: configure o backend antes de publicar.');
await mkdir('dist/vendor',{recursive:true});
for(const name of ['index.html','style.css','app.js','cloud.js','routine.js','model.js','config.js','favicon.svg','.nojekyll','vendor/supabase.js'])await copyFile(name,'dist/'+name);
console.log('Pacote estático pronto em dist/. Nenhum arquivo privado foi incluído.');
