// Ejecutar con node --test. Estas tomas se generan localmente sin fotografías.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {shot,tiles,mark,generator}=require('./fixture.cjs');
for(const file of ['target','geometry','measure','demo']) require('../app/'+file+'.js');
const T=globalThis.VidaTarget, R=globalThis.VidaRead, G=globalThis.VidaGeometry;
const layout=R.layout(T);
const analyze=opts=>R.analyze(shot(opts),T);
function check(result) {
  assert.equal(result.error,undefined);
  for(const b of result.blocks) {
    assert.equal(b.n**2,b.total);
    assert.equal(b.correct+b.wrong+b.unread,b.total);
    assert.equal(b.correct,b.whiteCorrect+b.blackCorrect);
    assert.equal(b.correct,b.flags.filter(k=>k===1).length);
    assert.equal(b.wrong,b.flags.filter(k=>k===-1).length);
    assert.equal(b.unread,b.flags.filter(k=>k===0).length);
  }
  return result;
}

test('La clave coincide bit a bit con la definición original SHA-256',()=>{
  assert.deepEqual(T.blocks.map(b=>b.n),[40,80,160]);
  assert.deepEqual(T.marks,mark);
  assert.equal(T.blocks.reduce((s,b)=>s+b.n*b.n,0),33600);
  for(const [i,b] of T.blocks.entries()){
    assert.equal(b.pitch*b.n,20);
    assert.equal(b.bits.join(''),tiles[i].join(''));
    const ones=tiles[i].reduce((s,v)=>s+v,0);
    assert.ok(Math.abs(ones/b.n**2-.5)<.04);
  }
});
test('Una homografía lleva los cuatro centros a su sitio, sin aceptar un plano degenerado',()=>{
  const quad=[[151,202],[880,21],[734,996],[206,1104]];
  const h=G.homography(T.marks,quad);
  for(let i=0;i<4;i++) {
    const [x,y]=G.project(h,...T.marks[i]);
    assert.ok(Math.hypot(x-quad[i][0],y-quad[i][1])<1e-8);
  }
  assert.equal(G.homography([[0,0],[1,0],[2,0],[3,0]],quad),null);
});
test('El lector no consulta las respuestas para elegir ni decidir',()=>{
  const hidden={...T, blocks:T.blocks.map(b=>({...b, get bits(){throw new Error('No abrir antes de leer')}}))};
  const im=shot({scale:5.05,angle:1});
  const a=R.measure(im,R.layout(hidden));
  const initial=a.blocks.map(b=>b.decisions.slice());
  const inverse={...T,blocks:T.blocks.map(b=>({...b,bits:b.bits.map(row=>row.replace(/[01]/g,x=>1-Number(x)))}))};
  const right=check(R.score(a,T)), wrong=check(R.score(a,inverse));
  assert.ok(right.blocks[0].correct>1550);
  for(let i=0;i<3;i++){
    assert.deepEqual(a.blocks[i].decisions,initial[i]);
    assert.equal(right.blocks[i].correct,wrong.blocks[i].wrong);
    assert.equal(right.blocks[i].wrong,wrong.blocks[i].correct);
    assert.equal(right.blocks[i].unread,wrong.blocks[i].unread);
  }
});
test('Papel iluminado, girado, reflejado y visto en perspectiva',()=>{
  for(const o of [{},{angle:180},{angle:90,width:1400,height:1120},
    {angle:-90,width:1400,height:1120,mirror:true},{angle:42,scale:3,width:1150,height:1150},
    {angle:14,tiltX:.07,tiltY:-.04,shadow:.46,noise:21},
    {scale:6,width:1536,height:1842,angle:6,skew:.08,aspect:.91,shadow:.6}]) {
    const a=check(analyze(o)), big=a.blocks[0];
    assert.ok(big.correct/big.total>.95,JSON.stringify(o));
    assert.ok(big.wrong/big.total<.02);
    assert.equal(a.star.length,5);
    assert.ok(a.star[0].positive>56);
  }
});
test('Un papel plano de buena escala permite recuperar los tres tamaños',()=>{
  const a=check(analyze({scale:12,width:2520,height:3564}));
  for (const b of a.blocks) {
    assert.ok(b.correct/b.total>.9);
    assert.ok(b.wrong/b.total<.01);
    assert.ok(b.frame.refined);
  }
});
test('No acepta ruido, una foto recortada, símbolos solos ni cuatro marcas incompletas',()=>{
  assert.equal(R.analyze({width:1000,height:1000,data:new Uint8Array(0)},T).error,'image');
  assert.equal(analyze({width:240,height:210}).error,'small');
  assert.equal(analyze({black:180,white:200,background:198}).error,'contrast');
  const rnd=generator(1837);
  const random={width:720,height:900,data:Uint8Array.from({length:720*900},()=>Math.floor(256*rnd()))};
  assert.ok(R.analyze(random,T).error);
  for (const opts of [{marksOnly:true},{dx:310},{noMark:0},{noMark:1},{noMark:2},{noMark:3}]) {
    assert.ok(analyze(opts).error,JSON.stringify(opts));
  }
});
test('Escala insuficiente y parches vacíos generan abstenciones explícitas',()=>{
  const a=check(analyze({scale:2.15,width:950,height:950,angle:35}));
  for(const b of a.blocks) {assert.equal(b.reason,'sampling');assert.equal(b.unread,b.total)}
  for(const v of [.01,.48,.99]) {
    const b=check(analyze({flat:v})).blocks[0];
    assert.equal(b.reason,'flat');
    assert.equal(b.unread,b.total);
  }
});
test('Un patrón invertido falla, un patrón diferente se acerca al azar',()=>{
  const b=check(analyze({invert:true})).blocks[0];
  assert.ok(b.wrong/b.total>.95);
  const decoy=check(analyze({scramble:true})).blocks[0];
  assert.ok(Math.abs(decoy.correct/(decoy.correct+decoy.wrong)-.5)<.07);
  assert.ok(decoy.wrong/decoy.total>.40);
});
test('La pérdida de detalle por desenfoque aumenta las dudas',()=>{
  const im=shot({scale:6.4,width:1540,height:2020,noise:9});
  const a=check(R.analyze(im,T));
  const b=check(R.analyze(VidaDemo.soften(im,2),T));
  assert.ok(b.blocks[0].unread>a.blocks[0].unread);
  assert.ok(b.blocks[1].correct<a.blocks[1].correct);
  assert.ok(b.star[4].difference<a.star[4].difference);
});
test('El resumen exportable no contiene el archivo, EXIF ni píxeles',()=>{
  const a=check(analyze({}));
  a.fileName='secret.jpg'; a.exif='location';a.pixels='unknown';
  const report=R.summary(a,'local');
  assert.ok(!/secret\.jpg|location|unknown|decisions|flags|values|marks/.test(JSON.stringify(report)));
  assert.equal(report.blocks[0].total,1600);
  assert.equal(report.blocks[1].total,6400);
  assert.equal(report.blocks[2].total,25600);
});
