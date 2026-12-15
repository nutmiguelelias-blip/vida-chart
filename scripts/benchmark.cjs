// Evaluación de desarrollo reservada. La imagen de cada prueba se produce en memoria.
// Usar: node scripts/benchmark.cjs > resultados.json
const {shot,generator}=require('../tests/fixture.cjs');
for (const name of ['target','geometry','measure','demo']) require('../app/'+name+'.js');
const high = process.argv.includes('--fine');
const seed=high?24012027:15122026;
const rng=generator(seed);
const uniform=(a,b)=>a+(b-a)*rng();
const options=[];
for (let id=0;id<(high?12:60);id++) {
  const stress=id>=36 && id<48;
  const group=id<36?'normal':stress?'stress':'missing';
  const angle=uniform(-1,1)*(high?4:(stress?27:11));
  const flip=id%4;
  const scale=high?uniform(10.8,12.6):uniform(3.2,id%6===0?10.6:6.8);
  const stretch=high?.023:(stress?.13:.055);
  const m=stress?1.34:1;
  const w=Math.round((high?235:282)*m*scale),h=Math.round((high?306:339)*m*scale);
  const o={seed:id*211+seed,scale,width:flip%2?h:w,height:flip%2?w:h,
    angle:angle+90*flip,tiltX:uniform(-stretch,stretch),tiltY:uniform(-stretch,stretch),
    skew:uniform(-stretch,stretch),aspect:high?uniform(.98,1.01):uniform(.92,1.04),shadow:uniform(.10,stress?.68:.46),
    black:uniform(9,42),white:uniform(210,250),noise:uniform(1,stress?38:22),
    warp:uniform(-1,1)*(stress?.014:.004),dx:uniform(-14,14),dy:uniform(-14,14),
    background:uniform(52,220)};
  if(group==='missing')o.noMark=id%4;
  options.push({group,id,options:o});
}
const output=[];
for (const item of options) {
  const frame=shot(item.options);
  const read=VidaRead.analyze(frame,VidaTarget);
  const row={...item,error:read.error||null};
  if(!read.error) {
    row.blocks=VidaRead.summary(read,'simulation').blocks;
    if(item.group==='normal'){
      const blurred=VidaRead.analyze(VidaDemo.soften(frame,Math.round(item.options.scale*.34)),VidaTarget);
      row.blur=blurred.error || VidaRead.summary(blurred,'simulation').blocks;
    }
  }
  output.push(row);
}
process.stdout.write(JSON.stringify({seed,images:output},null,2)+'\n');
