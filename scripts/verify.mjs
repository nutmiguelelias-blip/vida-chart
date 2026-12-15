// Verificación de los PDF distribuidos, sin usar el algoritmo de detección.
// Requiere el ejecutable pdftoppm de Poppler. No modifica los impresos.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { strict as assert } from 'node:assert';
import { fileURLToPath } from 'node:url';
import '../app/target.js';
const t=globalThis.VidaTarget;

function render(name, ppi, clip=[]) {
  const pdf=fileURLToPath(new URL('../chart/'+name+'.pdf',import.meta.url));
  const bytes=execFileSync('pdftoppm',
    ['-singlefile','-gray','-r',String(ppi),...clip,pdf],{maxBuffer:48*1024*1024});
  const match=/^P5\s+(\d+)\s+(\d+)\s+255\s/.exec(bytes.toString('ascii',0,64));
  assert.ok(match,'PGM de 8 bits');
  const width=+match[1],height=+match[2],pixels=bytes.subarray(match[0].length);
  assert.equal(width*height,pixels.length);
  return {width,height,pixels};
}

function check(name, w, h) {
  const offX=(w-180)/2,offY=(h-244)/2;
  const sheet=render(name,254);
  assert.ok(Math.abs(sheet.width-w*10)<=1.01 && Math.abs(sheet.height-h*10)<=1.01);
  const read=(x,y)=>sheet.pixels[Math.floor((offY+y)*10)*sheet.width+Math.floor((offX+x)*10)];
  for(const [k,[x,y]] of [[10,12],[170,12],[170,232],[10,232]].entries()){
    assert.deepEqual(t.marks[k],[x,y]);
    for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++) {
      const ring=Math.max(Math.abs(i),Math.abs(j));
      const black=ring===3 || (ring<2 && t.symbols[k][j+1][i+1]==='1');
      assert.equal(read(x+2*i,y+2*j)<128,black);
    }
  }
  for(let i=0;i<144;i++){
    const angle=(i+.5)*Math.PI/72;
    assert.equal(read(90+22*Math.cos(angle),122+22*Math.sin(angle))<128,i%2===0);
  }
  for(let i=0;i<=10;i++)assert.ok(Math.abs(read(17.5+14.5*i,208)-(10-i)*25.5)<2);
  // Muestras a 40 px/mm en la zona de los tres patrones, independientes del visor.
  const x0=Math.floor((offX+87)*40),y0=Math.floor((offY+163)*40);
  const detail=render(name,1016,['-x',String(x0),'-y',String(y0),'-W','3400','-H','960']);
  let checked=0;
  for(const [index,n] of [40,80,160].entries()) {
    const block=t.blocks[index];
    assert.equal(block.n,n);
    assert.equal(block.left,90+29*index);assert.equal(block.top,165);assert.equal(block.pitch,20/n);
    const key=[];
    for(let i=0;key.length<n*n;i++){
      const hash=createHash('sha256').update('VIDA01-T'+index+'-'+i).digest();
      for(const v of hash)for(let k=7;k>=0;k--)key.push((v>>k)&1);
    }
    for(let row=0;row<n;row++)for(let col=0;col<n;col++){
      const x=Math.floor((offX+90+29*index+(col+.5)*20/n)*40)-x0;
      const y=Math.floor((offY+165+(row+.5)*20/n)*40)-y0;
      const black=+(detail.pixels[y*detail.width+x]<128);
      assert.equal(black,key[row*n+col],name+' / '+n+' / '+col+','+row);
      assert.equal(black,+block.bits[row][col]);
      checked++;
    }
  }
  console.log(name+': '+checked+' celdas, 4 marcas, 144 sectores y 11 grises correctos');
}
check('a4',210,297);
check('a4-en',210,297);
check('carta',215.9,279.4);
check('letter-en',215.9,279.4);
