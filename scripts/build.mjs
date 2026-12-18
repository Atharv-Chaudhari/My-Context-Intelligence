import { mkdir, copyFile, cp } from 'node:fs/promises';
await mkdir('dist/assets',{recursive:true});
await copyFile('index.html','dist/index.html');
await cp('assets','dist/assets',{recursive:true});
console.log('MCI static workspace built in dist/');
