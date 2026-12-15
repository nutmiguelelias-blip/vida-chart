// Interfaz sin servidor. Solo conservamos las matrices de resultados en memoria.
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const each = (s,fn) => document.querySelectorAll(s).forEach(fn);
  const el = (tag,text) => {
    const node=document.createElement(tag);
    if (text != null) node.textContent=text;
    return node;
  };
  const text = (id,s) => { $(id).textContent=s; };
  const target = globalThis.VidaTarget;
  const geometry = VidaRead.layout(target);
  const state = { lang:'es', slot:0, diff:"changes", samples:[], example:null, block:0, view:'read', busy:false, error:null };
  const t = () => VidaLanguage[state.lang];
  const current = () => state.samples[Math.min(1,state.slot)];
  const delta = () => state.slot===2;
  const number = (x,d=0) => x.toFixed(d).replace('.',state.lang==='es' ? ',' : '.');
  const count = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f');
  const pct = (n,total) => number(n*100/total,1)+(state.lang==='es'?' %':'%');
  const pair = (x,y) => x+' × '+y;
  const setLabel = (id,label) => $(id).setAttribute('aria-label',label);
  const pressed = (node,on) => node.setAttribute('aria-pressed',String(on));
  const upload = $('file');
  const licenseUrl = 'https://github.com/nutmiguelelias-blip/vida-chart';
  const nextPaint = () => new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)));

  function localize(lang) {
    state.lang=lang;
    const l=t();
    document.documentElement.lang=lang;
    document.title='V.I.D.A. Carta · '+l.title;
    pressed($('es'),lang==='es'); pressed($('en'),lang==='en');
    each('[data-t]',node=>{node.textContent=l[node.dataset.t]});
    setLabel('zoom',l.zoom); setLabel('closePanel',l.close);
    $('preview').alt=l.sheet;
    const papers={a4:lang==='es'?'a4.pdf':'a4-en.pdf',letter:lang==='es'?'carta.pdf':'letter-en.pdf'};
    for (const [id,name] of Object.entries(papers)) {
      const path='chart/'+name;
      $(id).href=globalThis.VidaPDF?.[path] ?? path;
      $(id).download='VIDA-'+name;
    }
    if (state.samples.length) update();
    showError(state.error);
  }

  function showError(key) {
    state.error=key;
    const box=$('error');
    box.hidden=!key;
    box.textContent=key ? (t().failure[key]||t().failure.image) +
      (state.samples.length ? ' '+t().unchanged : '') : '';
  }

  function reset() {
    if(state.busy) return;
    state.samples=[]; state.diff='changes'; state.example=null; state.slot=0; state.block=0; state.view='read';
    upload.value='';
    $('matrix').width=1;
    $('scores').replaceChildren(); $('diagnostics').replaceChildren();
    $('technical').open=false;
    ['source','caption','explain'].forEach(id=>text(id,''));
    $('matrix').removeAttribute('aria-label');
    showError(null);
    $('result').hidden=true; $('intro').hidden=false;
    $('title').focus({preventScroll:true}); window.scrollTo(0,0);
  }

  function sizes(w,h) {
    // Limitar el tamaño del lienzo evita guardar dos copias de un archivo de 48 MP.
    const factor=Math.min(1, Math.sqrt(16_000_000/(w*h)), 6000/Math.max(w,h));
    return [Math.floor(w*factor),Math.floor(h*factor)];
  }
  async function decode(file) {
    if (file.size > 45_000_000) throw new Error('large');
    // Evitar SVG, documentos y archivos ajenos a la prueba. Jamás se lee una URL del usuario.
    const bytes = new Uint8Array(await file.slice(0,32).arrayBuffer());
    const header = String.fromCharCode(...bytes);
    const jpeg=bytes[0]===255 && bytes[1]===216 && bytes[2]===255;
    const png=bytes[0]===137 && header.slice(1,4)==='PNG';
    const webp=header.startsWith('RIFF') && header.slice(8,12)==='WEBP';
    const heic=header.slice(4,8)==='ftyp' && /^(heic|heix|hevc|hevx|mif1|msf1)$/.test(header.slice(8,12));
    if (!jpeg&&!png&&!webp&&!heic) throw new Error('unsupported');
    const url=URL.createObjectURL(file);
    try {
      const img=new Image();
      img.src=url;
      try {await img.decode()} catch {throw new Error(heic?'unsupported':'image')}
      return grey(img);
    } finally { URL.revokeObjectURL(url); }
  }

  function grey(img) {
    const w=img.naturalWidth,h=img.naturalHeight;
    if (!w||!h) throw new Error('image');
    if (w*h>52_000_000) throw new Error('large');
    const [width,height]=sizes(w,h);
    if (Math.min(width,height)<320) throw new Error('small');
    // Leer por bandas para mantener acotada la memoria en móviles.
    const canvas=el('canvas');
    const band=384;
    canvas.width=width; canvas.height=band;
    const ctx=canvas.getContext('2d',{willReadFrequently:true,alpha:false});
    if (!ctx) throw new Error('image');
    const data=new Uint8Array(width*height);
    ctx.fillStyle='#fff';
    ctx.imageSmoothingQuality='high';
    for (let y=0;y<height;y+=band) {
      const rows=Math.min(band,height-y);
      ctx.fillRect(0,0,width,rows);
      ctx.drawImage(img,0,-y,width,height);
      const rgba=ctx.getImageData(0,0,width,rows).data;
      let k=width*y;
      for (let i=0;i<rgba.length;i+=4) {
        data[k++]=(54*rgba[i]+183*rgba[i+1]+19*rgba[i+2]+128)>>8;
      }
    }
    canvas.width=canvas.height=0;
    return {width,height,data,originalSize:[w,h]};
  }

  async function input(file=null,kind=null) {
    if(state.busy) return;
    const switchExample=!!kind && !!state.example;
    state.busy=true; showError(null);
    $('busy').hidden=false; $('main').setAttribute('aria-busy','true');
    await nextPaint();
    try {
      let im;
      if(kind) {
        await $('preview').decode();
        im=VidaDemo.example(grey($('preview')),kind,geometry);
      } else {
        im=await decode(file);
      }
      const analysis=VidaRead.analyze(im,target);
      if (analysis.error) throw new Error(analysis.error);
      const rec={ analysis, report:VidaRead.summary(analysis,kind?'example-'+kind:'local',im.originalSize) };
      // No guardar el archivo ni la foto rasterizada.
      if (!kind && !state.example && state.samples.length) {
        state.samples[1]=rec; state.slot=2; state.diff='changes';
      } else {
        state.samples=[rec]; state.slot=0;
      }
      state.example=kind;
      if (!switchExample) { state.view='read'; state.block=0; $('technical').open=false; }
      $('intro').hidden=true; $('result').hidden=false;
      update();
      if (!switchExample) {
        $('resultTitle').focus({preventScroll:true}); window.scrollTo(0,0);
      }
    } catch (e) {
      showError(kind?'example':(Object.hasOwn(t().failure,e.message)?e.message:'image'));
      window.scrollTo(0,0);
    } finally {
      upload.value='';
      state.busy=false; $('busy').hidden=true; $('main').removeAttribute('aria-busy');
    }
  }

  // En la comparación, correcto (1) > duda (0) > error (-1).
  function rowData(index, asChanges=delta()) {
    const b=(asChanges?state.samples[1]:current()).analysis.blocks[index];
    if (!asChanges) return b;
    const initial=state.samples[0].analysis.blocks[index];
    const {changes,counts,repeated}=VidaRead.compare(initial,b);
    return {n:b.n, pitch:b.pitch, flags:changes, repeated, counts, correct:counts.better,
      wrong:counts.worse, unread:counts.same, total:b.total, reason:b.reason||initial.reason};
  }

  function interpretation(b) {
    const {explain:e}=t();
    if (delta() && state.diff==='repeat') {
      return t().repeatedTitle+' '+count(b.counts.wrongTwice)+' / '+count(b.total)+'. '+t().repeatedNote;
    }
    if (delta()) return (b.reason ? e.notComparable : t().compareInfo)+' '+t().compareMap;
    if (b.reason) return e[b.reason];
    if (state.example==='different') return e.demoDifferent;
    if (state.view==='errors') return t().errorsNote+' '+count(b.wrong)+' / '+count(b.total)+'.';
    if (state.view==='truth') return t().refHint;
    if (b.wrong>=.65*b.correct && b.wrong>0) return e.mismatch;
    if (!b.frame.refined) return e.fallback;
    if (state.example==='soft') return e.blurry;
    if (b.unread>.33*b.total) return e.unsure;
    if (b.wrong>.025*b.total) return e.alignment;
    return state.block<2 ? e.fine : e.clean;
  }

  function paint(b) {
    const {n,flags,decisions}=b;
    const cv=$('matrix');
    cv.width=cv.height=n;
    const ctx=cv.getContext('2d');
    const image=ctx.createImageData(n,n);
    const paper=[255,255,255], ink=[10,10,10], unknown=[177,182,190];
    const orange=[216,74,0], blue=[0,61,244];
    for(let i=0;i<flags.length;i++) {
      let rgb;
      if(delta() && state.diff==='repeat') rgb=b.repeated[i]===-1?orange:b.repeated[i]===1?ink:[226,229,233];
      else if(delta()) rgb=flags[i]===1 ? blue : flags[i]===-1 ? orange : [218,221,225];
      else if(state.view==='truth') rgb=target.blocks[state.block].bits[i/n|0][i%n]==='1'?ink:paper;
      else if(flags[i]===0) rgb=unknown;
      else if(flags[i]<0) rgb=orange;
      else if(state.view==='errors') rgb=paper;
      else rgb=decisions[i]===1?ink:paper;
      image.data.set(rgb,4*i); image.data[4*i+3]=255;
    }
    ctx.putImageData(image,0,0);
    const caption=pair(n,n)+' · '+count(b.total)+' '+t().cells;
    text('caption',caption);
    const hint=delta()?(state.diff==='repeat'?t().repeatedNote:t().compareMap):state.view==='truth'?t().refHint:state.view==='errors'?t().errorsNote:t().readHint;
    setLabel('matrix',caption+'. '+hint);
    cv.title=hint;
  }

  function scores() {
    const l=t(), body=$('scores');
    body.replaceChildren();
    const labels=delta()?[l.better,l.worse,l.same]:[l.hits,l.wrong,l.unknown];
    labels.forEach((s,i)=>text('h'+(i+1),s));
    target.blocks.forEach((_,i)=>{
      const b=rowData(i);
      const tr=el('tr'),line=el('tr'),label=el('th'),button=el('button');
      tr.className='measure'; line.className='bar';
      tr.classList.toggle('active',state.block===i); line.classList.toggle('active',state.block===i);
      label.scope='row'; label.rowSpan=2;
      const title=number(b.pitch,3)+' mm';
      button.textContent=title;
      button.insertAdjacentHTML('beforeend','<svg aria-hidden="true"><use href="#right"/></svg>');
      button.dataset.block=i;
      pressed(button,state.block===i);
      label.append(button); tr.append(label);
      for(const v of [b.correct,b.wrong,b.unread]) tr.append(el('td',pct(v,b.total)));
      const bar=el('div'),td=el('td'); td.colSpan=3;
      for (const v of [b.correct,b.wrong]) {
        const piece=el('span'); piece.style.width=(v/b.total*100)+'%'; bar.append(piece);
      }
      td.append(bar); line.append(td);
      line.setAttribute('aria-hidden','true');
      tr.onclick=line.onclick=event=>{
        if (state.busy) return;
        state.block=i; update();
        if (event.detail===0) $('scores').querySelector('[data-block="'+i+'"]').focus();
      };
      body.append(tr,line);
    });
    const b=rowData(state.block);
    paint(b); text('explain',interpretation(b));
  }

  function smallTable(head,rows) {
    const table=el('table'),header=el('tr');
    head.forEach(s=>header.append(el('th',s)));
    const h=el('thead'); h.append(header); table.append(h);
    const body=el('tbody');
    for(const row of rows) {
      const line=el('tr');
      row.forEach((v,i)=>line.append(el(i?'td':'th',v)));
      body.append(line);
    }
    table.append(body);return table;
  }

  function diagnostic() {
    const l=t(), box=$('diagnostics');
    box.replaceChildren();
    box.append(el('p',l.alignHelp),el('p',l.gridHelp));
    for(const [i,s] of state.samples.entries()) {
      const r=s.report;
      const label=state.example ? l.source+' · '+l[state.example] : i?l.b:l.a;
      box.append(el('h3',label+' · '+pair(...r.analyzedSize)+' px'));
      if(r.originalSize[0]!==r.analyzedSize[0] || r.originalSize[1]!==r.analyzedSize[1]) {
        box.append(el('p',l.scaled+' '+l.original+' '+pair(...r.originalSize)+' px.'));
      }
      box.append(smallTable([l.cell,'px',l.hits,l.wrong,l.unknown],
        r.blocks.map(b=>[number(b.cellMm,3)+' mm',number(b.pixelsPerCell,2),count(b.correct),count(b.wrong),count(b.unread)])));
      box.append(el('h3',l.circle));
      box.append(smallTable([l.radius,l.positive,l.diff],r.star.map(b=>[
        b.radiusMm+' mm',b.positivePairs+'/72',number(b.whiteMinusBlack,1)])));
    }
    box.append(el('p',l.starInfo));
    if(state.samples.length===2){
      box.append(el('h3',l.repeat),el('p',l.repeatDetail));
      box.append(smallTable([l.cell,l.hits,l.wrong,l.unknown],target.blocks.map((_,i)=>{
        const k=rowData(i,true).counts;
        return [number(k.cellMm,3)+' mm',count(k.correctTwice),count(k.wrongTwice),count(k.unreadTwice)];
      })));
    }
  }

  function update() {
    const l=t();
    text('source',state.example?l.source:state.samples.length>1?l.both:l.a+' · '+pair(...current().report.analyzedSize)+' px');
    text('anotherLabel',state.example?l.choose:state.samples.length>1?l.replace:l.baseline);
    $('views').hidden=delta(); $('diffViews').hidden=!delta();
    each('[data-diff]',b=>pressed(b,state.diff===b.dataset.diff));
    $('examples').hidden=!state.example;
    $('compare').hidden=state.samples.length<2;
    each('[data-view]',b=>pressed(b,state.view===b.dataset.view));
    each('[data-sample]',b=>pressed(b,Number(b.dataset.sample)===state.slot));
    each('[data-kind]',b=>pressed(b,b.dataset.kind===state.example));
    scores(); diagnostic();
  }

  function save(format) {
    const docs=state.samples.map((sample,i)=>({slot:i?'B':'A',...sample.report}));
    const csv=[['version','chart','slot','source','width','height','cell_mm','side','px_per_cell',
      'correct','wrong','unread','total','correct_pct','wrong_pct','unread_pct','reason','edges_refined']];
    for(const doc of docs) for(const b of doc.blocks) {
      csv.push([doc.version,doc.chart,doc.slot,doc.source,...doc.analyzedSize,b.cellMm,b.size,
        b.pixelsPerCell,b.correct,b.wrong,b.unread,b.total,b.correctPct,b.wrongPct,b.unreadPct,b.reason,b.edgesRefined]);
    }
    const content={measurements:docs};
    if (docs.length>1) {
      content.changes=target.blocks.map((_,i)=>{
        return rowData(i,true).counts;
      });
      csv[0].push('better_b','worse_b','same','correct_twice','wrong_twice','unread_twice');
      for(let i=1;i<csv.length;i++){
        const k=content.changes[(i-1)%target.blocks.length];
        csv[i].push(k.better,k.worse,k.same,k.correctTwice,k.wrongTwice,k.unreadTwice);
      }
    }
    const json=format==='json';
    const raw=json ? JSON.stringify(content,null,2)+'\n' : csv.map(row=>row.join(',')).join('\r\n')+'\r\n';
    const link=el('a');
    link.download='vida-carta.'+format;
    link.href=URL.createObjectURL(new Blob([raw],{type:json?'application/json':'text/csv;charset=utf-8'}));
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    $('dialog').close();
  }

  function openDialog(kind) {
    const dlg=$('dialog'),box=$('panel'),l=t();
    dlg.classList.toggle('large',kind==='zoom');
    text('panelTitle',kind==='zoom'?l.sheet:l[kind]);
    box.replaceChildren();
    if (kind==='zoom') {
      box.append(el('p',l.previewNote),$('preview').cloneNode());
      box.lastChild.removeAttribute('id');
    } else if(kind==='export') {
      box.append(el('p',l.exportHelp));
      const links=el('div');links.className='actions';
      for(const kind of ['csv','json']) {
        const button=el('button',l[kind]);button.className='button';button.onclick=()=>save(kind);links.append(button);
      }
      box.append(links);
    } else {
      for(const [title,msg] of (kind==='how'?l.helpBodies:l.methods)) box.append(el('h3',title),el('p',msg));
      const link=el('a',kind==='how'?l.offline:l.guide);
      link.href=kind==='how'?licenseUrl+'/releases/latest/download/vida-chart.zip':
        licenseUrl+'/blob/main/docs/'+(state.lang==='en'?'METHOD.md':'METODO.md');
      link.target='_blank'; link.rel='noopener noreferrer';
      box.append(link);
    }
    dlg.showModal(); dlg.scrollTop=0;
  }
  function handleFiles(files) {
    if(files?.length && !state.busy && !$('dialog').open) input(files[0]);
  }
  for(const id of ['how','method','zoom','export']) $(id).onclick=()=>openDialog(id);
  $('closePanel').onclick=()=>$('dialog').close();
  $('dialog').onclick=e=>{
    const d=$('dialog'), r=d.getBoundingClientRect();
    if(e.target===d && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)) d.close();
  };
  $('es').onclick=()=>localize('es'); $('en').onclick=()=>localize('en');
  $('choose').onclick=$('another').onclick=()=>{ if(!state.busy) upload.click(); };
  upload.onchange=()=>handleFiles(upload.files);
  $('backButton').onclick=reset;
  $('demo').onclick=()=>input(null,'soft');
  each('[data-kind]',b=>b.onclick=()=>input(null,b.dataset.kind));
  each('[data-sample]',b=>b.onclick=()=>{ if(!state.busy){state.slot=Number(b.dataset.sample);update()} });
  each('[data-diff]',b=>b.onclick=()=>{if(!state.busy){state.diff=b.dataset.diff;update()}});
  each('[data-view]',b=>b.onclick=()=>{ if(!state.busy){state.view=b.dataset.view;update()} });

  document.addEventListener('dragover',e=>{
    if(e.dataTransfer.types.includes('Files')){ e.preventDefault();document.body.classList.add('drag') }
  });
  document.addEventListener('dragleave',e=>{ if(!e.relatedTarget)document.body.classList.remove('drag') });
  document.addEventListener('drop',e=>{
    e.preventDefault();document.body.classList.remove('drag');
    handleFiles(e.dataTransfer.files);
  });
  document.querySelector('.brand').onclick=e=>{e.preventDefault();reset()};
  $('preview').src=globalThis.VidaSample;
  localize(new URLSearchParams(location.search).get('lang')==='en'?'en':'es');
})();
