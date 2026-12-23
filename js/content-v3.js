/* V3.0: approved glossary payload and expanded visual content. */
const glossary=JSON.parse(document.getElementById('glossary-data').textContent);
const links17=[
 ['Vietnam’s high-net-worth population reaches 19,400, posting fastest global growth','https://news.tuoitre.vn/vietnams-high-net-worth-population-reaches-19400-posting-fastest-global-growth-10380911.htm'],
 ['Wealth management in Vietnam – bản PDF tiếng Việt','https://www.mckinsey.com/vn/~/media/mckinsey/locations/asia/vietnam/our%20insights/wealth%20management%20in%20vietnam%20a%20600%20billion%20wealth%20market%20by%202027/wealth-management-in-vietnam-vietnamese-version-f.pdf'],
 ['Viet Nam’s ultra-high-net-worth individuals increase by 2.4%','https://en.baochinhphu.vn/viet-nams-ultra-high-net-worth-individuals-increase-by-24-111240309091211639.htm'],
 ['Wealth management in Vietnam: A $600-billion wealth market by 2027','https://www.mckinsey.com/vn/our-insights/wealth-management-in-vietnam-a-600-billion-wealth-market-by-2027'],
 ['Knight Frank – The Wealth Report 2025','https://www.knightfrankvietnam.com.vn/media/cwtgerqh/twr-vietnam-findings-2025-en.pdf#:~:text=Knight%20Frank%20launched%20the%2019th%20edition%20of%20The,of%20perspectives%20on%20wealth%20creation%2C%20movement%2C%20and%20management.']
];
const links19=[
 ['AIA – Thought Leadership','https://www.aia.com.sg/content/dam/sg-wise/en/docs/aia-survey-research/thought-leadership.pdf'],
 ['UOB – ACSS 2025 Regional Report','https://www.uob.com.sg/assets/web-resources/asean-insights/pdf/acss-2025-regional-report.pdf']
];
function references(links){return '<div class="reference-links">'+links.map(([label,href])=>'<a href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' <span aria-hidden="true">↗</span></a>').join('')+'</div>'}
function glossaryButton(id,label,cls=''){return '<button type="button" class="glossary-trigger '+cls+'" data-glossary="'+id+'" aria-label="Tìm hiểu thuật ngữ: '+esc(glossary[id].term)+'">'+esc(label||glossary[id].term)+' <span class="info-mark" aria-hidden="true">ⓘ</span></button>'}
function termChips(ids){return '<div class="term-chips">'+ids.map(id=>glossaryButton(id)).join('')+'</div>'}
function metric(id,value,label,cls=''){return '<button type="button" class="v3-metric glossary-trigger '+cls+'" data-glossary="'+id+'" aria-label="Giải mã con số '+esc(value)+'"><span class="metric-number">'+esc(value)+'</span><span class="metric-caption">'+esc(label)+'</span><span class="info-mark" aria-hidden="true">ⓘ</span></button>'}
function glossText(text, pairs){
 let ranges=[];
 for(const [needle,id] of pairs){let i=0;while((i=text.toLocaleLowerCase('vi').indexOf(needle.toLocaleLowerCase('vi'),i))!==-1){ranges.push([i,i+needle.length,id]);i+=needle.length}}
 ranges.sort((a,b)=>a[0]-b[0]||b[1]-a[1]);let pos=0,out='';
 for(const [a,b,id] of ranges){if(a<pos)continue;out+=esc(text.slice(pos,a))+glossaryButton(id,text.slice(a,b),'inline-glossary');pos=b}
 return out+esc(text.slice(pos))
}
const seq=(prefix,n)=>Array.from({length:n},(_,i)=>prefix+i);
function dataP(p,i,cls='slide-copy'){return '<p class="'+cls+'" data-content="'+i+'">'+esc(p.paragraphs[i])+'</p>'}
function illustrationP(p,i,pairs){return '<p class="slide-copy" data-content="'+i+'">'+glossText(p.paragraphs[i],pairs)+'</p>'}
function visualsV3(i,p){
 const v=p.paragraphs;
 const t=(ids)=>textIntro(p,ids,p.originalChapter??i);
 switch(i){
 case 0:
 return [
 t([0,1])+'<div class="v3-metrics two">'+metric('17-1-0','5,459','Số lượng cá nhân Việt Nam có tài sản trên 10 triệu USD. Xếp top 6 Đông Nam Á','red')+metric('17-1-1','19.4K','Số triệu phú USD tại Việt Nam. Thuộc nhóm tăng nhanh nhất toàn cầu')+'</div>'+metric('17-1-2','~30%','Dự báo tăng trưởng tầng lớp Thượng lưu (>30 triệu USD) giai đoạn 2023–2028','grey')+termChips(seq('17-0-',5)),
 t([2,3])+'<p class="slide-quote">Không chỉ số lượng người giàu tăng, mà quy mô tài sản bình quân cũng đang phình nhanh, tạo ra nhu cầu quản lý tài sản và chuyển giao giá trị!</p><div class="v3-metrics two">'+metric('17-1-3','~15%','Tốc độ tăng trưởng tài chính cá nhân (PFA) tại Việt Nam, gấp đôi ~7% của khu vực','grey')+metric('17-1-4','600 tỷ USD','Quy mô tài sản tài chính cá nhân tại Việt Nam đến năm 2027','dark')+'</div>'+references(links17)];
 case 1: return [
 t([0,1,2,3]),
 t([4,5])+'<div class="pyramid-v3" aria-label="Kim tự tháp gia sản">'+[['CHUYỂN GIAO DI SẢN',3,'top'],['BẢO TOÀN TÀI SẢN',2,'upper'],['TÍCH LŨY TÀI SẢN',2,'lower'],['NỀN TẢNG TÀI CHÍNH',2,'base']].map(([label,k,c])=>'<button type="button" class="pyr-tier hotspot '+c+'" data-paras="'+k+'"><span>'+label+'</span></button>').join('')+'</div>'];
 case 2: return [
 t([0,1])+'<div class="v3-metrics three-col">'+metric('19-1-0','72%','Khách Hàng Thượng Lưu tin rằng bảo hiểm đóng vai trò quan trọng trong việc hình thành và bảo toàn tài sản.','red')+metric('19-1-1','75%','Khách Hàng Thượng Lưu sử dụng bảo hiểm nhân thọ cho mục tiêu kế thừa và hoạch định di sản.')+metric('19-1-2','92%','Chuyên gia quản lý tài sản Khách Hàng Thượng Lưu coi Kế hoạch Hưu trí là một phần quan trọng trong tổng thể quản lý tài sản','grey')+'</div>'+termChips(['19-0-0','19-0-1','19-0-2','19-0-6']),
 t([2,3,4])+'<h2 class="subheading">Thực trạng các lựa chọn hoạch định di sản</h2><div class="v3-metrics two">'+metric('19-1-3','37%','Chỉ định người thụ hưởng trong hợp đồng bảo hiểm nhân thọ')+metric('19-1-4','36%','Ủy quyền tài sản và quyền đại diện pháp lý','grey')+metric('19-1-5','33%','Đã lập di chúc')+metric('19-1-6','32%','Chưa thực hiện bất kỳ bước lập kế hoạch di sản chính thức nào','dark')+'</div>'+termChips(['19-0-3','19-0-4','19-0-5'])+references(links19)];
 case 3: return [
 t([0,1,2])+'<figure class="persona-overview" role="img" aria-label="Hình minh họa hai chân dung khách hàng thượng lưu"></figure>',
 t([3,4])+'<h2 class="subheading">Thách thức</h2><div class="challenge-card">'+glossaryButton('20-0-0',v[5],'challenge-heading')+illustrationP(p,6,[['di chúc không hợp lệ','20-0-1']])+'</div><div class="challenge-card"><h3 class="miniheading">'+esc(v[7])+'</h3>'+illustrationP(p,8,[['thuế thu nhập cá nhân','20-0-2']])+glossaryButton('20-0-3')+'</div><div class="challenge-card"><h3 class="miniheading">'+esc(v[9])+'</h3>'+illustrationP(p,10,[['Biến động định giá','20-0-4'],['áp lực thanh khoản','20-0-5']])+'</div>'];
 case 4: {
 const profile=(head,face,quote,list,pairs)=>'<div class="profile-brief"><div class="persona-img '+face+'" role="img" aria-label="'+esc(glossary[head].term)+'"></div><div>'+glossaryButton(head,null,'profile-heading')+'<blockquote>'+glossText(v[quote],pairs)+'</blockquote></div></div><ul class="profile-list">'+list.map(j=>'<li data-content="'+j+'">'+glossText(v[j],pairs)+'</li>').join('')+'</ul>';
 const specialist=[['tăng trưởng bền vững','20-1-1'],['cấu trúc tài sản hiệu quả','20-1-2'],['giải pháp cá nhân hóa','20-1-3'],['dịch vụ cao cấp','20-1-4']];
 const leader=[['Quản lý rủi ro đa tầng','20-1-0'],['chuyển giao tài sản xuyên thế hệ','20-2-2'],['bảo mật cao','20-1-5'],['chủ động kiểm soát','20-2-3']];
 return [t([16,17])+profile('20-2-0','leftface',6,[7,8,9,10],specialist),t([18,19])+profile('20-2-1','rightface',11,[12,13,14,15],leader)];
 }
 case 5: return [
 t([0,1,2]),
 t([3,4,5,6,7])+'<div class="compass-v3">'+[['Đúng người',4],['Đúng thời điểm',5],['Đúng giá trị',6]].map(([label,k])=>'<button type="button" class="compass-point hotspot" data-paras="'+k+'"><b>'+label+'</b><span aria-hidden="true">↗</span></button>').join('')+'</div><div class="product-band">PRU Bảo Vệ Tối Đa 2.0</div>'];
 case 6: {
 const left=dataP(p,0)+ '<blockquote class="case-quote">'+esc(v[1])+'</blockquote>'+dataP(p,2)+'<h2 class="subheading">KHI KHÔNG CÓ BẢO HIỂM NHÂN THỌ</h2>'+dataP(p,3)+'<div class="diagram"><div class="diagram-total">4 Tỷ VND</div><div class="diagram-split"></div><div class="diagram-children"><div>'+esc(v[4])+'</div><div>'+esc(v[5])+'</div></div></div><a class="pdf-link" data-pdf="true" href="assets/BMH-Anh-Minh.pdf" target="_blank" rel="noopener"><span class="pdf-symbol" aria-hidden="true">PDF</span><span><b>Xem bảng minh họa Anh Minh</b><small>34 trang · PDF</small></span><span aria-hidden="true">↗</span></a>';
 const right='<h2 class="subheading">KHI MUA BẢO HIỂM NHÂN THỌ</h2>'+[6,7,8].map(j=>dataP(p,j,'slide-copy case-details')).join('')+'<div class="diagram insurance"><div class="diagram-total">'+esc(v[9])+'</div><div class="diagram-split"></div><div class="diagram-children">'+[10,11].map(j=>'<div><b>'+esc(v[j])+'</b><small>'+esc(v[12])+'</small><strong>'+esc(v[13])+'</strong></div>').join('')+'</div></div><div class="case-conditions">'+[14,15,16,17,18].map(j=>dataP(p,j,'slide-copy')).join('')+'</div>';
 return [left,right];
 }
 case 7: return ['<div class="journal-left"><h2 class="subheading">Ghi chú và dấu trang đã lưu</h2><div class="journal-list"></div><button class="secondary journal-notebook">Mở sổ tay của tôi</button></div>','<div class="journal-right"><h2 class="subheading">NHẬT KÝ HỌC TẬP CỦA TÔI</h2><label class="journal-label" for="journal-input">Ghi lại điều anh/chị muốn áp dụng khi tư vấn...</label><textarea id="journal-input" class="journal-input" rows="10" placeholder="Ghi lại điều anh/chị muốn áp dụng khi tư vấn..."></textarea><div class="journal-actions"><button type="button" class="primary journal-save">Lưu ghi chú</button><button type="button" class="secondary journal-export">Xuất ghi chú (.txt)</button></div><p class="journal-status" aria-live="polite"></p></div>'];
 default:return ['',''];
 }
}
