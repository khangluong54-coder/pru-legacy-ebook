
'use strict';
const pages=JSON.parse(document.getElementById('source-pages').textContent);
const $=id=>document.getElementById(id);
const home=$('home'),reader=$('reader'),stage=$('stage'),book=$('book'),modal=$('modal'),drawer=$('drawer')||modal.querySelector('.drawer');
let current=-1, lastFocus=null, modalKind='', animating=false;
let saved=null; const seen=new Set();
const oldSpread=n=>n<7?n:n===7?7:n===8?9:n+2;
const oldFace=n=>Number.isInteger(n)&&n>=1&&n<=24?(n<=15?n:n===16?17:n===17?19:n===18?21:n+4):null;
const remapLegacyObj=(o,ink=false)=>Object.fromEntries(Object.entries(o||{}).filter(([k])=>oldFace(+k)&&(!ink||+k<15||+k>18)).map(([k,v])=>[oldFace(+k),v]));
function remapV4(d){return {...d,marks:remapLegacyObj(d.marks),notes:remapLegacyObj(d.notes),ink:remapLegacyObj(d.ink,true),visited:(d.visited||[]).map(oldFace).filter(Boolean),savedPage:oldFace(d.savedPage)};} 
try {const cv=localStorage.getItem('pru-legacy-v50-original-progress'),legacy=false;const v=legacy?localStorage.getItem('pru-legacy-v50-unused40-progress'):cv;if(v!==null){const n=legacy?oldSpread(Number(v)):Number(v);if(Number.isInteger(n)&&n>=0&&n<pages.length)saved=n;} JSON.parse(localStorage.getItem(legacy?'pru-legacy-v50-unused40-seen':'pru-legacy-v50-original-seen')||'[]').forEach(n=>{if(Number.isInteger(n))seen.add(legacy?oldSpread(n):n)});}catch(e){}
const esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const concept=p=>p.source.split('Concept: ').pop();
const heading=p=>p.heading;
const chapterTitle=(p,i)=>p.heading.includes('|')?p.heading.split('|').slice(1).join('|').trim():concept(p);
const sourceReference=p=>p.source.split(/\s*\|\s*Concept:/)[0].trim();
function save(i){if(i<0||i>=pages.length)return;saved=i;seen.add(i);try{localStorage.setItem('pru-legacy-v50-original-progress',String(i));localStorage.setItem('pru-legacy-v50-original-seen',JSON.stringify([...seen]))}catch(e){} updateHome()}
const pageNo=(i,side)=>String(i*2+(side==='left'?1:2)).padStart(2,'0');
const pageRange=i=>pageNo(i,'left')+'–'+pageNo(i,'right');
const spreadTitle=i=>'TRANG '+pageRange(i)+(chapterTitle(pages[i],i)?' | '+chapterTitle(pages[i],i):'');
function updateHome(){ const n=typeof prefs!=='undefined'?prefs.savedPage:null;const valid=Number.isInteger(n)&&n>=1&&n<=pages.length*2;$('resume').hidden=!valid&&saved===null;$('homeProgress').hidden=!valid&&saved===null;if(valid)$('homeProgress').textContent=faceLabel(n);else if(saved!==null)$('homeProgress').textContent=spreadTitle(saved); }
function point(value,label,indices,cls=''){return '<button type="button" class="stat hotspot '+cls+'" data-paras="'+indices.join(',')+'" aria-label="'+esc(value+' '+label)+'"><strong>'+esc(value)+'</strong><span class="stat-label">'+esc(label)+'</span><span class="arrow" aria-hidden="true">↗</span></button>'}
/* V1.3: render the original paragraphs, never regenerate, normalize or shorten them. */
const highlightPhrases=[
 [], 
 ['vững chắc về tài chính','tích lũy, gia tăng tài sản','bảo vệ những thành quả','chuyển giao những giá trị ấy','chuyển giao di sản'],
 ['bảo hiểm nhân thọ','nhận thức không đồng nghĩa với hành động'],
 ['những quy định về thừa kế','vấn đề thuế và tính thanh khoản','biến động thị trường','nhóm chuyên gia','nhóm lãnh đạo doanh nghiệp','35 đến 60 tuổi','40 đến trên 60 tuổi'],
 ['PRU Bảo Vệ Tối Đa 2.0','Đúng người','Đúng thời điểm','Đúng giá trị']
];
function highlightSource(source,pageIndex){
 const matches=[];
 for(const m of source.matchAll(/\d+(?:[.,]\d+)*(?:\s*%|\s*(?:triệu|tỷ)\s*USD|\s*tuổi)?/gu))matches.push([m.index,m.index+m[0].length]);
 for(const phrase of (highlightPhrases[pageIndex]||[])){
  let from=0,pos;
  while((pos=source.indexOf(phrase,from))!==-1){matches.push([pos,pos+phrase.length]);from=pos+phrase.length}
 }
 matches.sort((a,b)=>a[0]-b[0]||b[1]-a[1]);
 let cursor=0,result='';
 for(const [start,end] of matches){
  if(start<cursor)continue;
  result+=esc(source.slice(cursor,start))+'<button type="button" class="inline-highlight inline-link-v51" aria-label="Xem giải thích: '+esc(source.slice(start,end))+'">'+esc(source.slice(start,end))+'</button>';
  cursor=end;
 }
 return result+esc(source.slice(cursor));
}
function textIntro(p,ids,pageIndex){return ids.map(i=>'<p class="intro-text" data-content="'+i+'">'+highlightSource(p.paragraphs[i],pageIndex)+'</p>').join('')}
function pHead(p,i,which){
 const title=chapterTitle(p,i);
 const head='<div class="paper-head"><span class="chapter-no">TRANG '+pageNo(i,which)+'</span></div>';
 return head+(which==='left'&&title&&!p.infographic?'<h1 class="paper-title">'+esc(title)+'</h1><div class="paper-rule"></div>':'');
}
const preview=()=>'<div class="preview" aria-live="polite"></div>';
const actions=()=>'<div class="paper-actions"><button class="primary small fulltext">Sổ tay của tôi <span aria-hidden="true">↗</span></button></div>';
const pNum=(i,side)=>'<div class="page-number"><span>'+pageNo(i,side)+'</span><span>'+esc(side==='left'?'':'eBook')+'</span></div>';
function leaf(p,i,side,inside){return '<article class="paper '+side+(moduleIndex(i)>=0?' module-paper':'')+(p.infographic?' infographic-paper':'')+'"><div class="paper-inner">'+pHead(p,i,side)+inside+pNum(i,side)+'</div></article>'}
function tocLeaf(side){
 if(side==='left')return '<article class="paper left contents-blank" aria-hidden="true"></article>';
 return '<article class="paper right contents-paper" aria-label="Mục lục"><div class="paper-inner"><h1 class="paper-title">MỤC LỤC</h1><div class="paper-rule"></div><nav class="contents-list" aria-label="Mục lục">'+pages.map((p,i)=>{
  if(i===10)return ""; // continuation of the chapter starting on page 19
  const title=chapterTitle(p,i).toLocaleUpperCase("vi-VN"),range=i===9?pageNo(i,"left")+"–"+pageNo(i+1,"right"):pageRange(i);
  return '<button type="button" class="contents-item" data-page="'+i+'" aria-label="'+esc(title?title+' – Trang '+range:'Trang '+range)+'"><b>'+esc(title||'Trang '+range)+'</b>'+(title?'<span class="contents-range">'+range+'</span>':'<span class="contents-range" aria-hidden="true">↗</span>')+'</button>';
 }).join('')+'</nav><div class="contents-space"></div><div class="contents-footer">eBook</div></div></article>';
}
function editorial54(kind){
const start='<div class="ed54-art '+kind+'" aria-hidden="true"><svg viewBox="0 0 420 94" xmlns="http://www.w3.org/2000/svg">';
if(kind==='stairs')return start+'<path d="M20 80 H110 V62 H200 V44 H290 V26 H400" fill="none" stroke="#b89b80" stroke-width="2"/><path d="M20 85 H110 V67 H200 V49 H290 V31 H400 V94 H20Z" fill="#c8102e" opacity=".09"/><circle cx="400" cy="26" r="5" fill="#c8102e"/></svg></div>';
if(kind==='bridge')return start+'<path d="M25 76 Q210 -52 395 76" stroke="#b89b80" stroke-width="2" fill="none"/><path d="M25 76 H395" stroke="#c8102e" stroke-width="2"/><g fill="#c8102e"><circle cx="25" cy="76" r="8"/><circle cx="395" cy="76" r="8"/></g><circle cx="210" cy="12" r="5" fill="#b89b80"/></svg></div>';
return '<div class="ed54-dial" aria-hidden="true"><svg viewBox="0 0 160 160"><circle cx="80" cy="80" r="70" fill="none" stroke="#b89b80"/><circle cx="80" cy="80" r="61" fill="none" stroke="#b89b80" stroke-dasharray="1 5"/><g class="ed54-needle"><path d="M80 13 L94 80 L80 147 L66 80Z" fill="#c8102e"/><path d="M80 80 L94 80 L80 147Z" fill="#34272b"/></g><circle cx="80" cy="80" r="9" fill="#b89b80"/></svg></div>';
}

function originalVisuals(i,p) {
 const v=p.paragraphs;
 switch(i){
  case 0: {
   const left=textIntro(p,[0,1],i)+`<section class="ig55"><div class="ig55-kicker">VIỆT NAM · TĂNG TRƯỞNG THƯỢNG LƯU</div><div class="ig55-grid">${point('5,459','Cá nhân có tài sản trên 10 triệu USD · Top 6 Đông Nam Á',[0],'red')}${point('19.4K','Triệu phú USD · Thuộc nhóm tăng nhanh nhất toàn cầu',[0])}</div></section>`+editorial54('stairs')+actions();
   const right=textIntro(p,[2,3],i)+`<section class="ig55"><div class="ig55-kicker">TRIỂN VỌNG TÀI SẢN</div><div class="ig55-grid">${point('~30%','Dự báo tăng nhóm tài sản trên 30 triệu USD · 2023–2028',[0],'span2')}${point('~15%','Tăng trưởng tài sản tài chính cá nhân · so với ~7% khu vực',[1])}${point('600 tỷ USD','Quy mô tài sản tài chính cá nhân Việt Nam đến 2027',[1],'dark')}</div></section>`+preview();
   return [left,right];
  }
  case 1: {
   const left=textIntro(p,[0,1,2,3],i)+editorial54('stairs')+actions();
   const tiers=[['CHUYỂN GIAO DI SẢN','3,4','t4'],['BẢO TOÀN TÀI SẢN',2,'t3'],['TÍCH LŨY TÀI SẢN',2,'t2'],['NỀN TẢNG TÀI CHÍNH',2,'t1']];
   const art60 = ["<path d=\"M113 12 70 91 113 106Z\" fill=\"#f72b40\"/><path d=\"M113 12 156 91 113 106Z\" fill=\"#b60020\"/>", "<path d=\"M72 119 113 105 154 119 113 133Z\" fill=\"#68696d\"/><path d=\"M72 119 113 133 113 179 49 158Z\" fill=\"#484a50\"/><path d=\"M154 119 113 133 113 179 177 158Z\" fill=\"#25272c\"/>", "<path d=\"M50 185 113 164 176 185 113 206Z\" fill=\"#c5c8cc\"/><path d=\"M50 185 113 206 113 251 27 222Z\" fill=\"#b4b7bd\"/><path d=\"M176 185 113 206 113 251 199 222Z\" fill=\"#858991\"/>", "<path d=\"M28 251 113 222 198 251 113 280Z\" fill=\"#e5e6e8\"/><path d=\"M28 251 113 280 113 322 5 286Z\" fill=\"#d4d6d9\"/><path d=\"M198 251 113 280 113 322 221 286Z\" fill=\"#aeb1b7\"/>"];
   const right='<div class="feature">'+textIntro(p,[4,5],i)+`<div class="pyr60" aria-label="Kim tự tháp gia sản"><svg class="pyr60-art" viewBox="0 0 230 340" aria-hidden="true"><ellipse cx="113" cy="326" rx="101" ry="8" fill="#222" opacity=".08"/>${art60.map((shape,j)=>`<g class="pyr60-shape" data-tier="${j}" style="--delay:${(3-j)*90}ms">${shape}</g>`).reverse().join('')}</svg><div class="pyr60-labels">${tiers.map((x,j)=>`<button type="button" class="pyr60-label hotspot" data-tier="${j}" data-paras="${x[1]}"><small>0${4-j}</small><b>${esc(x[0])}</b></button>`).join('')}</div></div>`+preview()+'</div>';
   return [left,right]
  }
  case 2: {
   const left=textIntro(p,[0,1],i)+`<section class="ig55"><div class="ig55-kicker">NHẬN THỨC</div><div class="ig55-grid three">${point('72%','Khách hàng thượng lưu tin bảo hiểm quan trọng trong hình thành và bảo toàn tài sản',[1],'red')}${point('75%','Khách hàng thượng lưu sử dụng BHNT để kế thừa và hoạch định di sản',[1])}${point('92%','Chuyên gia quản lý tài sản coi kế hoạch hưu trí là phần quan trọng của quản lý tài sản',[1],'grey')}</div></section>`+actions();
   const right=textIntro(p,[2,3,4],i)+`<section class="ig55"><div class="ig55-kicker">HÀNH ĐỘNG · LỰA CHỌN HOẠCH ĐỊNH DI SẢN</div><div class="ig55-grid action">${point('37%','Chỉ định người thụ hưởng trong hợp đồng BHNT',[2])}${point('36%','Ủy quyền tài sản và quyền đại diện pháp lý',[2])}${point('33%','Đã lập di chúc',[2])}${point('32%','Chưa thực hiện bất kỳ bước lập kế hoạch di sản chính thức nào',[2],'dark')}</div></section>`+preview();
   return [left,right]
  }
  case 3: {
   const left=textIntro(p,[0,1,2,3,4],i)+`<section class="ig55"><div class="ig55-kicker">03 THÁCH THỨC CHUYỂN GIAO</div><div class="ig55-challenges">${[['Quy định thừa kế','Di chúc và phân chia theo pháp luật',2],['Thuế & thanh khoản','Nghĩa vụ thuế và khả năng chuyển đổi tài sản',3],['Biến động thị trường','Giá trị tài sản tại thời điểm chuyển giao',4]].map((x,j)=>`<button class="hotspot" data-paras="${x[2]}"><i>0${j+1}</i><span><b>${x[0]}</b><small>${x[1]}</small></span></button>`).join('')}</div></section>`+actions();
   const right=textIntro(p,[5,6,7,8],i)+`<section class="ig55"><div class="ig55-kicker">02 CHÂN DUNG KHÁCH HÀNG</div><div class="ig55-grid profiles"><button class="hotspot" data-paras="6"><b>CHUYÊN GIA</b><strong>35–60</strong><small>Bảo vệ · Tăng trưởng bền vững · Cá nhân hóa</small></button><button class="hotspot" data-paras="7"><b>LÃNH ĐẠO DOANH NGHIỆP</b><strong>40–60+</strong><small>Quản trị rủi ro · Kế thừa · Bảo mật</small></button></div></section>`+'<div class="portraits"><button type="button" class="persona hotspot" data-paras="6"><div class="persona-img leftface" role="img" aria-label="Hình minh họa"></div><div class="persona-label"><b>CHUYÊN GIA</b><span>35–60 TUỔI</span></div></button><button type="button" class="persona hotspot" data-paras="7"><div class="persona-img rightface" role="img" aria-label="Hình minh họa"></div><div class="persona-label"><b>LÃNH ĐẠO DOANH NGHIỆP</b><span>40–60+ TUỔI</span></div></button></div>'+preview()+'</div>';
   return [left,right];
  }
  case 4: {
   const left=textIntro(p,[0,1,2],i)+editorial54('bridge')+editorial54('compass')+actions();
   const right='<div class="feature compact">'+textIntro(p,[3,4,5,6,7],i)+'<div class="compass">'+[['Đúng người',4,'○'],['Đúng thời điểm',5,'◔'],['Đúng giá trị',6,'◇']].map(x=>'<button type="button" class="compass-point hotspot" data-paras="'+x[1]+'"><span class="dial" aria-hidden="true">'+x[2]+'</span><b>'+esc(x[0])+'</b><span class="arr" aria-hidden="true">↗</span></button>').join('')+'</div><div class="product-band">PRU Bảo Vệ Tối Đa 2.0</div>'+preview()+'</div>';
   return [left,right]
  }
 }
}


function sourceLinks52(i,face){
 if(i===0)return face===0?[['Knight Frank – 5.459',links17[4][1]],['Tuổi Trẻ – 19.400',links17[0][1]]]:[['Báo Chính phủ – dự báo ~30%',links17[2][1]],['Knight Frank – tăng trưởng ~15%',links17[4][1]],['McKinsey – 600 tỷ USD',links17[3][1]],['McKinsey – PDF tiếng Việt',links17[1][1]]];
 if(i===2)return links19;
 return [];
}
function sourceStrip52(links){return links.length?'<aside class="source-strip52"><b>NGUỒN THAM KHẢO</b>'+references(links)+'</aside>':'';}
function metricSource52(value){const map={'5,459':[links17[4]],'19.4K':[links17[0]],'~15%':[links17[4]],'~30%':[links17[2]],'600 tỷ USD':[links17[3]]};return map[value]||[];}
function sourceAnchor52(links){return links.map(([label,url])=>'<a class="source-direct52" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer" title="'+esc(label)+'">Nguồn ↗</a>').join('');}

function visuals(i,p){const v=originalVisuals(i,p);v[0]+=sourceStrip52(sourceLinks52(i,0));v[1]+=sourceStrip52(sourceLinks52(i,1));const related=[[3,'Kim tự tháp gia sản'],[9,'La Bàn Giá Trị Di Sản'],[7,'Hồ sơ khách hàng thượng lưu'],[9,'La Bàn Giá Trị Di Sản'],[3,'Kim tự tháp gia sản']][i];if(related)v[0]=v[0].replace('Sổ tay của tôi <span aria-hidden="true">↗</span></button>','Sổ tay của tôi <span aria-hidden="true">↗</span></button> <button type="button" class="secondary small" data-related-v51="'+related[0]+'">'+esc(related[1])+' ↗</button>');for(let side=0;side<2;side++){const n=i*2+side+1;v[side]+='<div class="paper-actions voice53"><button class="primary small" type="button" data-original-voice="'+n+'">▶ Nghe trang '+n+'</button> <button class="secondary small" type="button" data-original-stop>■ Dừng</button></div>';}return v;}
const recordedTracks53 = ["v59/audio/page-01.mp3", "v59/audio/page-02.mp3", "v59/audio/page-03.mp3", "v59/audio/page-04.mp3", "v59/audio/page-05.mp3", "v59/audio/page-06.mp3", "v59/audio/page-07.mp3", "v59/audio/page-08.mp3", "v59/audio/page-09.mp3", "v59/audio/page-10.mp3"];
let recordedAudio53=null, recordedPage53=-1;
function syncVoice53(){book.querySelectorAll('[data-original-voice]').forEach(b=>{const active=Number(b.dataset.originalVoice)===recordedPage53; b.textContent=active&&recordedAudio53&&!recordedAudio53.paused?'Ⅱ Tạm dừng':active&&recordedAudio53&&recordedAudio53.currentTime>0?'▶ Tiếp tục':'▶ Nghe trang '+b.dataset.originalVoice;});}
function stopOriginalVoice(){if(recordedAudio53){recordedAudio53.pause();recordedAudio53=null;}recordedPage53=-1;try{window.speechSynthesis?.cancel()}catch(e){}syncVoice53();}
function bindOriginalVoice(p){book.querySelectorAll('[data-original-voice]').forEach(b=>b.addEventListener('click',()=>{const n=Number(b.dataset.originalVoice);if(recordedPage53===n&&recordedAudio53){if(recordedAudio53.paused)recordedAudio53.play().catch(()=>alert('Không thể phát âm thanh.'));else recordedAudio53.pause();syncVoice53();return;}stopOriginalVoice();moduleStop();const audio=new Audio(recordedTracks53[n-1]);recordedAudio53=audio;recordedPage53=n;audio.onended=()=>{if(recordedAudio53===audio)stopOriginalVoice()};audio.onplay=audio.onpause=syncVoice53;audio.play().catch(()=>{stopOriginalVoice();alert('Không thể phát âm thanh.');});}));book.querySelectorAll('[data-original-stop]').forEach(b=>b.addEventListener('click',stopOriginalVoice));}

function render(index,doAnim=false,face=0){
 document.getElementById('compactInfo')?.remove();
 stopOriginalVoice(); moduleStop();
 hideDesktopTooltip();
 finishInk();
 clearCurl();
 const oldIndex=current, oldBook=book.firstElementChild&&!book.hidden?book:null;
 let flip=null;
 if(doAnim&&oldIndex!==index&&oldBook&&index<pages.length&&oldIndex<pages.length&&!singleMode()&&prefs.zoom===100&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
   const old=book.querySelector(index>oldIndex?'.paper.right':'.paper.left');
   if(old){flip=document.createElement('div');flip.className='turn-leaf '+(index>oldIndex?'next':'prev');flip.setAttribute('aria-hidden','true');flip.inert=true;const clone=old.cloneNode(true);clone.querySelectorAll('button').forEach(b=>b.tabIndex=-1);copyInkCanvas(old,clone);flip.append(clone)}
 }
 current=index;
 if(doAnim)playTurnSound();
 if (current===pages.length) {
  book.hidden=true;let back=document.getElementById('backCover');
  if(!back){back=document.createElement('div');back.id='backCover';back.className='white-cover';back.setAttribute('aria-label','Bìa sau');stage.append(back)}
  back.hidden=false;afterRender(face);
 }else{
  const back=$('backCover');if(back)back.hidden=true;book.hidden=false;
  if(current===-1){
   book.innerHTML=tocLeaf('left')+tocLeaf('right');
   book.querySelectorAll('.contents-item').forEach(b=>b.onclick=()=>render(Number(b.dataset.page),true));
  }else{
   const p=pages[current];const [left,right]=visuals(current,p);
   book.innerHTML=leaf(p,current,'left',left)+leaf(p,current,'right',right);
   save(current);
   book.querySelectorAll('.hotspot').forEach(el=>{
    const ids=el.dataset.paras.split(',').map(Number);
    const update=()=>{const pv=book.querySelector('.preview');if(pv)pv.textContent=ids.map(n=>p.paragraphs[n]).join('\n\n')};
    el.addEventListener('pointerenter',e=>{if(!(desktopTooltipCapable()&&e.pointerType==='mouse'))update()});el.addEventListener('focus',update);
    el.addEventListener('click',()=>showCompactInfo(el,ids.map(n=>p.paragraphs[n]).join('\n\n')));
   });
   book.querySelectorAll('.fulltext').forEach(b=>b.addEventListener('click',showNotebook));
   bindV3Content(); bindOriginalVoice(p);
   book.querySelectorAll('.stat').forEach(el=>{const links=metricSource52(el.querySelector('strong')?.textContent);if(!links.length)return;const a=document.createElement('a');a.className='source-direct52';a.href=links[0][1];a.target='_blank';a.rel='noopener noreferrer';a.textContent='Nguồn ↗';a.title=links[0][0];const wrap=document.createElement('div');wrap.className='source-metric52';if(el.classList.contains('span2'))wrap.classList.add('span2');el.replaceWith(wrap);wrap.append(el,a);});

   book.querySelectorAll('.inline-link-v51').forEach(el=>el.addEventListener('click',()=>{const n=Number(el.closest('[data-content]').dataset.content);showCompactInfo(el,p.paragraphs[n]);}));
   book.querySelectorAll('[data-related-v51]').forEach(el=>el.addEventListener('click',()=>gotoPage(Number(el.dataset.relatedV51))));
   if(moduleIndex(current)>=0)bindModule(book);
  }
  book.querySelectorAll('.paper').forEach(el=>el.scrollTop=0);
  if(flip){book.append(flip);setTimeout(()=>flip.remove(),650)}
  afterRender(face);
  installCorners();
  fitCurrentSpread();
  if(doAnim&&layoutSingle){book.classList.remove('single-turn');void book.offsetWidth;book.classList.add('single-turn')}
  scheduleFit();
 }
 stage.scrollTop=0;stage.scrollLeft=0;updateNav();
 $('progress').innerHTML='<button type="button" class="progress-step contents-step '+(current===-1?'active':'')+'" data-page="-1" aria-label="Mục lục" '+(current===-1?'aria-current="page"':'')+'></button>'+pages.map((p,i)=>'<button type="button" class="progress-step '+(i===current?'active ': '')+(seen.has(i)?'visited':'')+'" data-page="'+i+'" aria-label="'+esc(spreadTitle(i))+'" '+(i===current?'aria-current="page"':'')+'></button>').join('');
 $('progress').querySelectorAll('button').forEach(b=>b.onclick=()=>render(Number(b.dataset.page),true));
}
function openReader(index,face=0){hideModal(false);home.hidden=true;reader.hidden=false;render(index,false,face)}
function goHome(){stopOriginalVoice();moduleStop();hideDesktopTooltip();finishInk();clearCurl();hideModal(false);if(focusMode)toggleFocus();setTool('read');$('annotationBar').hidden=true;reader.hidden=true;home.hidden=false;updateHome();$('start').focus()}
function navigate(n){
 if(drawing)finishInk();
 if(singleMode()){
  if(current===-1){if(n>0)render(0,true,0);return}
  if(current===pages.length){if(n<0)render(pages.length-1,true,1);return}
  const p=currentPage()+n;
  if(p===0)render(-1,true);else if(p>pages.length*2)render(pages.length,true);else render(spreadOf(p),true,sideOf(p));
 }else{const target=current+n;if(target>=-1&&target<=pages.length)render(target,true)}
}
function openModal(kind,title){if(kind==='read')return;if(kind!=='module')moduleStop();hideDesktopTooltip();clearCurl();if(modal.hidden)lastFocus=document.activeElement;modalKind=kind;$('drawerTitle').textContent=title;modal.hidden=false;home.inert=true;reader.inert=true;drawer.focus();}
function hideModal(restore=true){if(modal.hidden)return;if(modalKind==='module')moduleStop();modal.hidden=true;home.inert=false;reader.inert=false;modalKind='';if(restore&&lastFocus&&lastFocus.isConnected)lastFocus.focus();lastFocus=null;}
function showText(ids){
 if(current<0||current>=pages.length||!ids)return;
 const anchor=document.activeElement instanceof HTMLElement?document.activeElement:book;
 showCompactInfo(anchor,ids.map(i=>pages[current].paragraphs[i]).join('\n\n'));
}
function showToc(){if(reader.hidden)openReader(-1);else{hideModal(false);render(-1,true)}}
$('start').onclick=()=>openReader(-1);$('resume').onclick=()=>{const n=prefs.savedPage;if(Number.isInteger(n)&&n>=1&&n<=pages.length*2)openReader(spreadOf(n),sideOf(n));else openReader(saved??-1)};$('goHome').onclick=goHome;$('homeToc').onclick=showToc;$('toc').onclick=showToc;$('prev').onclick=()=>navigate(-1);$('next').onclick=()=>navigate(1);$('closeModal').onclick=()=>hideModal();$('modalClose').onclick=()=>hideModal();$('modalAll').onclick=showNotebook;
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch(e){$('fullscreen').title='Không hỗ trợ toàn màn hình trong trình duyệt này'}};
if(!document.fullscreenEnabled)$('fullscreen').hidden=true;
modal.addEventListener('click',e=>{if(e.target===modal)hideModal()});
document.addEventListener('keydown',e=>{
 if(!modal.hidden){if(e.key==='Escape'){e.preventDefault();hideModal()}if(e.key==='Tab'){const els=[...drawer.querySelectorAll('button:not([hidden]):not([disabled]),a[href],input:not([hidden]),select:not([hidden]),textarea:not([hidden]),[tabindex="0"]')];if(els.length){if(e.shiftKey&&(document.activeElement===els[0]||document.activeElement===drawer)){e.preventDefault();els.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===els.at(-1)){e.preventDefault();els[0].focus()}}}return;}
 if(!reader.hidden){if(e.target&&['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;if(e.key==='Escape'&&focusMode){toggleFocus();return}if(e.key==='ArrowRight'){e.preventDefault();navigate(1)}else if(e.key==='ArrowLeft'){e.preventDefault();navigate(-1)}}
});
/* V1.1 drag-to-fold interaction: physically reflect a clipped sheet across
   the perpendicular bisector of the dragged corner. All reading text and
   hotspot behavior remain owned by the original reader. */
let curl=null;
let curlFrame=0;
const clampCurl=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
const dotCurl=(a,b)=>a.x*b.x+a.y*b.y;
const curlPolygon=poly=>poly.length>=3?'polygon('+poly.map(p=>p.x.toFixed(2)+'px '+p.y.toFixed(2)+'px').join(',')+')':'polygon(0px 0px,0px 0px,0px 0px)';
function clipCurl(poly,n,cut,positive){
 const sign=positive?1:-1,out=[];
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],
    fa=sign*(dotCurl(a,n)-cut),fb=sign*(dotCurl(b,n)-cut);
  const ia=fa>=-1e-8,ib=fb>=-1e-8;
  if(ia)out.push(a);
  if(ia!==ib){
   const t=fa/(fa-fb);
   out.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
  }
 }
 return out;
}
function curlGeometry(w,h,anchor,point){
 let dx=point.x-anchor.x,dy=point.y-anchor.y,len=Math.hypot(dx,dy);
 if(len<.08){dx=anchor.x>w/2?-.08:.08;dy=0;len=.08;point={x:anchor.x+dx,y:anchor.y};}
 const n={x:dx/len,y:dy/len},mid={x:(anchor.x+point.x)/2,y:(anchor.y+point.y)/2},cut=dotCurl(mid,n);
 const rect=[{x:0,y:0},{x:w,y:0},{x:w,y:h},{x:0,y:h}];
 const front=clipCurl(rect,n,cut,true),flap=clipCurl(rect,n,cut,false);
 const matrix=[1-2*n.x*n.x,-2*n.x*n.y,-2*n.x*n.y,1-2*n.y*n.y,2*cut*n.x,2*cut*n.y];
 const points=[];
 rect.forEach((a,i)=>{
  const b=rect[(i+1)%rect.length],da=dotCurl(a,n)-cut,db=dotCurl(b,n)-cut;
  if(Math.abs(da)<1e-6)points.push(a);
  if(da*db<0){const t=da/(da-db);points.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});}
 });
 const unique=points.filter((p,i)=>points.findIndex(q=>Math.hypot(p.x-q.x,p.y-q.y)<.01)===i);
 const projection=rect.map(p=>dotCurl(p,n)),lo=Math.min(...projection),hi=Math.max(...projection);
 return {front,flap,matrix,n,cut,seam:unique,shade:clampCurl(100*(cut-lo)/Math.max(hi-lo,.01),0,100)};
}
function clearCurl(){
 const old=curl;curl=null;
 if(curlFrame){cancelAnimationFrame(curlFrame);curlFrame=0}
 if(old){old.layer.remove();try{if(old.pointerId!=null&&old.handle.hasPointerCapture(old.pointerId))old.handle.releasePointerCapture(old.pointerId)}catch(e){}}
 document.body.classList.remove('curl-dragging');
}
function getCurlMarkup(index,side){
 if(index===-1)return tocLeaf(side);
 if(index===pages.length)return '<article class="paper '+side+'"></article>';
 const p=pages[index],v=visuals(index,p);
 return leaf(p,index,side,v[side==='left'?0:1]);
}
function makeCurl(handle,dir,top){
 hideDesktopTooltip();
 clearCurl();
 const target=current+dir;
 if(reader.hidden||current>=pages.length||target< -1||target>pages.length||singleMode()||prefs.zoom>100||currentTool!=='read'||!modal.hidden)return null;
 book.querySelectorAll('.turn-leaf').forEach(el=>el.remove());
 const side=dir===1?'right':'left',backside=dir===1?'left':'right';
 const paper=book.querySelector('.paper.'+side);if(!paper)return null;
 const r=paper.getBoundingClientRect(),br=book.getBoundingClientRect();
 if(r.width<50||r.height<50)return null;
 const layer=document.createElement('div');
 layer.className='curl-layer';layer.inert=true;layer.setAttribute('aria-hidden','true');
 layer.style.cssText='left:'+(r.left-br.left)+'px;top:'+(r.top-br.top)+'px;width:'+r.width+'px;height:'+r.height+'px;';
 layer.innerHTML='<div class="curl-under">'+getCurlMarkup(target,side)+'<div class="curl-under-shade"></div></div><div class="curl-cast-shadow"></div><div class="curl-front"></div><div class="curl-flap">'+getCurlMarkup(target,backside)+'<div class="curl-flap-shade"></div></div><div class="curl-fold-line"></div>';
 const clone=paper.cloneNode(true);layer.querySelector('.curl-front').append(clone);copyInkCanvas(paper,clone);
 // Keep cloned content non-interactive; no duplicated IDs are left in the DOM.
 layer.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
 layer.querySelectorAll('button,a,[tabindex]').forEach(el=>el.tabIndex=-1);
 book.append(layer);clone.scrollTop=paper.scrollTop;
 fitCurlPages(layer.querySelectorAll('.curl-under .paper,.curl-flap .paper'));
 const w=r.width,h=r.height,anchor={x:dir===1?w:0,y:top?0:h};
 curl={handle,dir,target,top,w,h,anchor,r,layer,front:layer.querySelector('.curl-front'),flap:layer.querySelector('.curl-flap'),line:layer.querySelector('.curl-fold-line'),cast:layer.querySelector('.curl-cast-shadow'),shadow:layer.querySelector('.curl-flap-shade'),underShadow:layer.querySelector('.curl-under-shade'),mode:'preview',point:{...anchor}};
 return curl;
}
function drawCurl(c,p){
 if(!c||curl!==c)return;
 const maxX=c.dir===1?c.w-.08:2*c.w,
       minX=c.dir===1?-c.w:.08;
 p={x:clampCurl(p.x,minX,maxX),y:clampCurl(p.y,0,c.h)};
 c.point=p;
 const g=curlGeometry(c.w,c.h,c.anchor,p);
 c.front.style.clipPath=curlPolygon(g.front);
 c.flap.style.clipPath=curlPolygon(g.flap);
 c.flap.style.transform='matrix('+g.matrix.map(v=>Math.abs(v)<1e-9?0:v.toFixed(7)).join(',')+')';
 const angle=Math.atan2(g.n.x,-g.n.y)*180/Math.PI,
       at=g.shade,before=clampCurl(at-17,0,100),near=clampCurl(at-4,0,100),after=clampCurl(at+9,0,100);
 c.shadow.style.background='linear-gradient('+angle+'deg,transparent 0%,transparent '+before+'%,rgba(55,58,54,.14) '+near+'%,rgba(255,255,255,.64) '+at+'%,transparent '+after+'%,transparent 100%)';
 c.underShadow.style.background='linear-gradient('+angle+'deg,transparent '+before+'%,rgba(55,58,54,.16) '+at+'%,transparent '+after+'%)';
 if(g.seam.length>=2){
  const a=g.seam[0],b=g.seam[1],length=Math.hypot(b.x-a.x,b.y-a.y),deg=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
  c.line.style.cssText='display:block;left:'+a.x+'px;top:'+(a.y-1)+'px;width:'+length+'px;transform:rotate('+deg+'deg);';
  c.cast.style.cssText='display:block;left:'+a.x+'px;top:'+(a.y-12.5)+'px;width:'+length+'px;transform:rotate('+deg+'deg);';
 }else{c.line.style.display='none';c.cast.style.display='none';}
}
function settleCurl(c,commit){
 if(!c||curl!==c)return;
 if(curlFrame)cancelAnimationFrame(curlFrame);
 c.mode='settling';
 const start={...c.point},end={x:commit?(c.dir===1?-c.w:2*c.w):c.anchor.x+(c.dir===1?-.08:.08),y:c.anchor.y};
 const duration=window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:(commit?350:220);
 const finish=()=>{const target=c.target;clearCurl();if(commit){playTurnSound();render(target,false)}};
 if(!duration){finish();return;}
 const begin=performance.now();
 function step(now){
  if(curl!==c)return;
  const t=clampCurl((now-begin)/duration,0,1),ease=1-Math.pow(1-t,3);
  drawCurl(c,{x:start.x+(end.x-start.x)*ease,y:start.y+(end.y-start.y)*ease});
  if(t<1)curlFrame=requestAnimationFrame(step);else finish();
 }
 curlFrame=requestAnimationFrame(step);
}
function dragPoint(c,event){
 return {x:c.anchor.x+event.clientX-c.startX,y:c.anchor.y+event.clientY-c.startY}
}
function installCorners(){
 if(current>=pages.length)return;
 const dirs=[-1,1].filter(dir=>current+dir>=-1&&current+dir<=pages.length);
 dirs.forEach(dir=>[true,false].forEach(top=>{
  const h=document.createElement('button');h.type='button';
  h.className='drag-corner '+(dir===1?'next':'prev')+' '+(top?'top':'bottom');
  const label=(dir===1?'Kéo để lật trang sau':'Kéo để lật trang trước')+(top?' – góc trên':' – góc dưới');
  h.setAttribute('aria-label',label);h.title=label;
  h.addEventListener('pointerenter',e=>{
   if(e.pointerType==='touch'||(curl&&curl.mode==='drag'))return;
   const c=makeCurl(h,dir,top);
   if(c)drawCurl(c,{x:c.anchor.x+(dir===1?-1:1)*Math.min(29,c.w*.08),y:c.anchor.y+(top?1:-1)*Math.min(24,c.h*.08)});
  });
  h.addEventListener('pointerleave',()=>{if(curl&&curl.handle===h&&curl.mode==='preview')settleCurl(curl,false)});
  h.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return;
   const c=makeCurl(h,dir,top);if(!c)return;
   e.preventDefault();e.stopPropagation();c.mode='drag';c.pointerId=e.pointerId;c.startX=e.clientX;c.startY=e.clientY;c.startTime=performance.now();
   document.body.classList.add('curl-dragging');try{h.setPointerCapture(e.pointerId)}catch(err){}
   drawCurl(c,{x:c.anchor.x+(dir===1?-1:1)*Math.min(15,c.w*.06),y:c.anchor.y+(top?1:-1)*Math.min(15,c.h*.06)});
  });
  h.addEventListener('pointermove',e=>{
   const c=curl;if(!c||c.handle!==h||c.mode!=='drag'||c.pointerId!==e.pointerId)return;
   e.preventDefault();drawCurl(c,dragPoint(c,e));
  });
  h.addEventListener('pointerup',e=>{
   const c=curl;if(!c||c.handle!==h||c.mode!=='drag'||c.pointerId!==e.pointerId)return;
   e.preventDefault();e.stopPropagation();drawCurl(c,dragPoint(c,e));
   const distance=c.dir===1?c.anchor.x-c.point.x:c.point.x-c.anchor.x;
   const fast=distance>Math.max(65,.19*c.w)&&distance/Math.max(1,performance.now()-c.startTime)>.75;
   settleCurl(c,distance>=.54*c.w||fast);
   try{if(h.hasPointerCapture(e.pointerId))h.releasePointerCapture(e.pointerId)}catch(err){}
  });
  h.addEventListener('pointercancel',e=>{if(curl&&curl.handle===h&&curl.mode==='drag'&&curl.pointerId===e.pointerId)settleCurl(curl,false)});
  h.addEventListener('lostpointercapture',()=>{if(curl&&curl.handle===h&&curl.mode==='drag')settleCurl(curl,false)});
  h.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(e.detail===0){clearCurl();navigate(dir)}});
  book.append(h);
 }));
}
window.addEventListener('resize',()=>{if(curl)clearCurl()},{passive:true});
window.addEventListener('blur',()=>{if(curl)clearCurl()});

/* V1.2: fit every spread to the available real paper box using the same
   scale on both leaves. Width is expanded in the unscaled layout so
   text reflows naturally rather than being clipped by a transform. */
let fitFrame=0;
function resetPaperFit(paper){
 const inner=paper.querySelector('.paper-inner');
 if(!inner)return;
 inner.style.width='';inner.style.minHeight='';inner.style.transform='';inner.style.transformOrigin='';
 paper.removeAttribute('data-page-scale');
}
function fitPaperSet(papers){
 papers=Array.from(papers).filter(Boolean);
 if(window.innerWidth<900){papers.forEach(resetPaperFit);return 1}
 const items=[];
 for(const paper of papers){
  const inner=paper.querySelector('.paper-inner');if(!inner)continue;
  const cs=getComputedStyle(paper);
  const num=x=>Number.parseFloat(x)||0;
  const w=paper.clientWidth-num(cs.paddingLeft)-num(cs.paddingRight)-1.5;
  const h=paper.clientHeight-num(cs.paddingTop)-num(cs.paddingBottom)-2;
  if(w<=5||h<=5)continue;
  items.push({paper,inner,w,h});
 }
 if(!items.length)return 1;
 // Measure in virtual layout coordinates; no scale when taking dimensions.
 function probe(scale){
  for(const x of items){
   x.inner.style.transform='none';
   x.inner.style.minHeight='0px';
   x.inner.style.width=x.w/scale+'px';
  }
  return items.every(x=>{
   const box=x.inner.getBoundingClientRect();
   // offset sizes and scroll sizes are untransformed, even when an outer
   // curl layer is reflected about the spine.
   const height=Math.max(x.inner.offsetHeight,x.inner.scrollHeight,box.height||0),
         width=Math.max(x.inner.offsetWidth,x.inner.scrollWidth);
   return height*scale<=x.h+0.5&&width*scale<=x.w+0.8;
  });
 }
 let scale=1;
 if(!probe(1)){
  let low=.15,high=1;
  while(!probe(low)&&low>.025)low*=.5;
  for(let i=0;i<10;i++){
   const mid=(low+high)/2;
   if(probe(mid))low=mid;else high=mid;
  }
  scale=Math.max(.012,Math.floor(low*1000)/1000);
 }
 for(const x of items){
  x.inner.style.width=x.w/scale+'px';
  x.inner.style.minHeight=x.h/scale+'px';
  x.inner.style.transformOrigin='top left';
  x.inner.style.transform=scale===1?'none':'scale('+scale+')';
  x.paper.dataset.pageScale=String(scale);
  x.paper.scrollTop=0;
 }
 return scale;
}
function livePapers(){
 return Array.from(book.children).filter(e=>e.classList.contains('paper'));
}
function fitCurrentSpread(){
 if(reader.hidden||book.hidden||current>=pages.length||curl)return;
 return layoutBook();
}
function scheduleFit(){
 if(fitFrame)cancelAnimationFrame(fitFrame);
 fitFrame=requestAnimationFrame(()=>{fitFrame=0;fitCurrentSpread()});
}
window.addEventListener('resize',scheduleFit,{passive:true});
if(typeof ResizeObserver!=='undefined'){
 const paperResizer=new ResizeObserver(scheduleFit);paperResizer.observe(stage);
}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(scheduleFit);

/* V2.1 | responsive, annotation, notebook and search. */
const W=560, MIN_H=740, STORE='pru-legacy-v50-original-reader';
const FONT_STEPS=[85,100,115,130,145], ZOOM_STEPS=[100,125,150,175,200,250];
const DEFAULT_STATE={font:100,zoom:100,face:0,savedPage:null,marks:{},ink:{},visited:[],sound:false,notes:{},journal:''};
let prefs=JSON.parse(JSON.stringify(DEFAULT_STATE)), storageOK=true;
try{
 const raw=localStorage.getItem(STORE);
 if(raw){const data=JSON.parse(raw);prefs={...prefs,...data};}
 else if(localStorage.getItem('pru-legacy-v50-unused40-reader')){prefs={...prefs,...remapV4(JSON.parse(localStorage.getItem('pru-legacy-v50-unused40-reader')))};}
 else {const legacy=localStorage.getItem('pru-legacy-v50-unused30-reader');if(legacy){const d=JSON.parse(legacy),mapPage=n=>n<=12?n:n===15?27:n===16?28:null;const mapObj=o=>Object.fromEntries(Object.entries(o||{}).filter(([k])=>mapPage(+k)).map(([k,v])=>[mapPage(+k),v]));prefs={...prefs,font:d.font,zoom:d.zoom,sound:d.sound,journal:d.journal,marks:mapObj(d.marks),notes:mapObj(d.notes),ink:mapObj(d.ink),visited:(d.visited||[]).map(mapPage).filter(Boolean),savedPage:mapPage(d.savedPage)||null};}}
 localStorage.setItem(STORE,JSON.stringify(prefs));
}catch(e){storageOK=false}
prefs.font=FONT_STEPS.includes(prefs.font)?prefs.font:100;
prefs.zoom=Number.isFinite(prefs.zoom)?Math.max(100,Math.min(250,prefs.zoom)):100;
prefs.marks=prefs.marks&&typeof prefs.marks==='object'?prefs.marks:{};
prefs.ink=prefs.ink&&typeof prefs.ink==='object'?prefs.ink:{};
prefs.visited=Array.isArray(prefs.visited)?prefs.visited:[];
prefs.notes=prefs.notes&&typeof prefs.notes==='object'&&!Array.isArray(prefs.notes)?prefs.notes:{};
prefs.journal=typeof prefs.journal==='string'?prefs.journal:'';
let activeFace=0, physicalPage=0, currentScale=1, layoutHeight=MIN_H, layoutSingle=false;
let currentTool='read', inkColor='#751230', inkWidth=3, drawing=null, focusMode=false;
const redoStack={}, canvasByPage=new Map();
const icons={
 home:'<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-6h6v6"/>',
 toc:'<path d="M4 5h16M4 12h16M4 19h16"/><path d="M7 5v0M7 12v0M7 19v0"/>',
 book:'<path d="M4 4h6a3 3 0 0 1 3 3v14a3 3 0 0 0-3-3H4zM13 7a3 3 0 0 1 3-3h5v14h-5a3 3 0 0 0-3 3"/>',
 search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
 expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
 focus:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/><circle cx="12" cy="12" r="3"/>',
 pen:'<path d="m4 20 4-1 13-13-3-3L5 16zM14 7l3 3M3 21h18"/>',
 marker:'<path d="m4 15 4 4L20 7l-4-4zM4 15l-1 6 6-2M11 8l5 5"/>',
 erase:'<path d="m4 14 10-10 7 7-10 10H7zM8 10l7 7M11 21h10"/>',
 edit:'<path d="M4 19h16M6 15l9-9 3 3-9 9H6zM15 6l2-2 3 3-2 2"/>',
 check:'<path d="m5 12 5 5L20 7"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
 users:'<circle cx="9" cy="7" r="3"/><circle cx="18" cy="9" r="2"/><path d="M3 20v-3a6 6 0 0 1 12 0v3M16 14a4 4 0 0 1 5 4v2"/>',
 hand:'<path d="M8 12V6a2 2 0 0 1 4 0v5-7a2 2 0 0 1 4 0v8-5a2 2 0 0 1 4 0v8a6 6 0 0 1-6 6h-2a6 6 0 0 1-5-3l-4-6a2 2 0 0 1 3-2z"/>',
 undo:'<path d="M9 5 4 10l5 5M4 10h10a6 6 0 0 1 0 12"/>',
 redo:'<path d="m15 5 5 5-5 5m5-5H10a6 6 0 0 0 0 12"/>',
 trash:'<path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
 bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>'
};
function icon(name){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>'}
function toolIcon(id,name){const b=$(id);if(b)b.innerHTML=icon(name)+(b.dataset.label?'<span class="word">'+esc(b.dataset.label)+'</span>':'')}
function persist(){
 try{localStorage.setItem(STORE,JSON.stringify(prefs));storageOK=true;}catch(e){storageOK=false;}
 $('storageWarning').hidden=storageOK;
}
function singleMode(w=window.innerWidth,h=window.innerHeight||900,coarse=window.matchMedia('(pointer:coarse)').matches){
 return w<900||(w<=1100&&h>w)||(coarse&&h<=500);
}
function isContent(){return current>=0&&current<pages.length}
function facePage(i,face){return i*2+face+1}
function currentPage(){return isContent()?facePage(current,activeFace):0}
function sideOf(n){return (n-1)%2}
function spreadOf(n){return Math.floor((n-1)/2)}
function faceLabel(n){const p=pages[spreadOf(n)];return 'Trang '+String(n).padStart(2,'0')+(p&&chapterTitle(p,spreadOf(n))?' · '+chapterTitle(p,spreadOf(n)):'')}
function gotoPage(n){if(n<1||n>pages.length*2)return;hideModal(false);render(spreadOf(n),true,sideOf(n));}
function pageIds(i,side){return pages[i].sides[side]||[]}
function rememberFace(){
 if(!isContent())return;
 physicalPage=currentPage();
 prefs.savedPage=physicalPage;
 const visible=layoutSingle?[physicalPage]:[facePage(current,0),facePage(current,1)];
 prefs.visited=[...new Set([...prefs.visited,...visible])].sort((a,b)=>a-b);persist();
}
function updateNav(){
 const total=pages.length*2;
 $('count').textContent=current===-1?'Mục lục':current===pages.length?'Bìa sau':(layoutSingle?String(currentPage()).padStart(2,'0'):pageRange(current))+' / '+String(total).padStart(2,'0');
 $('prev').disabled=current===-1;$('next').disabled=current===pages.length;
 $('readingBar').style.width=(current<0?0:current>=pages.length?100:(layoutSingle?currentPage():facePage(current,1))/total*100)+'%';
 $('readProgress').setAttribute('aria-valuenow',String(current<0?0:current>=pages.length?total:layoutSingle?currentPage():facePage(current,1)));
 reader.dataset.zoomed=String(prefs.zoom>100);$('fontValue').textContent=prefs.font+'%';$('zoomValue').textContent=Math.round(prefs.zoom)+'%';
 $('fontDown').disabled=prefs.font<=FONT_STEPS[0];$('fontUp').disabled=prefs.font>=FONT_STEPS.at(-1);
 $('zoomDown').disabled=prefs.zoom<=100;$('zoomUp').disabled=prefs.zoom>=250;
 $('annotation').disabled=!isContent();$('inkPage').textContent=isContent()?'Trang '+String(currentPage()).padStart(2,'0'):'';
 $('undoInk').disabled=!currentPage()||!actionsFor(currentPage()).length;
 $('redoInk').disabled=!currentPage()||!(redoStack[currentPage()]||[]).length;
 $('clearInk').disabled=!currentPage()||!hasInk(currentPage());
 for(const paper of livePapers()){
  const b=paper.querySelector('.book-mark');if(b)b.setAttribute('aria-pressed',String(!!prefs.marks[paper.dataset.pageId]));
  const note=paper.querySelector('.sticky-control');if(note)note.setAttribute('aria-pressed',String(!!prefs.notes[paper.dataset.pageId]));
 }
}
function syncLayout(){
 layoutSingle=singleMode();
 book.dataset.single=String(layoutSingle);
 book.dataset.face=String(current===-1?1:activeFace);
}
function setActiveFace(face){
 if(!isContent()||activeFace===face)return;
 activeFace=face;book.dataset.face=String(face);rememberFace();updateNav();
}
function afterRender(face=0){
 drawing=null;canvasByPage.clear();activeFace=face===1?1:0;
 syncLayout();
 if(!isContent()){$('annotationBar').hidden=true;setTool('read');}
 for(const [face,paper] of livePapers().entries()){
  if(!isContent())continue;
  const n=facePage(current,face);paper.dataset.pageId=String(n);
  const inner=paper.querySelector('.paper-inner');if(!inner)continue;
  const mark=document.createElement('button');mark.type='button';mark.className='book-mark';mark.innerHTML=icon('bookmark');
  mark.title='Đánh dấu trang '+n;mark.setAttribute('aria-label',mark.title);mark.setAttribute('aria-pressed',String(!!prefs.marks[n]));
  mark.onclick=e=>{e.stopPropagation();setActiveFace(face);prefs.marks[n]=!prefs.marks[n];persist();updateNav()};
  inner.append(mark);
  const note=document.createElement('button');note.type='button';note.className='sticky-control';note.textContent='✎';
  note.title='Sticker Note – Trang '+n;note.setAttribute('aria-label','Ghi chú trang '+n);note.setAttribute('aria-pressed',String(!!prefs.notes[n]));
  note.onclick=e=>{e.stopPropagation();setActiveFace(face);showStickyNote(n)};
  inner.append(note);
  const canvas=document.createElement('canvas');canvas.className='ink-layer';canvas.setAttribute('aria-label','Vùng ghi chú trang '+n);inner.append(canvas);
  canvasByPage.set(n,{canvas,inner,anchors:[]});
  inner.addEventListener('pointerdown',()=>setActiveFace(face));
  installInk(canvas,n,face);
 }
 if(isContent())rememberFace();
 updateNav();
}
function actionElements(inner){
 return [...inner.querySelectorAll('.intro-text,.slide-copy,.paper-title,.v3-metric,.pyr-tier,.challenge,.persona,.compass-point,.product-band,.page-number,.profile-list,.journal-input')];
}
function measureAnchors(record){
 const r=record.inner.getBoundingClientRect(),s=r.width/W||currentScale||1;
 record.anchors=actionElements(record.inner).map(el=>{
  const b=el.getBoundingClientRect();return {x:(b.left-r.left)/s,y:(b.top-r.top)/s,w:b.width/s,h:b.height/s}
 });
}
function localPoint(e,record){
 const r=record.canvas.getBoundingClientRect();
 const x=(e.clientX-r.left)*W/Math.max(1,r.width),y=(e.clientY-r.top)*layoutHeight/Math.max(1,r.height);
 let a=-1,rx=0,ry=0;
 for(let j=0;j<record.anchors.length;j++){const b=record.anchors[j];if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){a=j;rx=(x-b.x)/Math.max(1,b.w);ry=(y-b.y)/Math.max(1,b.h);break}}
 return {x:Math.round(x*10)/10,y:Math.round(y*10)/10,a,rx:Math.round(rx*1000)/1000,ry:Math.round(ry*1000)/1000};
}
function projected(p,record){const b=record.anchors[p.a];return b?{x:b.x+p.rx*b.w,y:b.y+p.ry*b.h}:p}
function actionsFor(n){return Array.isArray(prefs.ink[n])?prefs.ink[n]:[]}
function hasInk(n){const a=actionsFor(n);let i=a.findLastIndex?a.findLastIndex(x=>x.kind==='clear'):(()=>{for(let j=a.length-1;j>=0;j--)if(a[j].kind==='clear')return j;return -1})();return a.slice(i+1).some(x=>x.kind==='pen'||x.kind==='highlight')}
function drawAction(ctx,action,record){
 if(action.kind==='clear'){ctx.clearRect(0,0,W,layoutHeight);return}
 if(!action.points||!action.points.length)return;
 ctx.save();ctx.globalCompositeOperation=action.kind==='erase'?'destination-out':'source-over';
 ctx.globalAlpha=action.kind==='highlight'?.28:1;
 ctx.strokeStyle=action.color;ctx.fillStyle=action.color;ctx.lineWidth=action.width;ctx.lineJoin='round';ctx.lineCap=action.kind==='highlight'?'square':'round';
 const pts=action.points.map(p=>projected(p,record));ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);
 if(pts.length===1){ctx.lineTo(pts[0].x+.1,pts[0].y+.1)}else for(const p of pts.slice(1))ctx.lineTo(p.x,p.y);
 ctx.stroke();ctx.restore();
}
function repaint(n){
 const record=canvasByPage.get(n);if(!record)return;const ctx=record.canvas.getContext('2d');if(!ctx)return;
 const ratio=record.canvas.width/W;ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,W,layoutHeight);
 for(const act of actionsFor(n))drawAction(ctx,act,record);
 if(drawing&&drawing.page===n)drawAction(ctx,drawing.action,record);
}
function resizeInk(){
 for(const [n,rec] of canvasByPage){if(!rec.canvas.getBoundingClientRect().width)continue;
  rec.canvas.width=Math.round(W*2);rec.canvas.height=Math.ceil(layoutHeight*2);
  measureAnchors(rec);repaint(n);
 }
}
function commit(n,action){
 prefs.ink[n]=[...actionsFor(n),action];redoStack[n]=[];persist();repaint(n);updateNav();
}
function finishInk(commitStroke=true){
 if(!drawing)return;const {page,action}=drawing;drawing=null;
 if(commitStroke&&action.points.length)commit(page,action);else repaint(page);
}
function installInk(canvas,n,face){
 canvas.addEventListener('pointerdown',e=>{
  if(currentTool==='read'||!e.isPrimary||e.button!==0)return;
  e.preventDefault();e.stopPropagation();setActiveFace(face);clearCurl();
  const record=canvasByPage.get(n);measureAnchors(record);
  drawing={page:n,id:e.pointerId,action:{kind:currentTool,color:inkColor,width:currentTool==='erase'?Math.max(16,inkWidth*5):currentTool==='highlight'?Math.max(13,inkWidth*4):inkWidth,points:[localPoint(e,record)]}};
  try{canvas.setPointerCapture(e.pointerId)}catch(err){}repaint(n);
 });
 canvas.addEventListener('pointermove',e=>{
  if(!drawing||drawing.page!==n||drawing.id!==e.pointerId)return;
  e.preventDefault();const a=drawing.action,record=canvasByPage.get(n);
  const events=e.getCoalescedEvents?e.getCoalescedEvents():[e];
  for(const ev of (events.length?events:[e])){const p=localPoint(ev,record),last=a.points.at(-1);if(Math.hypot(p.x-last.x,p.y-last.y)>.65&&a.points.length<2400)a.points.push(p)}
  repaint(n);
 });
 canvas.addEventListener('pointerup',e=>{if(drawing&&drawing.id===e.pointerId){e.preventDefault();finishInk();}});
 canvas.addEventListener('pointercancel',e=>{if(drawing&&drawing.id===e.pointerId)finishInk()});
 canvas.addEventListener('lostpointercapture',e=>{if(drawing&&drawing.id===e.pointerId)finishInk()});
}
function setTool(tool){
 if(!['read','pen','highlight','erase'].includes(tool))return;
 hideDesktopTooltip();
 finishInk();currentTool=tool;reader.dataset.tool=tool;clearCurl();
 for(const t of ['read','pen','highlight','erase'])$('tool-'+t).setAttribute('aria-pressed',String(t===tool));
 $('annotation').setAttribute('aria-pressed',String(!$('annotationBar').hidden));
}
function undoInk(){const n=currentPage(),a=actionsFor(n);if(!a.length)return;(redoStack[n]??=[]).push(a.pop());persist();repaint(n);updateNav()}
function redoInk(){const n=currentPage(),a=redoStack[n];if(!a||!a.length)return;prefs.ink[n]=[...actionsFor(n),a.pop()];persist();repaint(n);updateNav()}
function clearInk(){const n=currentPage();if(n&&hasInk(n)&&window.confirm('Xoá toàn bộ nét ghi chú trên trang '+n+'? Bạn có thể Hoàn tác.'))commit(n,{kind:'clear'})}
function setFont(value){finishInk();prefs.font=value;persist();fitCurrentSpread();updateNav()}
function setZoom(value,center=null){
 finishInk();const old=currentScale,rect=stage.getBoundingClientRect(),bx=book.offsetLeft,by=book.offsetTop,oldX=stage.scrollLeft,oldY=stage.scrollTop;
 const x=center?center.x-rect.left:stage.clientWidth/2,y=center?center.y-rect.top:stage.clientHeight/2;
 prefs.zoom=Math.max(100,Math.min(250,Math.round(value)));persist();fitCurrentSpread();updateNav();
 if(prefs.zoom===100){stage.scrollLeft=0;stage.scrollTop=0}
 else if(old&&currentScale){const ratio=currentScale/old;stage.scrollLeft=Math.max(0,book.offsetLeft+(oldX+x-bx)*ratio-x);stage.scrollTop=Math.max(0,book.offsetTop+(oldY+y-by)*ratio-y)}
}
function stepZoom(dir){const next=dir>0?ZOOM_STEPS.find(z=>z>prefs.zoom):[...ZOOM_STEPS].reverse().find(z=>z<prefs.zoom);if(next)setZoom(next)}
function stepFont(dir){const n=FONT_STEPS.indexOf(prefs.font)+dir;if(FONT_STEPS[n])setFont(FONT_STEPS[n])}
function scaleLayout(availW,availH,leaves,baseH,actualH,zoom){const desktop=window.matchMedia("(min-width:900px) and (pointer:fine)").matches;const fit=Math.max(.07,Math.min(desktop?2.5:1.45,availW/(W*leaves),availH/baseH));const scale=fit*zoom/100;return {fit,scale,width:W*leaves*scale,height:actualH*scale}}
let heightCache58=new Map();
function uniformHeight58(font){
 if(heightCache58.has(font))return heightCache58.get(font);
 const probe=book.cloneNode(false);probe.removeAttribute('id');probe.hidden=false;probe.dataset.single='false';probe.style.cssText='position:absolute;visibility:hidden;pointer-events:none;left:-20000px;top:0;width:'+W*2+'px;height:auto;transform:none';
 reader.style.setProperty('--reader-font',font/100);book.parentNode.append(probe);
 let max=MIN_H;
 try{for(let i=-1;i<pages.length;i++){
 if(i===-1)probe.innerHTML=tocLeaf('left')+tocLeaf('right');else{const p=pages[i],v=visuals(i,p);probe.innerHTML=leaf(p,i,'left',v[0])+leaf(p,i,'right',v[1]);}
 for(const el of probe.querySelectorAll('.paper-inner')){el.style.width=W+'px';el.style.height='auto';el.style.minHeight=MIN_H+'px';el.style.transform='none';max=Math.max(max,el.scrollHeight,el.offsetHeight);}
 }}finally{probe.remove();}
 const result=Math.ceil(max+12);heightCache58.set(font,result);return result;
}
window.addEventListener('resize',()=>heightCache58.clear());
if(document.fonts?.ready)document.fonts.ready.then(()=>{heightCache58.clear();scheduleFit()});

function layoutBook(){
 hideDesktopTooltip();
 if(reader.hidden||book.hidden||current>=pages.length||curl)return;
 if(drawing)finishInk();
 const wasSingle=layoutSingle;syncLayout();if(wasSingle!==layoutSingle&&isContent())rememberFace();
 const items=livePapers().map(p=>p.querySelector('.paper-inner')).filter(Boolean);
 if(!items.length)return;
 // Both canonical leaves are measured, including the temporarily hidden mobile face.
 const previous=book.dataset.single;book.dataset.single='false';
 book.style.width=(W*2)+'px';book.style.height='auto';
 function measure(font){
  reader.style.setProperty('--reader-font',font/100);
  let max=MIN_H;
  for(const el of items){el.style.transform='none';el.style.width=W+'px';el.style.height='auto';el.style.minHeight=MIN_H+'px';}
  for(const el of items)max=Math.max(max,el.scrollHeight,el.offsetHeight);
  return Math.ceil(max+2);
 }
 const baseline=uniformHeight58(100),natural=prefs.font===100?baseline:uniformHeight58(prefs.font);
 reader.style.setProperty('--reader-font',prefs.font/100);
 layoutHeight=Math.max(baseline,natural);
 book.dataset.single=previous;document.documentElement.style.setProperty('--reader-font',prefs.font/100);
 const css=getComputedStyle(stage),num=s=>parseFloat(s)||0;
 const aw=Math.max(80,stage.clientWidth-num(css.paddingLeft)-num(css.paddingRight)),ah=Math.max(80,stage.clientHeight-num(css.paddingTop)-num(css.paddingBottom));
 const size=scaleLayout(aw,ah,layoutSingle?1:2,baseline,layoutHeight,prefs.zoom);
 currentScale=size.scale;
 book.style.width=size.width+'px';book.style.height=size.height+'px';
 for(const el of items){el.style.width=W+'px';el.style.height=layoutHeight+'px';el.style.minHeight=layoutHeight+'px';el.style.transform='scale('+currentScale+')';}
 resizeInk();updateNav();
 return currentScale;
}
function fitCurlPages(els){
 for(const paper of els){const inner=paper.querySelector('.paper-inner');if(!inner)continue;inner.style.width=W+'px';inner.style.height=layoutHeight+'px';inner.style.minHeight=layoutHeight+'px';inner.style.transform='scale('+currentScale+')';}
}
function copyInkCanvas(from,to){const a=from.querySelector('canvas.ink-layer'),b=to.querySelector('canvas.ink-layer');if(a&&b){b.width=a.width;b.height=a.height;b.getContext('2d').drawImage(a,0,0)}}
function downloadFile(name,text,type){
 const blob=new Blob([text],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function notePages(){return Array.from({length:pages.length*2},(_,i)=>i+1).filter(n=>prefs.marks[n]||hasInk(n)||prefs.notes[n]);}
function noteSummary(n){return [prefs.marks[n]?'Đã đánh dấu':'',hasInk(n)?'Có nét ghi chú':'',prefs.notes[n]?'Có Sticker Note':''].filter(Boolean).join(' · ')}
function notebookRows(ids){
 return ids.length?ids.map(n=>'<button class="note-card" data-note-page="'+n+'"><span><b>'+esc(faceLabel(n))+'</b><small>'+esc(noteSummary(n))+'</small>'+(prefs.notes[n]?'<span class="note-excerpt">'+esc(prefs.notes[n])+'</span>':'')+'</span><span>›</span></button>').join(''):'<p>Chưa có ghi chú hoặc dấu trang.</p>';
}
function exportLearning(){
 const out=['NHẬT KÝ HỌC TẬP CỦA TÔI','HÀNH TRÌNH KIẾN TẠO DI SẢN','',prefs.journal||'', '','GHI CHÚ VÀ DẤU TRANG'];
 notePages().forEach(n=>{out.push('',faceLabel(n),noteSummary(n));if(prefs.notes[n])out.push(prefs.notes[n])});
 out.push('','Các nét bút và màu highlight được giữ trong bản sao lưu JSON.');
 downloadFile('PRU_Legacy_My_Learning_Notes.txt','\uFEFF'+out.join('\n'),'text/plain;charset=utf-8');
}
function refreshJournal(){
 const list=book.querySelector('.journal-list');
 if(!list)return;
 const ids=notePages();list.innerHTML=notebookRows(ids.slice(-6))+(ids.length>6?'<p class="notebook-intro">'+ids.length+' trang đã lưu · Xem toàn bộ trong sổ tay.</p>':'');
 list.querySelectorAll('[data-note-page]').forEach(b=>b.onclick=()=>gotoPage(Number(b.dataset.notePage)));
}
function showStickyNote(n){
 hideDesktopTooltip();finishInk();setTool('read');
 openModal('sticky','Sticker Note · '+faceLabel(n));$('modalAll').hidden=true;
 $('drawerBody').innerHTML='<label for="stickyInput" class="notebook-intro">Ghi chú của tôi</label><textarea id="stickyInput" class="sticky-input" rows="8" maxlength="12000" placeholder="Nhập ghi chú cho trang này…"></textarea><div class="notebook-tools"><button class="primary" id="saveSticky">Lưu ghi chú</button><button class="secondary" id="deleteSticky">Xóa ghi chú</button></div>';
 const input=$('stickyInput');input.value=prefs.notes[n]||'';input.focus();
 $('saveSticky').onclick=()=>{const value=input.value.trim();if(value)prefs.notes[n]=value;else delete prefs.notes[n];persist();updateNav();refreshJournal();hideModal()};
 $('deleteSticky').onclick=()=>{if(!prefs.notes[n]||window.confirm('Xóa Sticker Note của trang này?')){delete prefs.notes[n];persist();updateNav();refreshJournal();hideModal()}};
}
function showGlossary(id){
 const g=glossary[id];if(!g)return;
 openModal('glossary',g.term);$('modalAll').hidden=true;
 let body='<p class="glossary-category">'+(g.type==='metric'?'GIẢI MÃ CON SỐ':'TÌM HIỂU THUẬT NGỮ')+'</p><p class="glossary-body">'+esc(g.body)+'</p>';
 if(g.detail){body+='<div class="glossary-detail">'+g.detail.map(x=>'<p>'+esc(x.replace(/^Nguồn:\s*/,''))+'</p>').join('')+'</div>'}
 const metricLinks={'17-1-0':[links17[4]],'17-1-1':[links17[0]],'17-1-2':[links17[2]],'17-1-3':[links17[1],links17[3]],'17-1-4':[links17[1],links17[3]]};
 if(metricLinks[id])body+=references(metricLinks[id]);else if(id.startsWith('19-1-'))body+=references(links19);
 $('drawerBody').innerHTML=body;$('drawerBody').scrollTop=0;
}
function bindV3Content(){
 book.querySelectorAll('[data-glossary]').forEach(b=>b.addEventListener('click',()=>showCompactInfo(b,glossary[b.dataset.glossary]?.body||'')));
 const j=book.querySelector('.journal-input');
 if(j){
  j.value=prefs.journal;
  j.addEventListener('input',()=>{prefs.journal=j.value;persist();book.querySelector('.journal-status').textContent=storageOK?'Đã lưu trên thiết bị.':'Không thể lưu trên thiết bị.'});
  book.querySelector('.journal-save').onclick=()=>{prefs.journal=j.value;persist();book.querySelector('.journal-status').textContent=storageOK?'Đã lưu ghi chú.':'Không thể lưu; hãy xuất ghi chú.'};
  book.querySelector('.journal-export').onclick=exportLearning;
  book.querySelector('.journal-notebook').onclick=showNotebook;refreshJournal();
 }
}
function showNotebook(){
 openModal('notebook','Sổ tay của tôi');$('modalAll').hidden=true;
 const body=$('drawerBody'),ids=notePages();
 body.innerHTML='<p class="notebook-intro">Các trang đã đánh dấu và ghi chú trên thiết bị này.</p>'+notebookRows(ids)+'<div class="notebook-tools"><button class="primary" id="goJournal">Nhật ký học tập</button><button class="secondary" id="exportTxt">Xuất ghi chú (.txt)</button><button class="secondary" id="exportNotes">Sao lưu ghi chú (.json)</button><button class="secondary" id="importNotes">Khôi phục ghi chú</button><input id="notesFile" type="file" accept=".json,application/json" hidden></div>';
 body.querySelectorAll('[data-note-page]').forEach(b=>b.onclick=()=>gotoPage(Number(b.dataset.notePage)));
 $('goJournal').hidden=true;$('exportTxt').onclick=exportLearning;
 $('exportNotes').onclick=()=>downloadFile('PRU_Legacy_Notes_V42.json',JSON.stringify({version:42,marks:prefs.marks,ink:prefs.ink,notes:prefs.notes,journal:prefs.journal},null,2),'application/json');
 $('importNotes').onclick=()=>$('notesFile').click();
 $('notesFile').onchange=async e=>{try{const file=e.target.files[0];if(!file)return;if(file.size>8e6)throw Error('Tệp quá lớn');let d=JSON.parse(await file.text());if(!validBackup(d))throw Error('Tệp sao lưu không hợp lệ');if(d.version===4)d=remapV4(d);if(!window.confirm('Khôi phục sẽ thay thế ghi chú và dấu trang hiện tại. Tiếp tục?'))return;prefs.marks=d.marks;prefs.ink=d.ink;prefs.notes=d.notes;prefs.journal=d.journal;for(const k of Object.keys(redoStack))delete redoStack[k];persist();resizeInk();updateNav();refreshJournal();const j=book.querySelector('.journal-input');if(j)j.value=prefs.journal;showNotebook()}catch(err){window.alert('Không thể khôi phục: '+err.message)}};
 body.scrollTop=0;
}
function validBackup(d){
 if(!d||![4,42].includes(d.version)||!d.marks||!d.ink||!d.notes||typeof d.journal!=='string'||Object.values([d.marks,d.ink,d.notes]).some(x=>typeof x!=='object'||Array.isArray(x)))return false;
 const validKey=k=>/^\d+$/.test(k)&&+k>=1&&+k<=(d.version===4?24:pages.length*2);
 return Object.entries(d.notes).every(([k,v])=>validKey(k)&&typeof v==='string'&&v.length<=12000)&&Object.entries(d.marks).every(([k,v])=>validKey(k)&&typeof v==='boolean')&&Object.entries(d.ink).every(([k,v])=>validKey(k)&&Array.isArray(v)&&v.length<5000&&v.every(a=>a&&(a.kind==='clear'||(['pen','highlight','erase'].includes(a.kind)&&/^#[0-9a-f]{6}$/i.test(a.color)&&Number.isFinite(a.width)&&a.width>0&&a.width<=100&&Array.isArray(a.points)&&a.points.length<=2400&&a.points.every(p=>p&&['x','y','a','rx','ry'].every(key=>Number.isFinite(p[key])))))));
}
function searchMatches(query){
 const q=query.trim().toLocaleLowerCase('vi');if(!q)return [];
 const results=[];
 pages.forEach((p,i)=>[0,1].forEach(face=>{for(const k of pageIds(i,face)){const str=p.paragraphs[k],pos=str.toLocaleLowerCase('vi').indexOf(q);if(pos!==-1)results.push({page:facePage(i,face),text:str,pos,len:q.length})}}));
 return results;
}
function showSearch(){
 openModal('search','Tìm kiếm');$('modalAll').hidden=true;
 $('drawerBody').innerHTML='<label for="searchQuery" class="notebook-intro">Tìm từ khóa trong nội dung sách</label><input id="searchQuery" class="search-input" type="search" placeholder="Nhập từ khóa…" autocomplete="off"><div id="searchResults" aria-live="polite"></div>';
 const input=$('searchQuery'),out=$('searchResults');
 const search=()=>{const q=input.value.trim(),matches=searchMatches(q);out.innerHTML=q?(matches.length?'<p class="notebook-intro">'+matches.length+' đoạn phù hợp</p>'+matches.map(m=>{const start=Math.max(0,m.pos-45),end=Math.min(m.text.length,m.pos+m.len+90);return '<button class="search-result" data-result-page="'+m.page+'"><b>'+esc(faceLabel(m.page))+'</b>'+(start?'…':'')+esc(m.text.slice(start,m.pos))+'<mark>'+esc(m.text.slice(m.pos,m.pos+m.len))+'</mark>'+esc(m.text.slice(m.pos+m.len,end))+(end<m.text.length?'…':'')+'</button>'}).join(''):'<p>Không tìm thấy nội dung phù hợp.</p>'):'';
 out.querySelectorAll('[data-result-page]').forEach(b=>b.onclick=()=>gotoPage(Number(b.dataset.resultPage)))};
 input.addEventListener('input',search);input.focus();$('drawerBody').scrollTop=0;
}
function toggleFocus(){focusMode=!focusMode;if(focusMode){$('annotationBar').hidden=true;setTool('read')}reader.dataset.focus=String(focusMode);$('focusMode').setAttribute('aria-pressed',String(focusMode));$('exitFocus').hidden=!focusMode;fitCurrentSpread();scheduleFit()}
let audioCtx=null;
function playTurnSound(){
 if(!prefs.sound)return;
 try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audioCtx??=new AC();if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});const s=audioCtx.createBuffer(1,Math.floor(audioCtx.sampleRate*.16),audioCtx.sampleRate),data=s.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/data.length)*.12;const src=audioCtx.createBufferSource(),f=audioCtx.createBiquadFilter(),g=audioCtx.createGain();src.buffer=s;f.type='bandpass';f.frequency.value=1100;f.Q.value=.5;g.gain.value=.24;src.connect(f).connect(g).connect(audioCtx.destination);src.start()}catch(e){}
}
function initV21(){
 for(const [id,name] of Object.entries({goHome:'home',toc:'toc',notebook:'book',search:'search',annotation:'pen',fullscreen:'expand',focusMode:'focus',soundToggle:'sound',zoomDown:'minus',zoomUp:'plus',fitScreen:'expand','tool-read':'hand','tool-pen':'pen','tool-highlight':'marker','tool-erase':'erase',undoInk:'undo',redoInk:'redo',clearInk:'trash'}))toolIcon(id,name);
 $('fontDown').onclick=()=>stepFont(-1);$('fontUp').onclick=()=>stepFont(1);$('zoomDown').onclick=()=>stepZoom(-1);$('zoomUp').onclick=()=>stepZoom(1);
 $('fitScreen').onclick=()=>{prefs.font=100;setZoom(100)};
 $('notebook').onclick=showNotebook;$('search').onclick=showSearch;
 $('annotation').onclick=()=>{const bar=$('annotationBar');bar.hidden=!bar.hidden;setTool(bar.hidden?'read':'pen');fitCurrentSpread();scheduleFit()};
 for(const t of ['read','pen','highlight','erase'])$('tool-'+t).onclick=()=>setTool(t);
 $('undoInk').onclick=undoInk;$('redoInk').onclick=redoInk;$('clearInk').onclick=clearInk;
 const colors=['#751230','#2D242A','#2674D9','#F5C542','#419B70','#9D5BC0'];
 $('inkColors').innerHTML=colors.map(c=>'<button class="ink-swatch" type="button" title="'+c+'" aria-label="Màu '+c+'" aria-pressed="'+(c===inkColor)+'" data-color="'+c+'" style="background:'+c+'"></button>').join('');
 function selectColor(c){inkColor=c;$('inkColor').value=c;$('inkColors').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.color.toLowerCase()===c.toLowerCase())))}
 $('inkColors').querySelectorAll('button').forEach(b=>b.onclick=()=>selectColor(b.dataset.color));$('inkColor').oninput=e=>selectColor(e.target.value);$('inkWidth').onchange=e=>inkWidth=Number(e.target.value);
 $('focusMode').onclick=toggleFocus;$('exitFocus').onclick=toggleFocus;
 $('soundToggle').setAttribute('aria-pressed',String(prefs.sound));$('soundToggle').onclick=()=>{prefs.sound=!prefs.sound;persist();$('soundToggle').setAttribute('aria-pressed',String(prefs.sound));if(prefs.sound)playTurnSound()};
 $('storageWarning').hidden=storageOK;
 let gesture=null;
 const distance=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
 stage.addEventListener('touchstart',e=>{
  if(currentTool!=='read'||!modal.hidden||e.target.closest('button,a,textarea,input,select')){gesture=null;return}
  if(e.touches.length===2){gesture={kind:'pinch',distance:distance(e.touches),zoom:prefs.zoom,cancel:true};}
  else if(e.touches.length===1){gesture={kind:'swipe',x:e.touches[0].clientX,y:e.touches[0].clientY}}
 },{passive:true});
 stage.addEventListener('touchmove',e=>{
  if(!gesture||gesture.kind!=='pinch'||e.touches.length!==2)return;
  if(e.cancelable)e.preventDefault();const t=e.touches;
  const newZoom=Math.max(100,Math.min(250,Math.round(gesture.zoom*distance(t)/Math.max(1,gesture.distance)/5)*5));
  if(newZoom!==prefs.zoom)setZoom(newZoom,{x:(t[0].clientX+t[1].clientX)/2,y:(t[0].clientY+t[1].clientY)/2});
 },{passive:false});
 stage.addEventListener('touchend',e=>{
  if(!gesture)return;const g=gesture;if(e.touches.length===0)gesture=null;
  if(g.kind!=='swipe'||prefs.zoom>100||prefs.font>100||currentTool!=='read'||!modal.hidden||e.changedTouches.length!==1)return;
  const dx=e.changedTouches[0].clientX-g.x,dy=e.changedTouches[0].clientY-g.y;
  if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.8)navigate(dx<0?1:-1);
 },{passive:true});
 stage.addEventListener('touchcancel',()=>{gesture=null},{passive:true});
}

/* V2.2 | Pointer-following desktop tooltips. Original paragraph text only. */
let desktopTooltip=null, desktopTooltipAnchor=null, desktopTooltipFrame=0;
let desktopTooltipSize={width:0,height:0}, desktopTooltipPoint={x:0,y:0};
const desktopHoverMedia=window.matchMedia('(hover: hover) and (pointer: fine)');
function tooltipDesktopPolicy(hoverFine,ua='',platform='',touchPoints=0){
 // iPadOS may report a desktop Mac user agent even when a trackpad is attached.
 return !!hoverFine&&!/iPhone|iPad|iPod|Android|Mobile|Tablet|Silk|Kindle/i.test(ua)&&
 !(platform==='MacIntel'&&touchPoints>1);
}
function desktopTooltipCapable(){
 const nav=window.navigator||{};
 return tooltipDesktopPolicy(desktopHoverMedia.matches,nav.userAgent||'',nav.platform||'',nav.maxTouchPoints||0);
}
function tooltipCoordinates(x,y,width,height,viewportWidth,viewportHeight){
 const gap=16,pad=10;
 const maxX=Math.max(pad,viewportWidth-width-pad),maxY=Math.max(pad,viewportHeight-height-pad);
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 const left=x+gap+width<=viewportWidth-pad?x+gap:x-gap-width>=pad?x-gap-width:clamp(x+gap,pad,maxX);
 const top=y+gap+height<=viewportHeight-pad?y+gap:y-gap-height>=pad?y-gap-height:clamp(y+gap,pad,maxY);
 return {left:clamp(left,pad,maxX),top:clamp(top,pad,maxY)};
}
function tooltipOriginalText(paragraphs,indices){
 if(!Array.isArray(paragraphs))return '';
 return [...new Set(indices)].filter(n=>Number.isInteger(n)&&n>=0&&n<paragraphs.length).map(n=>paragraphs[n]).join('\n\n');
}
function tooltipAnchorFor(target){
 const anchor=target&&typeof target.closest==='function'?target.closest('[data-module-panel],.glossary-trigger,.inline-highlight,.hotspot,.mv-card[data-paras],.mv-step[data-paras],.ig-heading[data-module-panel],.ig-branch-content[data-module-panel],.ig-benefit-copy[data-module-panel],.ig-big-number'):null;
 if(!anchor)return null;
 const paper=anchor.closest('.paper');
 // Ignore folded/animating clones and all other controls.
 return paper&&paper.parentElement===book?anchor:null;
}
function tooltipSourceFor(anchor){
 if(!anchor||!isContent())return '';
 if(anchor.dataset.glossary&&glossary[anchor.dataset.glossary])return glossary[anchor.dataset.glossary].body;
 if(anchor.classList.contains('inline-highlight')||anchor.classList.contains('ig-big-number')){
  const paragraph=anchor.closest('[data-content]');
  if(!paragraph)return '';
  return tooltipOriginalText(pages[current].paragraphs,[Number(paragraph.dataset.content)]);
 }
 if(anchor.dataset.modulePanel&&moduleIndex(current)>=0){const i=moduleIndex(current),p=mdPanel(i,anchor.dataset.modulePanel);if(p)return tooltipOriginalText(mdParagraphs(i),p.ids);}
 const raw=anchor.dataset.paras;
 if(!raw)return '';
 return tooltipOriginalText(anchor.dataset.modulePanel&&moduleIndex(current)>=0?mdParagraphs(moduleIndex(current)):pages[current].paragraphs,raw.split(',').map(Number));
}
function tooltipCanShow(event){
 return desktopTooltipCapable()&&event.pointerType==='mouse'&&
 !reader.hidden&&!book.hidden&&modal.hidden&&currentTool==='read'&&
 !drawing&&!curl&&isContent()&&!(event.buttons>0);
}
function positionDesktopTooltip(){
 if(!desktopTooltipAnchor||!desktopTooltip)return;
 const p=tooltipCoordinates(desktopTooltipPoint.x,desktopTooltipPoint.y,
  desktopTooltipSize.width,desktopTooltipSize.height,window.innerWidth,window.innerHeight);
 desktopTooltip.style.transform='translate3d('+Math.round(p.left)+'px,'+Math.round(p.top)+'px,0)';
}
function hideDesktopTooltip(){
 if(desktopTooltipFrame){cancelAnimationFrame(desktopTooltipFrame);desktopTooltipFrame=0}
 desktopTooltipAnchor=null;
 if(desktopTooltip){desktopTooltip.classList.remove('is-visible');desktopTooltip.setAttribute('aria-hidden','true')}
}
function onDesktopTooltipMove(event){
 if(!tooltipCanShow(event)){hideDesktopTooltip();return}
 const anchor=tooltipAnchorFor(event.target);
 if(!anchor){hideDesktopTooltip();return}
 desktopTooltipPoint={x:event.clientX,y:event.clientY};
 if(anchor!==desktopTooltipAnchor){
  const content=tooltipSourceFor(anchor);
  if(!content){hideDesktopTooltip();return}
  desktopTooltipAnchor=anchor;
  desktopTooltip.textContent=content;
  const r=desktopTooltip.getBoundingClientRect();
  desktopTooltipSize={width:r.width,height:r.height};
  positionDesktopTooltip();
  desktopTooltip.classList.add('is-visible');
  // The same original text is already available in the page and in hotspot dialogs.
  desktopTooltip.setAttribute('aria-hidden','true');
 }else if(!desktopTooltipFrame){
  desktopTooltipFrame=requestAnimationFrame(()=>{desktopTooltipFrame=0;positionDesktopTooltip()});
 }
}
function syncDesktopTooltipPolicy(){
 reader.dataset.desktopTooltip=String(desktopTooltipCapable());
 hideDesktopTooltip();
}
function initDesktopTooltip(){
 desktopTooltip=document.createElement('div');
 desktopTooltip.id='desktopTooltip';
 desktopTooltip.className='desktop-tooltip';
 desktopTooltip.setAttribute('role','tooltip');
 desktopTooltip.setAttribute('aria-hidden','true');
 document.body.append(desktopTooltip);
 syncDesktopTooltipPolicy();
 book.addEventListener('pointerover',onDesktopTooltipMove);
 book.addEventListener('pointermove',onDesktopTooltipMove,{passive:true});
 book.addEventListener('pointerout',e=>{
  if(tooltipAnchorFor(e.relatedTarget)!==desktopTooltipAnchor)hideDesktopTooltip();
 });
 book.addEventListener('pointerleave',hideDesktopTooltip);
 book.addEventListener('pointerdown',hideDesktopTooltip,{capture:true});
 book.addEventListener('pointercancel',hideDesktopTooltip);
 stage.addEventListener('scroll',hideDesktopTooltip,{passive:true});
 window.addEventListener('resize',syncDesktopTooltipPolicy,{passive:true});
 window.addEventListener('blur',hideDesktopTooltip);
 document.addEventListener('visibilitychange',hideDesktopTooltip);
 document.addEventListener('fullscreenchange',hideDesktopTooltip);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hideDesktopTooltip()});
 if(typeof desktopHoverMedia.addEventListener==='function')desktopHoverMedia.addEventListener('change',syncDesktopTooltipPolicy);
 else if(typeof desktopHoverMedia.addListener==='function')desktopHoverMedia.addListener(syncDesktopTooltipPolicy);
}

initV21(); initDesktopTooltip(); updateHome();


 document.addEventListener('pointerover',function(e){var b=e.target.closest('.pyr60-label');if(b){var g=b.closest('.pyr60').querySelector('.pyr60-shape[data-tier="'+b.dataset.tier+'"]');if(g)g.classList.add('active60');}});document.addEventListener('pointerout',function(e){var b=e.target.closest('.pyr60-label');if(b&&!b.contains(e.relatedTarget)){var g=b.closest('.pyr60').querySelector('.pyr60-shape[data-tier="'+b.dataset.tier+'"]');if(g)g.classList.remove('active60');}});
