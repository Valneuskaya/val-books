function initWrapped(books){
  const el=id=>document.getElementById('wrapped-'+id), canvas=el('canvas'), ctx=canvas.getContext('2d');
  const years=[...new Set(books.map(b=>b.y))].sort((a,b)=>b-a);
  el('year').replaceChildren(...[...years.map(y=>[String(y),String(y)]),['all','All years']].map(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;return o}));
  const W=1080,H=1920, ink='#f5eee3',mut='#bdb3a4',accent='#88b9d5',bg='#22282c';
  const cache=new Map(); let index=0,revision=0,ready=false;
  function image(src){if(!src)return Promise.resolve(null);if(!cache.has(src))cache.set(src,new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>resolve(null);im.src=src}));return cache.get(src)}
  function text(s,x,y,size,color=ink,font='Georgia',max=900){ctx.fillStyle=color;ctx.font='bold '+size+'px '+font;let line='';for(const word of String(s).split(/\s+/)){const next=line?line+' '+word:word;if(line&&ctx.measureText(next).width>max){ctx.fillText(line,x,y);y+=size*1.25;line=word}else line=next}if(line)ctx.fillText(line,x,y);return y+size*1.25}
  function cover(im,title,x,y,w,h){ctx.fillStyle='#40535d';ctx.fillRect(x,y,w,h);if(im){const scale=Math.min(w/im.width,h/im.height);ctx.drawImage(im,x+(w-im.width*scale)/2,y+(h-im.height*scale)/2,im.width*scale,im.height*scale)}else if(w>100)text(title,x+8,y+40,20,ink,'Arial',w-16)}
  function tally(items){const m=new Map();items.filter(Boolean).forEach(x=>m.set(x,(m.get(x)||0)+1));return [...m].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))}
  function name(c){try{return new Intl.DisplayNames(['en'],{type:'region'}).of(c)}catch(e){return c}}
  function map(items){const counts=new Set(items.map(x=>x[0]));if(typeof WORLD==='undefined')return;ctx.save();ctx.translate(65,560);const scale=950/WORLD.width;ctx.scale(scale,scale);for(const [c,p] of Object.entries(WORLD.paths)){ctx.fillStyle=counts.has(c)?accent:'#485158';ctx.fill(new Path2D(p.path))}ctx.restore()}
  function base(label,period){ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);ctx.fillStyle=accent;ctx.fillRect(80,145,82,8);text('VAL’S BOOKS · '+period,80,108,28,mut,'Arial');text(label,80,245,56)}
  function list(items,start=1120){items.slice(0,6).forEach(([v,n],i)=>{text(v,85,start+i*95,36,ink,'Arial',740);ctx.textAlign='right';text(n,990,start+i*95,36,accent,'Arial',140);ctx.textAlign='left'})}
  const cards=7;
  async function draw(){const id=++revision;ready=false;el('download').disabled=true;el('status').textContent='Preparing card…';
    const period=el('year').value,bs=period==='all'?books:books.filter(b=>String(b.y)===period);
    const labels=['My year in books','Authors around the world','Where stories happened','Reading timeline','My reading taste','Pages read','My ratings'];
    let imgs=[];const dated=bs.filter(b=>/^\d{4}$/.test(b.fy)).sort((a,b)=>+a.fy-+b.fy);
    if(index===0)imgs=await Promise.all(bs.map(b=>image(b.cv)));
    if(index===3&&dated.length)imgs=await Promise.all([image(dated[0].cv),image(dated[dated.length-1].cv)]);
    if(id!==revision)return;
    base(labels[index],period==='all'?'ALL YEARS':period);el('count').textContent=(index+1)+' / '+cards;
    if(index===0){text(bs.length+' books read',85,430,72,accent);const cols=Math.min(8,Math.max(1,Math.ceil(Math.sqrt(bs.length*1.5)))),gap=12,w=Math.min(150,Math.floor((910-gap*(cols-1))/cols)),h=w*1.5;const rows=Math.ceil(bs.length/cols),factor=Math.min(1,1150/Math.max(1,rows*(h+gap)));const cw=w*factor,ch=h*factor,g=gap*factor;bs.forEach((b,i)=>cover(imgs[i],b.t,85+(i%cols)*(cw+g),550+Math.floor(i/cols)*(ch+g),cw,ch))}
    else if(index===1||index===2){const items=tally(index===1?bs.map(b=>b.c):bs.flatMap(b=>b.sc||[]));text(items.length+' countries',85,425,62,accent);map(items);list(items.map(([c,n])=>[name(c),n]));if(!items.length)text('No countries recorded.',85,650,38,mut)}
    else if(index===3){if(!dated.length)text('No publication years recorded.',85,450,40,mut);else [dated[0],dated[dated.length-1]].forEach((b,i)=>{const y=420+i*620;text(i?'Newest':'Oldest',85,y,32,accent,'Arial');cover(imgs[i],b.t,85,y+40,260,390);text(b.fy,390,y+120,68);text(b.t,390,y+190,38,ink,'Georgia',590);text(b.a,390,y+350,28,mut,'Arial',590)})}
    else if(index===4){list(tally(bs.flatMap(b=>String(b.tg||'').split(/[,;]/).map(x=>x.trim()).filter(Boolean))).slice(0,6),470)}
    else if(index===5){const valid=bs.filter(b=>b.pg>0),total=valid.reduce((s,b)=>s+b.pg,0),km=total*0.2/1000;
      text(total.toLocaleString('en-US')+' pages',85,430,66,accent);text(valid.length+' of '+bs.length+' books have page counts',85,510,30,mut,'Arial');
      const refs=[['Mount Everest’s height',8.849],['the length of Manhattan',21.6],['the width of the English Channel at its narrowest',34],['a marathon',42.195],['the length of the UK',970],['the diameter of Earth',12742],['the distance to the Moon',384400]];
      const ref=refs.reduce((a,b)=>Math.abs(Math.log(Math.max(km,0.000001)/a[1]))<Math.abs(Math.log(Math.max(km,0.000001)/b[1]))?a:b);
      if(total){text(km.toLocaleString('en-US',{maximumFractionDigits:2})+' km',85,800,64);text('Laid end to end, at 20 cm per page',85,890,36,mut,'Arial');text((km/ref[1]*100).toLocaleString('en-US',{maximumFractionDigits:2})+'% of '+ref[0],85,1100,44,accent);text('Reference distance: '+ref[1].toLocaleString('en-US')+' km',85,1250,30,mut,'Arial')}else text('No page counts recorded.',85,700,40,mut)}
    else {const rated=bs.map(b=>{const m=String(b.rt||'').match(/^(\d+(?:\.\d+)?)\/(\d+)$/);return m&&+m[2]>0&&+m[1]<=+m[2]?{b,n:+m[1]/+m[2]*10}:null}).filter(Boolean).sort((a,b)=>b.n-a.n);
      if(!rated.length)text('No ratings recorded.',85,450,40,mut);else{const avg=rated.reduce((s,r)=>s+r.n,0)/rated.length;text(avg.toFixed(1)+'/10',85,430,70,accent);text('Average across '+rated.length+' of '+bs.length+' books',85,510,32,mut,'Arial');rated.slice(0,5).forEach((r,i)=>{text(r.b.t,85,710+i*175,38,ink,'Georgia',760);text(r.b.rt,850,710+i*175,34,accent,'Arial',150)})}}
    text('Val’s Books · '+(index+1)+' / '+cards,85,1840,26,mut,'Arial');ready=true;el('download').disabled=false;el('status').textContent='Card ready to download';
  }
  el('prev').onclick=()=>{index=(index+cards-1)%cards;draw()};el('next').onclick=()=>{index=(index+1)%cards;draw()};el('year').onchange=()=>{index=0;draw()};
  el('download').onclick=()=>{if(!ready)return;try{canvas.toBlob(blob=>{if(!blob){el('status').textContent='Could not create image.';return}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='vals-books-'+el('year').value+'-'+(index+1)+'.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500)},'image/png')}catch(e){el('status').textContent='Could not export this image.'}};
  draw();
}
