// Servidor de prueba limitado a esta máquina y a los recursos públicos del visor.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const port = Number(process.env.PORT || 4173);
const publicFiles = /^\/(index\.html|app\/[a-z-]+\.(js|css|svg)|chart\/(a4|a4-en|carta|letter-en)\.pdf)$/;
const types = { html:'text/html; charset=utf-8', js:'text/javascript; charset=utf-8', css:'text/css; charset=utf-8',
  pdf:'application/pdf', svg:'image/svg+xml' };
const server = createServer(async (req,res) => {
  const path = req.url.split('?')[0] || '/';
  const url = path==='/' ? '/index.html' : path;
  if (!publicFiles.test(url) || !['GET','HEAD'].includes(req.method)) return res.writeHead(404).end();
  try {
    const data = await readFile(new URL('..'+url, import.meta.url));
    res.writeHead(200,{'Content-Type': types[url.split('.').pop()], 'Cache-Control':'no-store'});
    res.end(req.method==='HEAD'?undefined:data);
  } catch {res.writeHead(404).end();}
});
server.listen(port,'127.0.0.1',()=>console.log('V.I.D.A. Carta · http://127.0.0.1:'+port));
