// La demostración trabaja solo con la carta digital que viene con la aplicación.
(function (root) {
  'use strict';

  function soften(im, radius) {
    const {width:w,height:h,data} = im, tmp = new Uint8Array(data.length), result = new Uint8Array(data.length);
    const side = 2*radius+1;
    for (let y = 0; y<h; y++) {
      const offset = y*w;
      let sum = 0;
      for (let i=-radius;i<=radius;i++) sum+=data[offset+Math.max(i,0)];
      for (let x=0;x<w;x++) {
        tmp[offset+x] = Math.round(sum/side);
        sum += data[offset+Math.min(w-1,x+radius+1)]-data[offset+Math.max(0,x-radius)];
      }
    }
    for (let x=0;x<w;x++) {
      let sum = 0;
      for (let i=-radius;i<=radius;i++) sum+=tmp[Math.max(0,i)*w+x];
      for (let y=0;y<h;y++) {
        result[y*w+x] = Math.round(sum/side);
        sum+=tmp[Math.min(h-1,y+radius+1)*w+x]-tmp[Math.max(0,y-radius)*w+x];
      }
    }
    return {width:w,height:h,data:result};
  }

  // Modelo de 10 píxeles/mm. La zona de 180 × 244 mm empieza a (15,26.5).
  // Se construye una trama distinta con una semilla fija, sin tocar la clave.
  function unrelated(im, blocks) {
    let state = 271828;
    const data = im.data.slice();
    for (const {left,top,n} of blocks) {
      const bits = new Uint8Array(n*n);
      for (let k=0; k<bits.length; k++) {
        state = (Math.imul(1664525,state) + 1013904223) >>> 0;
        bits[k] = state >>> 31;
      }
      for (let y=0;y<200;y++) for (let x=0;x<200;x++) {
        const col = Math.floor((x+.5)*n/200), row = Math.floor((y+.5)*n/200);
        data[((top+26.5)*10+y)*im.width+(left+15)*10+x] = bits[row*n+col] ? 0 : 255;
      }
    }
    return {width:im.width, height:im.height, data};
  }

  function example(im, kind, layout) {
    if (kind === 'soft') return soften(im,3);
    if (kind === 'different') return unrelated(im,layout.blocks);
    return im;
  }
  root.VidaDemo = { example, soften };
})(globalThis);
