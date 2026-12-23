'use strict';
const moduleData=JSON.parse(document.getElementById('module-data').textContent);
try{window.speechSynthesis?.getVoices()}catch(e){}
let moduleTab='a', moduleAudioState=null, moduleMuted=false, moduleAudioEpoch=0, moduleZoom=1;
const mdPanel=(i,key)=>moduleData.screens[i].panels.find(x=>x.key===key);
const mdText=(i,ids)=>ids.map(j=>pages[6+i].paragraphs[j]);
const mdAll=i=>mdPanel(i,'full').ids;
const mdBtn=(i,key,label,cls='')=>{const p=mdPanel(i,key);return '<button type="button" class="mv-card '+cls+'" data-module-panel="'+key+'" data-paras="'+p.ids.join(',')+'">'+esc(label||p.title)+'<span aria-hidden="true">↗</span></button>'};
const mdNav=(i,face)=>'<nav class="mv-nav" aria-label="Màn tương tác">'+moduleData.screens.map((s,j)=>'<button type="button" data-module-go="'+j+'" aria-label="'+esc(s.title)+'" '+(j===i?'aria-current="step"':'')+'>'+String(j+1).padStart(2,'0')+'</button>').join('')+'</nav><div class="mv-kicker">MÀN '+String(i+1).padStart(2,'0')+' / 05 <span>· '+(face===0?'1':'2')+'/2</span></div>';
const mdVoice=(key='full')=>'<div class="mv-voice"><div class="mv-voice-buttons"><button data-module-play="lead" type="button">▶ Nghe lời dẫn</button><button type="button" data-module-play="'+key+'">▶ Nghe toàn bộ</button><button type="button" data-module-pause aria-label="Tạm dừng hoặc tiếp tục">Ⅱ</button><button type="button" data-module-replay aria-label="Nghe lại">↻</button><button type="button" data-module-mute aria-label="Tắt âm thanh" aria-pressed="'+moduleMuted+'">'+(moduleMuted?'Bật':'Tắt tiếng')+'</button></div><div class="mv-caption" data-voice-caption aria-live="polite"></div></div>';
const mdDisclaimer=()=>'<p class="mv-disclaimer">'+esc(pages[7].paragraphs[3])+'</p>';
const mdGo=(n,label,transition=false)=>'<button type="button" class="mv-next" data-module-go="'+n+'"'+(transition?' data-module-transition="true" data-module-go-label="'+esc(label)+'"':'')+'>'+esc(label)+' <span aria-hidden="true">→</span></button>';
const mdFace=(n)=>'<button type="button" class="mv-subtle mv-face-link" data-module-face="'+n+'">'+(n?'Trang tiếp theo →':'← Trang trước')+'</button>';
const mdFull=i=>mdBtn(i,'full',i===4?'Xem nguyên văn':'Đọc đầy đủ','mv-full');
const mdWrap=(i,side,html)=>'<section class="mv-content">'+mdNav(i,side)+html+'<div class="mv-spacer"></div>'+mdFace(1-side)+'</section>';
function moduleVisuals(index,p){
 const i=index-6;
 let l='',r='';
 if(i===0){
  l='<div class="mv-family" role="img" aria-label="Anh Minh và hai con"></div><blockquote class="mv-quote">'+esc(p.paragraphs[1])+'</blockquote>'+mdBtn(i,'anh-minh')+mdBtn(i,'gay-dung')+mdBtn(i,'lo-lang')+mdFull(i);
  r='<div class="mv-editorial"><p>'+esc(p.paragraphs[0])+'</p><p>'+esc(p.paragraphs[2])+'</p></div>'+mdVoice()+mdGo(1,'Điều gì sẽ xảy ra với di sản?',true);
 }else if(i===1){
  l='<div class="mv-tree"><div class="mv-tree-top">NGƯỜI ĐÃ MẤT</div>'+mdBtn(i,'di-san')+'<div class="mv-tree-branches">'+mdBtn(i,'di-chuc')+mdBtn(i,'phap-luat')+'</div><div class="mv-layer">'+mdBtn(i,'hang-1','Hàng thừa kế thứ nhất')+'<div class="mv-family-grid">'+['VỢ, CHỒNG','CHA ĐẺ','MẸ ĐẺ','CHA NUÔI','MẸ NUÔI','CON ĐẺ','CON NUÔI'].map(n=>mdBtn(i,'hang-1',n,'mv-chip')).join('')+'</div></div>'+mdBtn(i,'hang-23','Hàng thừa kế thứ hai và thứ ba')+'</div><p class="mv-small">Cùng hàng: hưởng phần bằng nhau<br>Hàng sau: chỉ hưởng nếu không còn hàng trước</p>'+mdDisclaimer();
  r='<div class="mv-law-photo" role="img" aria-label="Cha và con"></div><h2>THỦ TỤC PHÁP LÝ</h2>'+[5,6,7,8].map((k,j)=>'<button class="mv-step" type="button" data-module-panel="thu-tuc" data-paras="'+(18+k)+'"><b>0'+(j+1)+'</b><span>'+esc(p.paragraphs[18+k])+'</span></button>').join('')+'<p class="mv-small">'+esc(p.paragraphs.at(-1))+'</p>'+mdFull(i)+mdVoice()+mdGo(2,'Thừa kế thông qua hợp đồng BHNT',true);
 }else if(i===2){
  l='<div class="mv-flow"><div class="mv-flow-head">Thừa kế theo pháp luật</div><div class="mv-flow-head">Quyền lợi theo hợp đồng BHNT</div><button type="button" class="mv-card" data-module-go="1">Thứ tự hàng thừa kế ↗</button><div>'+mdBtn(i,'dung-nguoi')+mdBtn(i,'dung-thoi-diem')+mdBtn(i,'dung-gia-tri')+'</div></div><div class="mv-editorial">'+p.paragraphs.slice(20,24).map((x,j)=>mdBtn(i,['dung-nguoi','dung-nguoi','dung-gia-tri','dieu-kien'][j],x)).join('')+'</div>'+mdDisclaimer();
  r='<h2>ĐÚNG NGƯỜI – ĐÚNG THỜI ĐIỂM</h2>'+mdBtn(i,'dung-nguoi',p.paragraphs[4])+mdBtn(i,'dung-nguoi',p.paragraphs[6])+mdBtn(i,'dung-gia-tri',p.paragraphs[9])+mdBtn(i,'dieu-kien','Điều kiện và lưu ý pháp lý')+mdDisclaimer()+mdFull(i)+mdVoice()+mdGo(3,'Quay lại câu chuyện anh Minh',true);
 }else if(i===3){
  l='<div class="mv-tabs" role="group" aria-label="Chặng phân tích">'+[['a','Không BHNT'],['b','Kế hoạch'],['c','Điều kiện'],['d','Giá trị']].map(([key,t])=>'<button data-module-tab="'+key+'" type="button" aria-pressed="'+(key===moduleTab)+'">'+key.toUpperCase()+' · '+t+'</button>').join('')+'</div><div data-module-tab-content>'+mdTabContent(i,moduleTab)+'</div>'+mdVoice(moduleTab);
  r='<h2>Xem bản minh họa PruQuote</h2><div class="mv-gallery">'+moduleData.pruquote.map(x=>'<button type="button" data-module-image="'+x.page+'"><img src="'+esc(x.src)+'" alt="'+esc(x.title)+'"><span>Trang '+x.page+' · '+esc(x.title)+'</span></button>').join('')+'</div>'+mdBtn(i,'c','Xem điều kiện')+mdFull(i)+mdGo(4,'Di sản là lời cam kết');
 }else{
  l='<div class="mv-ending"><div class="mv-law-photo" role="img" aria-label="Cha và con"></div><h2>PRUBảo Vệ Tối Đa 2.0 –<br>TỐI ĐA GIÁ TRỊ</h2>'+mdBtn(i,'hom-nay')+mdBtn(i,'ngay-mai')+mdBtn(i,'the-he')+'</div>';
  r='<blockquote class="mv-quote">'+esc(p.paragraphs[1])+'</blockquote><div class="mv-editorial">'+esc(moduleData.screens[4].lead.replace(/^“|”$/g,''))+'</div>'+mdFull(i)+mdVoice()+mdGo(0,'Trở về câu chuyện anh Minh')+mdGo(3,'Xem lại minh họa');
 }
 return [mdWrap(i,0,l),mdWrap(i,1,r)];
}
function mdTabContent(i,key){
 const p=pages[9].paragraphs;
 if(key==='a')return '<h2>KHI KHÔNG CÓ BẢO HIỂM NHÂN THỌ</h2><div class="mv-total">4 tỷ VND</div><div class="mv-two">'+mdBtn(i,'a',p[1])+mdBtn(i,'a',p[2])+'</div><p>'+esc(p[0])+'</p>'+mdBtn(i,'a','Đọc đầy đủ');
 if(key==='b')return '<h2>KHI MUA BẢO HIỂM NHÂN THỌ</h2><div class="mv-metric"><b>14.000.000.000</b><span>STBH · đồng</span></div><div class="mv-two"><div class="mv-metric"><b>390 triệu</b><span>VND/năm · Slide 27</span></div><div class="mv-metric"><b>390.040.000</b><span>đồng/năm · PruQuote</span></div></div><p>'+esc(p[3])+'</p>'+mdBtn(i,'b','Đọc đầy đủ');
 if(key==='c')return '<h2>Điều kiện và thời gian</h2><div class="mv-timeline">'+[['4','năm bắt buộc'],['10','năm dự kiến'],['28','năm minh họa'],['29','năm HĐ']].map(([n,t])=>'<button type="button" data-module-panel="c"><b>'+n+'</b><span>'+t+'</span></button>').join('')+'</div><div class="mv-metric"><b>4,75%/năm</b><span>không đảm bảo</span></div><p>'+esc(p[14])+'</p>'+mdBtn(i,'c','Xem điều kiện');
 return '<h2>Giá trị minh họa</h2><div class="mv-total">14 tỷ VND + GTTKHĐ</div><div class="mv-two">'+mdBtn(i,'d',p[7])+mdBtn(i,'d',p[8])+'</div><p class="mv-small">'+esc(p[5])+'</p><p class="mv-small">Đối chiếu cách phân bổ GTTKHĐ theo Quy tắc và Điều khoản sản phẩm; không cộng trùng.</p>'+mdBtn(i,'d','Đọc đầy đủ');
}
function mdPanelOpen(i,key){
 const p=mdPanel(i,key);if(!p)return;
 moduleStop();openModal('module',p.title);$('modalAll').hidden=true;
 const body=$('drawerBody');body.innerHTML='<div class="mv-panel"><p class="mv-source">'+esc(p.source||moduleData.screens[i].source)+'</p>'+mdVoice(key)+'<div class="mv-panel-text">'+p.ids.map(j=>'<p data-speech-id="'+j+'">'+esc(pages[6+i].paragraphs[j])+'</p>').join('')+'</div></div>';body.scrollTop=0;bindModule(body);
}
function mdImageOpen(page){
 const x=moduleData.pruquote.find(t=>t.page===page);if(!x)return;
 moduleStop();moduleZoom=1;openModal('module','PruQuote · Trang '+page);$('modalAll').hidden=true;
 const body=$('drawerBody');body.innerHTML='<div class="mv-photo-controls"><button type="button" data-img-zoom="-0.25">−</button><output id="mvZoom">100%</output><button type="button" data-img-zoom="0.25">+</button><button type="button" data-img-zoom="reset">Vừa khung</button></div><div class="mv-image-viewport"><img id="mvQuoteImage" src="'+esc(x.src)+'" alt="'+esc(x.title)+'"></div><p class="mv-small">'+esc(x.title)+' · Bản chụp đã che thông tin định danh.</p>';body.scrollTop=0;bindModule(body);
}
function mdChangeTab(key){
 if(!['a','b','c','d'].includes(key))return;moduleStop();moduleTab=key;
 book.querySelectorAll('[data-module-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.moduleTab===key)));
 book.querySelectorAll('[data-module-tab-content]').forEach(b=>{b.innerHTML=mdTabContent(3,key);bindModule(b)});
 book.querySelectorAll('.mv-voice [data-module-play]:not([data-module-play="lead"])').forEach(b=>b.dataset.modulePlay=key);
 scheduleFit();
}
function bindModule(root){
 if(current<6||current>10)return;const i=current-6;
 const on=(selector,fn)=>root.querySelectorAll(selector).forEach(b=>b.onclick=e=>{e.stopPropagation();fn(b)});
 on('[data-module-panel]',b=>mdPanelOpen(i,b.dataset.modulePanel));
 on('[data-module-go]',b=>{const n=+b.dataset.moduleGo;if(b.dataset.moduleTransition==='true')moduleTransition(i,n);else{hideModal(false);render(n+6,true)}});
 on('[data-module-face]',b=>render(current,false,+b.dataset.moduleFace));
 on('[data-module-tab]',b=>mdChangeTab(b.dataset.moduleTab));
 on('[data-module-image]',b=>mdImageOpen(+b.dataset.moduleImage));
 on('[data-img-zoom]',b=>{moduleZoom=b.dataset.imgZoom==='reset'?1:Math.max(1,Math.min(3,moduleZoom+Number(b.dataset.imgZoom)));$('mvQuoteImage').style.width=(moduleZoom*100)+'%';$('mvZoom').textContent=Math.round(moduleZoom*100)+'%'});
 on('[data-module-play]',b=>modulePlay(i,b.dataset.modulePlay));
 on('[data-module-pause]',()=>modulePause());
 on('[data-module-replay]',()=>{if(moduleAudioState)modulePlay(moduleAudioState.i,moduleAudioState.key,moduleAudioState.onFinish)});
 on('[data-module-mute]',()=>{moduleMuted=!moduleMuted;if(moduleMuted)moduleStop('Âm thanh đã tắt');moduleSync()});moduleSync();
}
function moduleTransition(i,n){
 const go=()=>{hideModal(false);render(n+6,true)};
 if(moduleMuted){go();return}
 if(moduleAudioState?.i===i&&moduleAudioState.key==='transition'){go();return}
 modulePlay(i,'transition',go);
}
function moduleSync(){
 document.querySelectorAll('[data-module-mute]').forEach(b=>{b.textContent=moduleMuted?'Bật âm':'Tắt tiếng';b.setAttribute('aria-pressed',String(moduleMuted))});
 document.querySelectorAll('[data-module-pause]').forEach(b=>{b.textContent=moduleAudioState?.paused?'▶':'Ⅱ';b.disabled=!moduleAudioState||moduleAudioState.done});
 document.querySelectorAll('[data-module-replay]').forEach(b=>b.disabled=!moduleAudioState||moduleMuted);
 document.querySelectorAll('[data-module-transition]').forEach(b=>{const st=moduleAudioState,trans=st&&st.i===current-6&&st.key==='transition';b.innerHTML=esc(trans?(st.done?'Tiếp tục':'Bỏ qua chuyển mạch'):b.dataset.moduleGoLabel)+' <span aria-hidden="true">→</span>'});
}
function moduleCaption(text,id){
 let changed=false;document.querySelectorAll('[data-voice-caption]').forEach(el=>{if(el.textContent!==text){changed=changed||(!el.textContent!==!text);el.textContent=text}});
 document.querySelectorAll('[data-speech-id]').forEach(el=>el.classList.toggle('mv-reading',id!==undefined&&el.dataset.speechId===String(id)));
 if(changed&&typeof scheduleFit==='function')scheduleFit();
}
function moduleStop(message=''){
 ++moduleAudioEpoch;const old=moduleAudioState;moduleAudioState=null;
 if(old?.audio){old.audio.pause();old.audio.removeAttribute('src');old.audio.load()}
 try{if(old&&window.speechSynthesis)window.speechSynthesis.cancel()}catch(e){}
 moduleCaption(message);moduleSync();
}
function modulePlay(i,key,onFinish=null){
 const p=mdPanel(i,key),isTransition=key==='transition';if(key!=='lead'&&!p&&!isTransition)return;
 if(isTransition&&!moduleData.screens[i].transition){if(onFinish)onFinish();return}
 moduleStop();if(moduleMuted){moduleCaption('Âm thanh đã tắt. Chọn Bật âm để nghe.');return}
 const track='s'+String(i+1).padStart(2,'0')+'-'+key;
 const pieces=key==='lead'?[{text:moduleData.screens[i].lead}]:isTransition?[{text:moduleData.screens[i].transition}]:p.ids.map(id=>({text:pages[i+6].paragraphs[id],id}));
 const units=pieces.flatMap(x=>x.text.split(/(?<=[.!?])\s+(?=[“"A-ZÀ-Ỹ])/u).map(text=>({text,id:x.id})));
 const state=moduleAudioState={i,key,units,pos:0,paused:false,done:false,onFinish};const epoch=moduleAudioEpoch;
 const finish=()=>{if(epoch!==moduleAudioEpoch)return;state.done=true;moduleCaption('Đã đọc hết.');moduleSync();if(onFinish)onFinish()};
 const recorded=moduleData.audio[track];
 if(recorded?.src){
  const audio=state.audio=new Audio(recorded.src);audio.preload='auto';
  const update=()=>{if(epoch!==moduleAudioEpoch)return;const cue=(recorded.cues||[]).find(c=>audio.currentTime>=c.start&&audio.currentTime<c.end);if(cue)moduleCaption(cue.text,cue.id)};
  const fail=()=>{if(epoch===moduleAudioEpoch){moduleCaption('Không mở được audio. '+(isTransition?'Chọn Tiếp tục để sang màn.':'Chọn Nghe lại để thử lại.'));state.done=true;moduleSync()}};
  audio.ontimeupdate=update;audio.onseeked=update;audio.onended=finish;audio.onerror=fail;
  update();audio.play().catch(fail);moduleSync();return;
 }
 if(isTransition){state.done=true;moduleCaption(pieces[0].text+' — Chọn Tiếp tục để sang màn.');moduleSync();return}
 const synth=window.speechSynthesis;
 if(!synth||typeof SpeechSynthesisUtterance==='undefined'){moduleCaption('Thiết bị không hỗ trợ giọng đọc hệ thống.');state.done=true;moduleSync();return}
 const voice=synth.getVoices().find(v=>v.localService&&/^vi(?:[-_]|$)/i.test(v.lang));
 if(!voice){moduleCaption('Chưa tìm thấy giọng tiếng Việt trên thiết bị. Hãy cài giọng tiếng Việt trong cài đặt hệ thống hoặc đọc nội dung.');state.done=true;moduleSync();return}
 const next=()=>{
  if(epoch!==moduleAudioEpoch)return;if(state.pos>=units.length){finish();return}
  const u=units[state.pos++],utter=new SpeechSynthesisUtterance(u.text);state.utter=utter;utter.voice=voice;utter.lang='vi-VN';utter.rate=.94;moduleCaption(u.text,u.id);
  utter.onend=next;utter.onerror=e=>{if(epoch===moduleAudioEpoch){state.done=true;moduleCaption('Không thể phát giọng đọc hệ thống.');moduleSync()}};synth.speak(utter);
 };
 next();moduleSync();
}
function modulePause(){
 const s=moduleAudioState;if(!s||s.done)return;
 try{if(s.audio){if(s.paused)s.audio.play().catch(()=>{});else s.audio.pause()}else{if(s.paused)window.speechSynthesis.resume();else window.speechSynthesis.pause()}s.paused=!s.paused;moduleSync()}catch(e){}
}
