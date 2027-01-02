(() => {
"use strict";
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num=(n,d=2)=>n==null||n===""?"Chưa có dữ liệu":Number(n).toLocaleString("vi-VN",{maximumFractionDigits:d});
const money=n=>num(n,0)+" đ";
const norm=s=>String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").replace(/Đ/g,"D").toLowerCase();
const icons={
 home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
 map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
 cube:'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/>',
 file:'<path d="M6 2h8l4 4v16H6zM14 2v5h4M9 12h6M9 16h6"/>',
 shield:'<path d="m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6z"/><path d="m8 12 3 3 5-6"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
 scale:'<path d="M12 3v18M5 21h14M4 7h16M6 7l-4 8h8zM18 7l-4 8h8z"/>',
 home2:'<path d="M3 21h18M5 21V4h10v17M15 9h4v12M8 8h4M8 12h4M8 16h4"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 coin:'<circle cx="12" cy="12" r="9"/><path d="M15 8h-4a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4H9m3-10v12"/>',
 layers:'<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>'
};
const ic=n=>'<svg class="i" viewBox="0 0 24 24" aria-hidden="true">'+(icons[n]||icons.file)+'</svg>';
const phone="1900 58 88 57";
const contacts='<div class="contact"><a class="btn secondary" href="tel:1900588857">Gọi '+phone+'</a><a class="btn secondary" href="https://zalo.me/0901627939" target="_blank" rel="noopener">Zalo Gnhà</a></div>';
const items={
 qh:["Quy hoạch và lộ giới","Loại đất quy hoạch, phần ảnh hưởng lộ giới và số quyết định.","map"],
 dg:["Định giá và giá Nhà nước","Định giá tự động từ bảng giá đất và giá thị trường tham khảo.","coin"],
 nc:["Ngăn chặn và tranh chấp","Kiểm tra thông tin pháp lý trước khi đặt cọc.","shield"],
 xd:["Chỉ tiêu xây dựng","Thông tin xây dựng và điều kiện của thửa đất.","home2"],
 th:["Giá tính thuế","Thuế thu nhập cá nhân và lệ phí trước bạ dự kiến.","file"],
 gt:["Giá trị bất động sản","Giá trị BĐS theo bảng giá đất Nhà nước.","layers"]
};
const packs={
 le:{name:"Tra cứu lẻ",price:99000,unit:"/lượt",credits:1,desc:"Mở 1 mục thông tin của 1 thửa đất."},
 m1:{name:"Tra cứu 1 tháng",price:300000,unit:"/tháng",credits:10,desc:"10 lượt tra cứu, mỗi lượt mở 1 mục thông tin."},
 m3:{name:"Tra cứu 3 tháng",price:750000,unit:"/3 tháng",credits:36,desc:"36 lượt tra cứu, phù hợp người xem nhiều thửa."},
 m6:{name:"Tra cứu 6 tháng",price:1200000,unit:"/6 tháng",credits:90,desc:"90 lượt tra cứu."},
 m12:{name:"Tra cứu 12 tháng",price:1500000,unit:"/12 tháng",credits:240,desc:"240 lượt tra cứu, đơn giá thấp nhất."},
 expert:{name:"Chuyên gia 1–1",price:1000000,unit:"/lượt tư vấn",desc:"Trao đổi trực tiếp với chuyên gia về hồ sơ nhà đất."},
 full:{name:"Trọn gói có Luật sư",price:3000000,unit:"/thửa",desc:"6 mục: quy hoạch, định giá, giá khai thuế, giá Nhà nước, xây dựng và hạn chế pháp lý."},
 member:{name:"Hội viên Môi giới",price:1990000,unit:"/năm",desc:"Đăng tin 3D chính chủ. Hội viên giảm 20% khi mua gói lượt tra cứu."}
};
function store(k,d){try{return JSON.parse(sessionStorage.getItem("gnha-moi-"+k))??d}catch{return d}}
let saved=store("saved",{credits:0,member:false,open:{},services:[],consult:[]});
let posts=store("posts",[]);
function persist(){try{sessionStorage.setItem("gnha-moi-saved",JSON.stringify(saved));sessionStorage.setItem("gnha-moi-posts",JSON.stringify(posts))}catch{}}
let samples=[],palette={},active=null,mode="3d",photo=0,token=0,k3=null,lmap=null;
let region="lvs",overlay="",planning=true,opacity=75,searchTab="address",mapReady=false;
let route={name:"home",id:""},bannerIndex=0,bannerTimer=null;
const cache={};
function get(url){if(!cache[url])cache[url]=fetch(url).then(r=>{if(!r.ok)throw new Error("Không tải được dữ liệu");return r.json()}).catch(e=>{delete cache[url];throw e});return cache[url]}
let toastTimer;
function toast(t){const e=$("#toast");e.textContent=t;e.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.classList.remove("show"),3500)}
function go(r){const h="#/"+r;if(location.hash===h)render();else location.hash=h}
function link(r,t,cls="btn secondary"){return '<a class="'+cls+'" href="#/'+r+'">'+t+'</a>'}
function btn(action,t,cls="btn secondary",arg=""){return '<button type="button" class="'+cls+'" data-action="'+action+'" data-arg="'+esc(arg)+'">'+t+'</button>'}
function fold(title,body,open=false){return '<details'+(open?" open":"")+'><summary>'+title+'</summary><div class="detail-body">'+body+'</div></details>'}
const badge='<span class="tag navy">✓ Chuẩn TT16/2025 Bộ Xây dựng</span>';
const guides={
 search:["Tìm thửa đất",["Nhập địa chỉ mới hoặc địa chỉ cũ, tên khu vực.","Hoặc mở màn tra cứu, chọn Hình ảnh, Địa chỉ, Số thửa đất, Tọa độ VN2000.","Chọn đúng thửa trong kết quả để xem 3D miễn phí."]],
 tools:["Bộ công cụ pháp lý",["Chọn công cụ Anh/chị cần dùng.","Tìm và chọn đúng thửa đất.","Xem thông tin miễn phí trước. Bấm một nút mở khóa khi cần thông tin chuyên sâu."]],
 map:["Đọc bản đồ",["Chọn khu vực để di chuyển đến bản đồ tương ứng.","Nền Gnhà luôn ở dưới cùng. Chỉ bật Google hoặc vệ tinh khi cần đối chiếu.","Mở chú giải để đọc màu theo TT16.","Chạm vào thửa hoặc điểm đánh dấu để mở kết quả 3D."]],
 value:["Giá trị Gnhà",["Chọn Sổ đỏ Pro để lập hồ sơ từ sổ đỏ.","Chọn Bộ giá trị để xem quy hoạch phân khu và tài liệu giá đất.","Tin đăng 3D giúp trình bày nhà đất cùng hình ảnh thực tế."]],
 listing:["Tin đăng 3D",["Mở tin để xem 3D của thửa trước tiên.","Xem ảnh thật và thông tin nhà.","Liên hệ qua hotline, Zalo hoặc để lại thông tin cho chính chủ."]],
 post:["Đăng tin 3D",["Chọn thửa đất đã có trên Gnhà.","Nhập tiêu đề, giá bán và mô tả.","Lưu bản xem trước để kiểm tra tin đăng. Bản mẫu không đăng tin lên website thật."]],
 sod:["Sổ đỏ Pro",["Chọn thửa đất cần lập hồ sơ.","Chọn ảnh sổ đỏ trên máy để đối chiếu trực quan.","Kiểm tra vị trí, tọa độ VN2000 và ảnh hiện trạng, sau đó in hoặc lưu hồ sơ."]],
 parcel:["Đọc kết quả tra cứu",["Kéo để xoay mô hình 3D; chuyển sang 2D, Ảnh thật hoặc Vệ tinh.","Đọc tờ/thửa, diện tích, cao độ nền và ngập ước tính.","Mở khóa khi cần quy hoạch, lộ giới và thông tin pháp lý.","Bấm mũi tên để mở hoặc thu gọn từng mục."]],
 legal:["Dịch vụ pháp lý",["Chọn dịch vụ phù hợp với hồ sơ.","Đọc phạm vi hỗ trợ.","Gửi yêu cầu tư vấn minh họa hoặc liên hệ hotline Gnhà."]],
 free:["Bộ giá trị miễn phí",["Chọn loại tài liệu muốn xem.","Mở bản đồ hoặc tài liệu mẫu.","Dùng kho Gnhà để tra cứu thêm tại các tỉnh khác."]]
};
function heading(title,desc="",g="",extra=""){return '<div class="sec-head"><div><h2>'+title+'</h2>'+(desc?'<p>'+desc+'</p>':'')+'</div>'+extra+(g?btn("guide","?","help",g).replace('class="help"','class="help" aria-label="Hướng dẫn: '+esc(title)+'"'):"")+'</div>'}
function modal(title,body){
 const m=$("#modal");
 $("#modal-content").innerHTML='<div class="modalhead"><h2>'+esc(title)+'</h2>'+btn("close","✕","iconbtn").replace("<button ",'<button aria-label="Đóng" ')+'</div>'+body;
 if(!m.open)m.showModal();
}
function closeModal(){if($("#modal").open)$("#modal").close()}
const services=[
 ["Kiểm tra BĐS trọn gói","Luật sư rà soát quy hoạch, lộ giới, hồ sơ sở hữu và các hạn chế của thửa đất trước giao dịch."],
 ["Nhận di sản thừa kế","Rà soát di chúc, giấy tờ nhà đất và các bên đồng thừa kế; hướng dẫn hồ sơ nhận di sản."],
 ["Lập di chúc","Tư vấn điều kiện, nội dung di chúc và thủ tục công chứng."],
 ["Hợp thức hóa nhà đất","Kiểm tra nguồn gốc, thời điểm sử dụng và giấy tờ để xác định hướng xử lý."],
 ["Cấp đổi mới giấy chứng nhận","Đối chiếu thông tin sổ cũ với hiện trạng và chuẩn bị hồ sơ cấp đổi."],
 ["Tố tụng dân sự","Xem xét chứng cứ và tư vấn phương án giải quyết tranh chấp nhà đất."],
 ["Xin phép xây dựng","Kiểm tra hồ sơ, quy hoạch và chỉ tiêu xây dựng trước khi nộp xin phép."],
 ["Hoàn công nhà ở","Đối chiếu công trình thực tế với giấy phép và hướng dẫn hồ sơ hoàn công."],
 ["Kiểm tra chỉ tiêu xây dựng","Rà soát mật độ, tầng cao, khoảng lùi và chỉ giới xây dựng."],
 ["Tách thửa & chuyển mục đích","Đối chiếu diện tích, lối đi, quy hoạch và quy định của địa phương."],
 ["Mua bán an toàn trọn gói","Rà soát đặt cọc, hợp đồng mua bán và thủ tục chuyển quyền."],
 ["Khai thuế & sang tên","Hướng dẫn hồ sơ đăng bộ, kê khai thuế và lệ phí trước bạ."],
 ["Định giá BĐS thị trường","Đối chiếu vị trí, diện tích, đặc điểm thửa đất và dữ liệu giá."],
 ["Tư vấn hồ sơ vay vốn ngân hàng","Rà soát hồ sơ tài sản và chuẩn bị thông tin làm việc với ngân hàng."]
];
const listings=[
 {id:"lvs",title:"Nhà 4 tầng hẻm Trường Sa – tin đăng mẫu",place:"Phường Nhiêu Lộc, TP. Hồ Chí Minh",price:"Tin đăng minh họa",area:"48,99 m²",specs:["4 tầng","Trong hẻm"],img:"img/nha_1046_mattien.jpg",sample:true},
 {id:"domuoi",title:"Bán nhà mặt tiền Đỗ Mười (Quốc lộ 1A)",place:"P. Tân Chánh Hiệp, Quận 12, TP.HCM",price:"11,5 tỷ",area:"192 m²",specs:["9,5 × 25 m","Mặt tiền","3 PN","3 WC"]},
 {id:"nbk",title:"Nhà hẻm 26 Nguyễn Bỉnh Khiêm, Đa Kao",place:"P. Đa Kao, Quận 1, TP.HCM",price:"11 tỷ",area:"32 m²",specs:["7,69 × 4,23 m","Đường vào 6,88 m","1 PN","1 WC"]},
 {id:"cu xa",title:"Bán nhà Cư xá Đô Thành: 3 tầng và sân thượng",place:"Phường 04, Quận 3, TP.HCM",price:"11,8 tỷ",area:"32 m²",specs:["4,15 × 7,64 m","Đường vào 5,09 m","3 PN","3 WC"]},
 {id:"phutho",title:"Nhà nở hậu Phú Thọ Hòa",place:"Phường Phú Thọ Hòa, Quận Tân Phú, TP.HCM",price:"6,75 tỷ",area:"65 m²",specs:["3,2 × 16 m","Hẻm 6 m","2 PN","2 WC"]}
];
listings[3].id="cuxa";
const banners=[
 ["Trước khi đặt cọc, hãy kiểm tra đúng thửa","Mở thửa mẫu để xem 3D, cao độ nền và ảnh thực tế.","parcel/lvs","Xem thửa mẫu"],
 ["Kiểm tra nhà đất trước khi đặt cọc","Đọc hướng dẫn của ThS. LS Phan Quang Thắng.","bai-viet","Đọc bài viết"],
 ["Đăng nhà đất bằng hình ảnh 3D","Kết hợp mô hình thửa đất với ảnh thật để người mua dễ hình dung.","post","Tạo tin đăng"],
 ["Kho tài liệu quy hoạch miễn phí","Bản đồ, quyết định và bảng giá đất Nhà nước 63 tỉnh.","free","Mở kho tài liệu"]
];
function matchSearch(q){
 const n=norm(q).trim();
 const entries=[
 ...samples.map(s=>({title:s.name,desc:s.addr,route:"parcel/"+s.id,text:[s.name,s.addr,s.old,s.to&&s.thua?"to "+s.to+" thua "+s.thua:""].join(" ")})),
 {title:"Xã Hàng Vịnh cũ, Cà Mau",desc:"Mở bản đồ Hàng Vịnh – Năm Căn",route:"map/hv",text:"Hàng Vịnh Năm Căn Cà Mau"},
 ...services.map((s,i)=>({title:s[0],desc:"Dịch vụ pháp lý",route:"service/"+i,text:s.join(" ")})),
 ...allListings().map(l=>({title:l.title,desc:"Tin đăng nhà đất",route:"listing/"+l.id,text:l.title+" "+l.place})),
 {title:"Sổ đỏ Pro",desc:"Hồ sơ định vị từ sổ đỏ",route:"sodo",text:"Sổ đỏ Pro giấy chứng nhận"},
 {title:"Gói tra cứu và Hội viên",desc:"Xem bảng giá",route:"packages",text:"giá gói hội viên mua"},
 {title:"Tư vấn luật sư theo từng thửa",desc:"Dịch vụ pháp lý",route:"lawyer",text:"luật sư tư vấn ngăn chặn tranh chấp"}
 ];
 if(!n)return entries.slice(0,6);
 const words=n.replace(/[–,-]/g," ").split(/\s+/).filter(Boolean);
 return entries.filter(e=>{const t=norm(e.title+" "+e.text).replace(/[–,-]/g," ");return words.every(w=>t.includes(w))});
}
function suggestionHTML(q){
 const m=matchSearch(q);
 return m.length?m.slice(0,8).map(e=>'<a class="row" href="#/'+e.route+'"><span><b>'+esc(e.title)+'</b><br><span class="muted">'+esc(e.desc)+'</span></span></a>').join(""):'<div class="card">Chưa tìm thấy “'+esc(q)+'” trong dữ liệu mẫu. Hãy thử Trường Sa, Khánh Bình hoặc Đà Lạt.</div>';
}
function searchForm(id="home-search"){
 return '<div class="search"><form class="searchbox" id="'+id+'" data-form="search">'+ic("search")+'<input name="q" type="search" autocomplete="off" aria-label="Tìm địa chỉ, tờ thửa hoặc dịch vụ" placeholder="Tìm địa chỉ, tờ/thửa, dịch vụ…"><button class="btn primary" type="submit">Tìm</button></form><div class="suggest" id="'+id+'-suggest" hidden></div></div>';
}
function allListings(){return [...posts,...listings]}
function parcelLinks(action=""){return '<div class="list">'+samples.map(s=>'<a class="row" href="#/parcel/'+s.id+'"><span><b>'+esc(s.name)+'</b><br><span class="muted">'+esc(s.addr)+(s.to?' · Tờ '+esc(s.to)+', thửa '+esc(s.thua):'')+'</span></span></a>').join("")+'</div>'}
function listingCard(l){
 return '<article class="card listing">'+(l.img?'<img class="cover" loading="lazy" src="'+esc(l.img)+'" alt="'+esc(l.title)+'">':'<div class="note">'+ic("home2")+' Tin đăng minh họa từ mẫu trang chủ Gnhà</div>')+
 '<span class="tag '+(l.sample?'free':'navy')+'">'+(l.sample?'3D và ảnh thật':l.local?'Bản nháp trên máy':'Nhà đất chính chủ')+'</span><h3 style="margin-top:10px">'+esc(l.title)+'</h3><p class="muted">'+esc(l.place)+'</p><div class="price">'+esc(l.price)+'</div><p>'+esc(l.area)+' <small class="sample-label">số mẫu</small></p><div class="specs">'+l.specs.map(x=>'<span class="tag navy">'+esc(x)+'</span>').join("")+'</div>'+link("listing/"+l.id,l.sample?"Xem tin đăng 3D →":"Xem chi tiết →","btn secondary full")+'</article>';
}
function regionName(k){return ({lvs:"Trường Sa, TP. Hồ Chí Minh",kb:"Khánh Bình, Cà Mau",hv:"Hàng Vịnh, Cà Mau",ln:"Lộc Ninh, Cà Mau",dl:"Đà Lạt, Lâm Đồng"})[k]||""}
function mapWidget(){
 return '<div class="maptools"><select aria-label="Chọn khu vực bản đồ" data-map="region">'+["lvs","kb","hv","ln","dl"].map(k=>'<option value="'+k+'"'+(k===region?" selected":"")+'>'+regionName(k)+'</option>').join("")+'</select>'+
 '<select aria-label="Lớp bản đồ bổ sung" data-map="overlay"><option value="">Nền Gnhà</option><option value="google"'+(overlay==="google"?" selected":"")+'>Chồng Google</option><option value="satellite"'+(overlay==="satellite"?" selected":"")+'>Chồng vệ tinh</option></select></div>'+
 '<div class="map-shell"><div id="map-loading" class="map-loading">Đang tải bản đồ khu vực…</div><iframe id="gnha-map" class="map-frame" title="Bản đồ quy hoạch Gnhà" allow="geolocation" src="ban-do-gnha/index.html?khu='+region+'"></iframe></div>'+
 '<div class="badge-row">'+badge+'<span class="muted">TT16 bản sáng</span></div>'+
 fold("Lớp bản đồ và chú giải màu",'<label class="check"><input type="checkbox" data-map="planning"'+(planning?" checked":"")+'> Bản đồ quy hoạch tổng quan</label><label>Độ đậm lớp quy hoạch: <span id="opacity-value">'+opacity+'%</span><input type="range" min="70" max="80" step="1" value="'+opacity+'" data-map="opacity"></label><div class="actions" style="margin-bottom:14px">'+btn("zoom","＋ Phóng to","btn secondary","1")+btn("zoom","− Thu nhỏ","btn secondary","-1")+btn("locate","Vị trí của tôi")+'</div>'+legend()+'<p style="margin-top:12px" class="muted">Bản đồ nền Gnhà luôn nằm dưới cùng. Màu sáng là cách hiển thị trên web; mã và nhóm màu giữ theo TT16.</p>');
}
function legend(){
 return '<div class="legend">'+Object.entries(palette.ky_hieu||{}).map(([k,v])=>'<div><span class="swatch" style="background:'+esc(v.sang)+'"></span><span>'+esc(v.ten)+'</span></div>').join("")+'</div>';
}
function sendMap(type,data={}){const f=$("#gnha-map");if(f&&f.contentWindow)f.contentWindow.postMessage({toGnhaMap:true,type,...data},location.origin)}
function bannerHTML(){const b=banners[bannerIndex];return '<div><b>'+b[0]+'</b><a class="link" href="#/'+b[2]+'">'+b[3]+' →</a></div>'+btn("banner","‹","iconbtn","-1").replace("<button ",'<button aria-label="Tin trước" ')+'<span>'+(bannerIndex+1)+' / '+banners.length+'</span>'+btn("banner","›","iconbtn","1").replace("<button ",'<button aria-label="Tin tiếp theo" ')}
function packCard(k){
 const p=packs[k];
 return '<article class="card product"><h3>'+p.name+'</h3><div class="price">'+money(p.price)+' <small>'+p.unit+'</small></div><p>'+p.desc+'</p>'+btn("buy","Chọn gói","btn "+(k==="full"?"primary":"secondary"),k)+'</article>';
}

function home(){
 return '<div class="hero"><div class="wrap hero-grid">'+
 '<div class="hero-search">'+searchForm()+
 '<div class="chips">'+[["Tra quy hoạch","tra cứu quy hoạch"],["Trường Sa","Trường Sa"],["Tách thửa","Tách thửa"],["Sổ đỏ","Sổ đỏ"]].map(x=>btn("keyword",x[0],"chip",x[0])).join("")+btn("all","Tất cả ▾","chip")+'</div></div>'+
 '<div class="hero-copy"><span class="eyebrow">Gnhà · Pháp lý nhà đất</span><h1>Tra cứu pháp lý nhà đất trước khi đặt cọc</h1><p>Kiểm tra quy hoạch, ngăn chặn, tranh chấp và định giá theo từng thửa đất. Xem 3D của chính thửa đất ngay khi mở kết quả.</p>'+
 '<div class="lawyer-line"><div class="avatar">LS</div><div><b>Có Luật sư đồng hành kiểm chứng</b><br>ThS. LS Phan Quang Thắng · Văn phòng Luật sư Lại Thị Lệ Thanh đồng hành cùng Gnhà</div></div></div>'+
 '<img class="hero-art" src="img/hero.jpg" alt="Hình ảnh nhà đất Gnhà"></div></div>'+
 '<div class="wrap">'+
 '<section class="sec">'+heading("Anh/chị muốn làm gì?","Chọn một việc, Gnhà hướng dẫn từng bước.")+
 '<div class="grid2 paths">'+[
 ["search","search","Tra cứu thửa đất","Theo địa chỉ, sổ đỏ, tờ/thửa hoặc tọa độ"],
 ["sodo","file","Đọc Sổ đỏ Pro","Định vị thửa và lập hồ sơ từ sổ đỏ"],
 ["listings","home2","Xem nhà đất 3D","Nhà đất chính chủ, có ảnh thực tế"],
 ["lawyer","scale","Hỏi luật sư","Tư vấn pháp lý cho từng thửa"]
 ].map(x=>'<a class="path" href="#/'+x[0]+'"><div class="pathicon">'+ic(x[1])+'</div><b>'+x[2]+'</b><span class="desc">'+x[3]+'</span></a>').join("")+'</div></section>'+

 '<section class="sec"><div class="banner" id="banner">'+bannerHTML()+'</div>'+
 heading("Bản đồ quy hoạch Gnhà","Chạm vào một thửa để mở thông tin của thửa đó.","map")+mapWidget()+
 '<div class="actions" style="margin-top:12px">'+link("map/"+region,"Mở bản đồ đầy đủ →")+'</div></section>'+

 '<section class="sec" id="tools">'+heading("Bộ công cụ pháp lý","Kiểm tra đầy đủ trước giao dịch, có luật sư đồng hành.","tools")+
 '<div class="featured"><span class="tag">Nên kiểm tra trước khi đặt cọc</span><h3 style="font-size:23px;margin-top:12px">Trọn gói kiểm tra pháp lý có Luật sư</h3><p>Sáu nhóm thông tin của một thửa: quy hoạch, định giá, giá khai thuế, giá Nhà nước, xây dựng và hạn chế pháp lý.</p>'+
 '<div class="toolgrid">'+Object.entries(items).map(([k,v])=>'<a class="tool" href="#/search?tool='+k+'">'+ic(v[2])+'<span>'+v[0]+'</span></a>').join("")+'</div>'+
 '<div class="price">3.000.000 đ <small style="color:white">/thửa</small></div>'+btn("buy","Chọn gói trọn gói","btn orange full","full")+
 '<p style="margin:12px 0 0">Hoặc tra cứu từng thông tin từ 99.000 đ/lượt.</p></div>'+
 '<div class="grid grid3">'+packCard("le")+packCard("m1")+'<article class="card product"><h3>Chuyên gia 1–1</h3><div class="price">1.000.000 đ <small>/lượt tư vấn</small></div><p>Trao đổi trực tiếp về giấy tờ và rủi ro của thửa đất.</p>'+link("lawyer","Xem tư vấn luật sư →")+'</article></div>'+
 '<div class="toolbar">'+link("search","Mở công cụ tra cứu →")+link("packages","Xem tất cả gói →")+'</div></section>'+

 '<section class="sec">'+heading("Giá trị mới của Gnhà","3D thửa đất, cao độ nền và ảnh thực tế được xem miễn phí.","value")+
 '<div class="grid grid4">'+
 product("free","MIỄN PHÍ","3D thửa đất","Mô hình 3D của chính thửa đất, có ranh thửa và công trình xung quanh. Kéo để xoay.","parcel/lvs","Xem thử thửa mẫu")+
 product("free","MIỄN PHÍ","Cao độ nền & ngập","Cao độ nền theo dữ liệu địa hình. Mức ngập là ước tính tham khảo; độ lún đang cập nhật.","search","Xem cao độ nền")+
 product("navy","Hồ sơ tài sản","Sổ đỏ Pro","Định vị thửa từ sổ đỏ, tọa độ VN2000 và ảnh hiện trạng cho ngân hàng, thẩm định và đo vẽ.","sodo","Mở Sổ đỏ Pro")+
 product("free","MIỄN PHÍ","Bộ giá trị Gnhà","Quyết định quy hoạch, bản đồ quy hoạch phân khu (QHPK), bảng giá đất, bản đồ quy hoạch 63 tỉnh và tra cứu hành chính.","free","Xem bộ giá trị miễn phí")+
 '</div></section>'+

 '<section class="sec">'+heading("Tin đăng chính chủ 3D có Luật sư kiểm tra pháp lý","Nhà đất gắn với từng thửa, minh bạch thông tin pháp lý.","listing")+
 '<div class="grid grid3">'+allListings().slice(0,3).map(listingCard).join("")+'</div>'+
 fold("Xem thêm nhà đất chính chủ",'<div class="grid grid3">'+allListings().slice(3).map(listingCard).join("")+'</div>')+
 '<div class="actions">'+link("listings","Xem tất cả tin đăng →")+link("post","＋ Đăng tin 3D","btn primary")+'</div></section>'+

 '<section class="sec">'+heading("Gói Hội viên","Dành cho môi giới và nhà đầu tư.")+
 '<div class="card"><div class="toolbar" style="margin:0"><h3>Hội viên Môi giới</h3><div class="price" style="margin:0">1.990.000 đ <small>/năm</small></div></div><p style="margin-top:10px">Tạo tin đăng 3D và được giảm 20% khi mua gói lượt tra cứu.</p>'+link("packages","Xem trang Hội viên và bảng giá →")+'</div></section>'+

 '<section class="sec">'+heading("Dịch vụ pháp lý & tài chính","Luật sư và chuyên viên Gnhà hỗ trợ hồ sơ nhà đất.","legal")+
 '<div class="grid grid3">'+[
 ["Pháp lý nhà đất",[0,1,2,3,4,5]],
 ["Xây dựng & Hoàn công",[6,7,8,9]],
 ["Mua bán & Tài chính",[10,11,12,13]]
 ].map((g,i)=>fold(g[0],serviceRows(g[1]),i===0)).join("")+'</div></section>'+

 '<section class="sec">'+fold("Đội ngũ Luật sư & Chuyên gia","<div class='grid grid3'>"+[
 ["ThS. LS Phan Quang Thắng","Thạc sĩ, Luật sư – Chủ tịch HĐQT","20 năm kinh nghiệm"],
 ["Lại Thị Lệ Thanh","Luật sư","18 năm kinh nghiệm"],
 ["Hưng Trần","Luật sư thường trực","10 năm kinh nghiệm"],
 ["Hoàng Anh","CTO","12 năm kinh nghiệm"],
 ["Thiên Tân","Trưởng phòng dịch vụ Ngân hàng","8 năm kinh nghiệm"]
 ].map(p=>'<div class="card"><h3>'+p[0]+'</h3><p>'+p[1]+'<br>'+p[2]+'</p></div>').join("")+'</div>')+
 fold("Gnhà trên báo chí & truyền thông","<ul>"+["ThS. LS Phan Quang Thắng giới thiệu Gnhà và công cụ kiểm tra pháp lý nhà đất","Chương trình HTV7 “Đời sống 360”","Chương trình HTVC Thuần Việt “Nhân vật truyền lửa”","Gnhà trên HTV9","Truyền hình Vĩnh Long"].map(x=>"<li>"+x+"</li>").join("")+"</ul>")+'</section>'+

 '<section class="sec"><div class="freebox"><div class="freeword">MIỄN PHÍ</div>'+heading("Bộ giá trị Gnhà","Quyết định quy hoạch, bản đồ quy hoạch phân khu (QHPK), bảng giá đất, bản đồ quy hoạch 63 tỉnh và tra cứu hành chính.","free")+
 '<p>Tìm theo cả tên địa danh cũ và tên mới sau sáp nhập.</p><div class="actions">'+link("free","Vào kho 63 tỉnh →","btn")+'</div></div></section>'+
 '</div>'+footer();
}
function product(type,tag,title,desc,to,label){return '<article class="card product"><div><span class="tag '+type+'">'+tag+'</span></div><h3>'+title+'</h3><p>'+desc+'</p>'+link(to,label+" →")+'</article>'}
function serviceRows(ids){return '<div class="list">'+ids.map(i=>'<a class="row" href="#/service/'+i+'"><span>'+services[i][0]+'</span></a>').join("")+'</div>'}
function footer(){
 return '<footer><div><h3>CÔNG TY CỔ PHẦN GNHÀ</h3><p>Gnhà là thương hiệu và nền tảng do Công ty Cổ phần Gnhà vận hành và cung cấp dịch vụ.</p>'+
 '<details><summary>Thông tin liên hệ và chính sách</summary><div class="detail-body"><p>Mã số thuế: 0316896706<br>Đại diện pháp luật: ThS. LS Phan Quang Thắng<br>Ngày cấp ĐKKD lần đầu: 07/06/2021<br>Địa chỉ: 180 đường Điện Biên Phủ, phường Xuân Hòa, TP.HCM<br>Hotline: '+phone+' · CSKH: 090.162.7939<br>Email: cskh@gnha.vn</p><p>Văn phòng Luật sư Lại Thị Lệ Thanh · Giấy phép 23/07/2019</p></div></details>'+
 '<div class="actions" style="margin-top:12px">'+[
 ["https://gnha.vn/","gnha.vn"],["https://giaiphaptaichinh.net/","giaiphaptaichinh.net"],["https://gtaichinh.vn/","gtaichinh.vn"],
 ["https://gnha.vn/tin-tuc/gnha-la-gi","Gnhà là gì?"],["https://gnha.vn/tin-tuc","Tin tức BĐS"],["https://gnha.vn/huong-dan","Hướng dẫn"]
 ].map(x=>'<a href="'+x[0]+'" target="_blank" rel="noopener">'+x[1]+'</a>').join("")+'</div>'+contacts+'<p style="margin-top:14px"><a href="./index-v1.html">Xem bản mẫu trước (v1)</a></p>'+
 '<p class="demo" style="color:#e5e8ef">Bản mẫu thử nghiệm Gnhà · Các giao dịch mua gói chỉ là mô phỏng.</p></div></footer>';
}
function page(title,body,guide="",cls=""){
 return '<div class="wrap page '+cls+'"><div class="detailbar">'+btn("back","← Quay lại")+'<span class="spacer"></span>'+(guide?btn("guide","?","help",guide).replace("<button ",'<button aria-label="Hướng dẫn" '):"")+btn("exit","✕ Thoát").replace("<button ",'<button aria-label="Thoát về trang chủ" ')+'</div><h1>'+title+'</h1>'+body+'</div>';
}
function searchPage(){
 const tool=route.query.get("tool");
 let body='<p>Tìm theo địa chỉ mới, địa chỉ cũ hoặc thông tin trên sổ đỏ.</p>';
 if(tool&&items[tool])body+='<div class="note"><b>'+items[tool][0]+'</b><br>'+items[tool][1]+'</div>';
 body+='<div class="card"><div class="tabs" role="tablist" aria-label="Cách tìm kiếm">'+[["image","Hình ảnh"],["address","Địa chỉ"],["number","Số thửa đất"],["vn","Tọa độ VN2000"]].map(t=>'<button type="button" role="tab" aria-selected="'+(searchTab===t[0])+'" class="'+(searchTab===t[0]?"active":"")+'" data-action="tab" data-arg="'+t[0]+'">'+t[1]+'</button>').join("")+'</div><div id="search-fields"></div><div id="search-error" class="error" role="alert"></div></div>';
 body+='<section style="margin-top:22px" id="search-results"><h2>Chọn thửa đất mẫu</h2>'+parcelLinks()+'</section>';
 return page("Thông tin quy hoạch",body,"search","narrow");
}
function searchFields(){
 let b='<form data-form="lookup">';
 if(searchTab==="address")b+='<label>Địa chỉ hoặc tên khu vực<input name="q" placeholder="Ví dụ: 1046/17 Trường Sa" value="'+esc(route.query.get("q")||"")+'" required></label>';
 if(searchTab==="number")b+='<label>Tỉnh, thành<select name="province"><option value="79">TP. Hồ Chí Minh</option><option value="96">Cà Mau</option><option value="68">Lâm Đồng</option></select></label><div class="grid2"><label>Số tờ<input name="to" inputmode="numeric" placeholder="11" required></label><label>Số thửa<input name="thua" inputmode="numeric" placeholder="69" required></label></div><p class="muted">Ví dụ: TP. Hồ Chí Minh, tờ 11, thửa 69.</p>';
 if(searchTab==="vn")b+='<div class="grid2"><label>Tọa độ X<input name="x" inputmode="decimal" placeholder="1193254.92" required></label><label>Tọa độ Y<input name="y" inputmode="decimal" placeholder="601081.03" required></label></div>'+btn("samplevn","Điền tọa độ thửa mẫu","link");
 if(searchTab==="image")b+='<label>Chọn ảnh sổ đỏ hoặc ảnh thửa đất<input type="file" name="image" accept="image/*" required></label><p class="muted">Bản mẫu cho phép xem ảnh đã chọn rồi đối chiếu với một thửa mẫu. Ảnh không được tải lên máy chủ.</p><div id="upload-preview"></div>';
 b+='<button class="btn primary full" type="submit">Tìm thửa đất</button></form>';
 $("#search-fields").innerHTML=b;$("#search-error").textContent="";
 if(searchTab==="image")$("#search-fields input[type=file]").addEventListener("change",e=>{
  const f=e.target.files[0];if(!f)return;
  if(!f.type.startsWith("image/"))return;
  $("#upload-preview").innerHTML='<img class="doc" alt="Ảnh vừa chọn" src="'+URL.createObjectURL(f)+'">';
 });
}
function mapPage(){
 return page("Bản đồ quy hoạch",'<p>Lớp nền Gnhà và bản đồ quy hoạch tổng quan. Thông tin riêng của từng thửa chỉ mở sau khi mua.</p>'+mapWidget()+
 '<div class="card sheet" id="map-sheet"><div class="toolbar" style="margin:0"><h3 style="margin:0">Thửa đất trong khu vực</h3>'+btn("sheet","Thu gọn ↑")+'</div><div class="sheet-content">'+parcelLinks()+'</div></div>',"map","map-page");
}
function centroid(r){const p=r.length>1?r.slice(0,-1):r;return [p.reduce((a,x)=>a+x[0],0)/p.length,p.reduce((a,x)=>a+x[1],0)/p.length]}
async function loadParcel(id){
 let s=samples.find(x=>x.id===id);if(s)return s;
 const [xa,fid]=id.split(":");
 if(!["kb","hv"].includes(xa))throw new Error("Không tìm thấy thửa đất");
 const list=await get("data/"+xa+"-thua.json");
 const t=list.find(x=>String(x.id)===String(fid));if(!t)throw new Error("Không tìm thấy thửa đất");
 const base=samples.find(x=>x.id==="kb");
 return {id,name:(xa==="kb"?"Khánh Bình":"Hàng Vịnh")+" – thửa trên bản đồ",addr:xa==="kb"?base.addr:"Xã Hàng Vịnh (cũ), Cà Mau",old:"",to:null,thua:null,ma:"96",ktt:104.5,center:centroid(t.r[0]),area:t.a,rings:t.r,xa,fid:t.id,elev:t.e,flood:t.w,photos:[],sat:xa==="kb"?base.sat:null};
}
function opened(id,k){return !!(saved.open[id]&&saved.open[id].includes(k))}
function floodText(p){return ({binh_thuong:"Không ghi nhận cảnh báo",vung_trung_ngap:"Vùng trũng, có nguy cơ ngập",dat_doc:"Địa hình dốc"})[p.flood]||"Chưa có dữ liệu"}
function statsHTML(p){
 return '<div class="stats">'+[["Tờ / thửa",p.to&&p.thua?esc(p.to)+" / "+esc(p.thua):"Chưa có dữ liệu"],["Diện tích",p.area!=null?num(p.area)+" m²":"Chưa có dữ liệu"],["Cao độ nền",p.elev!=null?num(p.elev)+" m":"Chưa có dữ liệu"],["Ngập ước tính",'<span id="flood-value" style="color:inherit;font-weight:700">'+floodText(p)+'</span>']].map(x=>'<div class="stat"><span>'+x[0]+(x[1]!=="Chưa có dữ liệu"?' <small class="sample-label">số mẫu</small>':'')+'</span><b>'+x[1]+'</b></div>').join("")+'</div>';
}
function visualHTML(){
 return '<div class="visual"><div class="tabs" role="tablist" aria-label="Chế độ xem thửa đất">'+[["3d","3D"],["2d","2D"],["photo","Ảnh thật"],["sat","Vệ tinh"]].map(t=>'<button type="button" role="tab" data-action="mode" data-arg="'+t[0]+'" class="'+(mode===t[0]?"active":"")+'">'+t[1]+'</button>').join("")+'</div><div id="view3d"></div><div id="view2d" hidden></div><div id="view-photo" hidden></div><p id="view-status" class="status">Đang mở mô hình 3D của thửa đất…</p><div class="badge-row" style="margin-bottom:0">'+badge+'</div>'+valuationHTML(active)+'</div>';
}
function parcelPage(p){
 return page(esc(p.name),'<p class="muted">'+esc(p.addr)+'</p>'+visualHTML()+statsHTML(p)+
 '<div class="toolbar"><span class="tag free">3D và thông tin thửa: miễn phí</span><span class="muted">Cao độ và ngập chỉ để tham khảo.</span></div>'+
 fold("1. Thông tin bất động sản miễn phí",'<table><tbody><tr><th>Địa chỉ hiện tại</th><td>'+esc(p.addr)+'</td></tr>'+(p.old?'<tr><th>Địa chỉ cũ</th><td>'+esc(p.old)+'</td></tr>':'')+'<tr><th>Tọa độ VN2000</th><td>'+(p.vn?"X: "+num(p.vn[0])+"<br>Y: "+num(p.vn[1])+"<br>Kinh tuyến trục: "+num(p.ktt)+"°":"Chưa có dữ liệu")+'</td></tr><tr><th>Độ lún</th><td>Đang cập nhật</td></tr></tbody></table>'+
 (p.id==="ln"?'<p class="note">Dữ liệu Lộc Ninh hiện là vùng quy hoạch mẫu, chưa phải ranh thửa địa chính.</p>':"")+
 (p.id==="dl"?'<p class="note">Vị trí Đà Lạt chưa có ranh thửa trong bộ dữ liệu mẫu.</p>':"")+
 btn("locate-map","Xem thửa trên bản đồ khu vực"))+
 '<h2 style="margin-top:24px">Kết quả kiểm tra chuyên sâu</h2><div id="paid-results"></div>'+
 '<section class="sec">'+heading("Thêm thông tin cho thửa này")+
 '<div class="grid grid3">'+product("navy","Hồ sơ","Sổ đỏ Pro","Lưu hồ sơ định vị, tọa độ và ảnh của thửa.","sodo/"+p.id,"Mở Sổ đỏ Pro")+
 product("free","MIỄN PHÍ","Bộ giá trị Gnhà","Quyết định quy hoạch, bản đồ quy hoạch phân khu (QHPK), bảng giá đất, bản đồ quy hoạch 63 tỉnh và tra cứu hành chính.","bundle/"+p.id,"Xem bộ giá trị miễn phí")+
 product("navy","Luật sư","Tư vấn từng thửa","Nhờ luật sư đọc giấy tờ và giải đáp trước khi đặt cọc.","lawyer/"+p.id,"Hỏi luật sư")+'</div></section>',"parcel");
}
function cleanup(){
 token++;
 if(k3){try{if(k3.state&&k3.state.map)k3.state.map.remove()}catch{}k3=null}
 if(lmap){try{lmap.remove()}catch{}lmap=null}
 mapReady=false;clearInterval(bannerTimer);
}
async function mountVisual(p,my){
 const host=$("#view3d");if(!host)return;
 if(!p.rings||!p.rings.length){
   $("#view-status").textContent="Chưa có ranh thửa để dựng 3D. Đang hiển thị vị trí trên bản đồ 3D.";
 }
 try{
   const inst=GnhaTin3D.mount(host,{center:p.center,zoom:17});
   k3=inst;
   await inst.ready;
   if(my!==token){try{inst.state.map.remove()}catch{}return}
   inst.state.map.scrollZoom.disable();
   if(p.rings&&p.rings.length){
     const rings=p.rings.map(r=>{const a=r.map(x=>[...x]);if(a.length&&(a[0][0]!==a[a.length-1][0]||a[0][1]!==a[a.length-1][1]))a.push([...a[0]]);return a});
     const B=await inst.dung({geometry:{type:"Polygon",coordinates:rings},so_to:p.to||"",so_thua:p.thua||"",dien_tich:p.area,xa:p.addr,tinh:p.ma==="79"?"TP. Hồ Chí Minh":p.ma==="68"?"Lâm Đồng":"Cà Mau",ma_tinh:p.ma,ma_tinh_cu:p.ma});
     if(my!==token)return;
     inst.state.map.scrollZoom.disable();
     host.dataset.ready="true";
     // Keep the initial parcel view unobstructed; details are listed below the viewer.
     B.moc=[];
     for(const id of ["gk3-tam","gk3-dv-dau","gk3-dv-uoc-ten"]){
       if(inst.state.map.getLayer(id))inst.state.map.setLayoutProperty(id,"visibility","none");
     }
     inst.state.map.triggerRepaint();
     if(mode==="3d")$("#view-status").textContent="3D thửa đất miễn phí · Kéo để xoay, chụm hai ngón tay để phóng to.";
     if(B&&B.ngap&&B.ngap.diem&&!p.flood){
       const f=$("#flood-value");
       if(f){f.textContent="Điểm ngập gần nhất cách "+num(B.ngap.diem.d,0)+" m";f.title=B.ngap.diem.ten||"Ước tính tham khảo";}
     }
     if(B&&B.ngap){
       const n=B.ngap;
       const desc=typeof n==="string"?n:(n.mo_ta||n.muc_do||n.text||n.nhan||n.label);
       if(desc&&typeof desc!=="object"&&!p.flood){const f=$("#flood-value");if(f)f.textContent=String(desc)+" (ước tính)";}
     }
   }
 }catch(e){
   if(my!==token)return;
   console.warn("3D",e);
   if(mode==="3d")$("#view-status").textContent="Chưa tải được đầy đủ mô hình 3D. Anh/chị có thể chuyển sang 2D, Ảnh thật hoặc Vệ tinh.";
 }
}
function addRaster(map,p,key){
 const st=map.getStyle();if(!st)return;
 if(map.getLayer("sample-optional"))map.removeLayer("sample-optional");
 if(map.getSource("sample-optional"))map.removeSource("sample-optional");
 if(!key)return;
 if(key==="satellite"&&p.sat){
   const s=p.sat;
   map.addSource("sample-optional",{type:"image",url:new URL(s.file,location.href).href,coordinates:[[s.west,s.north],[s.east,s.north],[s.east,s.south],[s.west,s.south]]});
 }else{
   map.addSource("sample-optional",{type:"raster",tileSize:256,tiles:["https://mt1.google.com/vt/lyrs="+(key==="google"?"m":"y")+"&x={x}&y={y}&z={z}"],attribution:"© Google"});
 }
 const base=st.layers.find(l=>/gnha/i.test(l.id)&&l.type==="raster");
 const idx=base?st.layers.indexOf(base):-1;
 let before=idx>=0&&st.layers[idx+1]?st.layers[idx+1].id:undefined;
 if(!before){const line=st.layers.find(l=>l.id&&l.id.startsWith("gk3"));before=line&&line.id;}
 map.addLayer({id:"sample-optional",type:"raster",source:"sample-optional",paint:{"raster-opacity":.9}},before);
}
function setMode(m){
 if(!active)return;
 const p=active;mode=m;
 $$("[data-action=mode]").forEach(b=>{b.classList.toggle("active",b.dataset.arg===m);b.setAttribute("aria-selected",String(b.dataset.arg===m))});
 $("#view3d").hidden=m!=="3d";$("#view2d").hidden=!(m==="2d"||m==="sat");$("#view-photo").hidden=m!=="photo";
 const status=$("#view-status");
 if(lmap){lmap.remove();lmap=null}
 if(m==="3d"){
   if(k3&&k3.state.map)setTimeout(()=>k3&&k3.state.map&&k3.state.map.resize(),50);
   status.textContent=$("#view3d").dataset.ready?"3D thửa đất miễn phí · Kéo để xoay, chụm hai ngón tay để phóng to.":"Đang mở mô hình 3D của thửa đất…";
 }else if(m==="photo"){
   if(p.photos&&p.photos.length){
     const ph=p.photos[photo]||p.photos[0];
     $("#view-photo").innerHTML='<img class="photo-main" src="'+esc(ph[0])+'" alt="'+esc(ph[1])+'"><div class="thumbs">'+p.photos.map((x,i)=>'<button type="button" aria-label="'+esc(x[1])+'" class="'+(i===photo?"active":"")+'" data-action="photo" data-arg="'+i+'"><img src="'+esc(x[0])+'" alt=""></button>').join("")+'</div>';
     status.textContent=ph[1]+" · Ảnh thật";
   }else{
     $("#view-photo").innerHTML='<div class="note" style="min-height:180px;display:flex;align-items:center;justify-content:center">Chưa có ảnh thật của thửa đất này.</div>';
     status.textContent="";
   }
 }else{
   lmap=L.map("view2d",{zoomControl:true,scrollWheelZoom:false,attributionControl:true});
   lmap.createPane("gnhaBase").style.zIndex=200;
   lmap.createPane("optionalBase").style.zIndex=300;
   L.tileLayer("https://tiles.gnha.vn/services/cover/tiles/"+p.ma+"/{z}/{x}/{y}.png",{pane:"gnhaBase",maxZoom:22,maxNativeZoom:19,attribution:"Bản đồ nền Gnhà"}).addTo(lmap);
   if(m==="sat"){
     if(p.sat){const s=p.sat;L.imageOverlay(s.file,[[s.south,s.west],[s.north,s.east]],{pane:"optionalBase",opacity:.92,attribution:s.src}).addTo(lmap)}
     else L.tileLayer("https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}",{pane:"optionalBase",maxZoom:22,opacity:.92,attribution:"© Google"}).addTo(lmap);
   }
   if(p.rings&&p.rings.length){
     const poly=L.polygon(p.rings.map(r=>r.map(x=>[x[1],x[0]])),{color:"#d94729",weight:4,fillColor:"#fb5f3d",fillOpacity:.2}).addTo(lmap);
     lmap.fitBounds(poly.getBounds(),{padding:[40,40],maxZoom:20});
   }else{
     lmap.setView([p.center[1],p.center[0]],17);
     L.circleMarker([p.center[1],p.center[0]],{radius:8,color:"#1b2a4a"}).addTo(lmap);
   }
   if(opened(p.id,"qh")&&p.xa){
     const currentMap=lmap;
     get("data/"+p.xa+"-qh.json").then(qs=>{
       if(currentMap!==lmap)return;
       const b=lmap.getBounds();
       qs.forEach(q=>{
         if(!q.r||!q.r.length)return;
         const a=q.r[0][0];if(!a)return;
         const latlngs=q.r.map(r=>r.map(x=>[x[1],x[0]]));
         const poly=L.polygon(latlngs,{stroke:false,fillColor:(palette.ky_hieu[q.k]||{}).sang||"#ddd",fillOpacity:.75});
         if(b.intersects(poly.getBounds()))poly.addTo(lmap);
       });
     }).catch(()=>{});
   }
   status.textContent=m==="sat"?"Ảnh vệ tinh phủ trên nền Gnhà · Nét cam là ranh thửa.":"Bản đồ 2D trên nền Gnhà · Nét cam là ranh thửa.";
   setTimeout(()=>lmap&&lmap.invalidateSize(),80);
 }
}
function table(rows){return '<table><tbody>'+rows.map(r=>'<tr><th>'+esc(r[0])+'</th><td>'+esc(r[1])+'</td></tr>').join("")+'</tbody></table>'}
async function paidData(p){
 if(!saved.open[p.id]||!saved.open[p.id].length)return null;
 const d=await get("data/mau-tra-phi.json");
 if(d[p.id])return d[p.id];
 if(p.xa==="kb"||p.xa==="hv"){const x=await get("data/"+p.xa+"-tra-phi.json");return x[p.fid]||{parts:[]}}
 return {parts:[]};
}
async function renderPaid(my=token){
 const box=$("#paid-results");if(!box||!active)return;
 const p=active,d=await paidData(p);if(my!==token)return;
 let h="";
 const order=[["qh","2"],["dg","3"],["th","4"],["gt","5"],["nc","6"],["xd","7"]];
 const none='<p>Chưa có dữ liệu cho mục này của thửa đất.</p>';
 for(const [k,n] of order){
   const it=items[k];
   if(!opened(p.id,k)){h+='<div class="locked">'+ic("lock")+'<div><h3>'+n+". "+it[0]+'</h3><p>'+it[1]+'</p></div></div>';continue}
   let b="";
   if(k==="qh"){
     const ps=(d&&d.parts||[]);
     b=ps.length?'<table><thead><tr><th>Loại đất</th><th>Tỷ lệ</th></tr></thead><tbody>'+ps.map(x=>{const c=palette.ky_hieu[x.k];return '<tr><td><span class="swatch" style="background:'+(c?c.sang:"#ddd")+'"></span>'+esc(x.n||"Chưa phân loại")+'</td><td>'+(x.pct!=null?num(x.pct,1)+"%":"Có giao cắt")+'</td></tr>'}).join("")+'</tbody></table>':none;
     b+=table([["Lộ giới",d&&d.road||"Chưa có dữ liệu"],["Quyết định",d&&d.qd||[...new Set(ps.map(x=>x.qd).filter(Boolean))].join(", ")||"Chưa có dữ liệu"]]);
     if(d&&d.access)b+='<p style="margin-top:10px">'+esc(d.access)+'</p>';
   }
   if(k==="dg")b=d&&d.valuation?table(d.valuation):none;
   if(k==="th")b=d&&d.tax?table(d.tax):none;
   if(k==="gt")b=d&&d.state?table(d.state):none;
   if(k==="nc"||k==="xd")b=none+'<p>Anh/chị có thể nhờ luật sư kiểm tra hồ sơ của thửa đất này.</p>'+link("lawyer/"+p.id,"Nhờ luật sư kiểm tra");
   h+=fold(n+". "+it[0]+' <span class="tag free">Đã mua</span>',b,k==="qh");
 }
 if(order.some(([k])=>!opened(p.id,k))){
   h+='<div class="unlock"><h3>Mở thông tin còn lại của thửa đất</h3><p>Chọn một mục thông tin hoặc gói kiểm tra đầy đủ có Luật sư.</p>'+btn("unlock","Mở khóa thông tin thửa đất","btn primary full",p.id)+'</div>';
 }else h+='<div class="note"><b>Đã mở đầy đủ các mục thông tin của thửa đất trong bản mẫu.</b></div>';
 box.innerHTML=h;
}
function packagePrice(k){
 const p=packs[k];
 return saved.member&&["m1","m3","m6","m12"].includes(k)?Math.round(p.price*.8):p.price;
}
async function checkout(k){
 let p=active;
 if(!p)p=samples[0];
 if(k==="member"||k==="expert"){
   modal(packs[k].name,'<div class="price">'+money(packs[k].price)+' <small>'+packs[k].unit+'</small></div><p>'+packs[k].desc+'</p><div class="note">Đây là thanh toán mô phỏng. Không thu tiền.</div>'+btn("confirm-service","Xác nhận dùng thử","btn primary full",k));return;
 }
 let ids=[];
 const useCredit=saved.credits>0&&!k;
 let selected=k||"le";
 if(k==="full"&&!active)p=samples[0];
 const available=Object.keys(items).filter(i=>!opened(p.id,i));
 let body='<label>Thửa đất<select id="buy-parcel">'+samples.map(s=>'<option value="'+s.id+'"'+(s.id===p.id?" selected":"")+'>'+esc(s.name)+'</option>').join("")+(!samples.some(s=>s.id===p.id)?'<option selected value="'+esc(p.id)+'">'+esc(p.name)+'</option>':"")+'</select></label>';
 body+='<form id="checkout"><fieldset style="border:0;padding:0;margin:0"><legend><b>Chọn cách mở khóa</b></legend>';
 if(saved.credits>0)body+=option("buy-pack","credit","Dùng lượt đã mua","Còn "+saved.credits+" lượt",useCredit);
 for(const key of ["le","full","m1","m3","m6","m12"]){
   if(key==="m3"||key==="m6"||key==="m12"){if(key!==selected)continue}
   body+=option("buy-pack",key,packs[key].name+" – "+money(packagePrice(key)),packs[key].desc,!useCredit&&selected===key);
 }
 body+='</fieldset><label id="buy-item-label">Mục thông tin cần mở trước<select name="buy-item" id="buy-item">'+Object.entries(items).map(([i,v])=>'<option value="'+i+'"'+(i===available[0]?" selected":"")+(available.includes(i)?"":" disabled")+'>'+v[0]+(available.includes(i)?"":" (đã mua)")+'</option>').join("")+'</select></label><div class="note">Thanh toán mô phỏng trên bản mẫu. Không thu tiền và không tạo đơn hàng thật.</div><div id="checkout-error" class="error" role="alert"></div><button class="btn primary full" type="submit">Xác nhận mở khóa mô phỏng</button></form>'+link("packages","Xem tất cả các gói →","link");
 modal("Mở khóa thông tin thửa đất",body);
 const sync=()=>{$("#buy-item-label").hidden=$("#checkout [name=buy-pack]:checked")?.value==="full"};
 $("#checkout").addEventListener("change",sync);sync();
 $("#buy-parcel").addEventListener("change",async e=>{
   const np=await loadParcel(e.target.value);const av=Object.keys(items).filter(i=>!opened(np.id,i));
   $("#buy-item").innerHTML=Object.entries(items).map(([i,v])=>'<option value="'+i+'"'+(av.includes(i)?"":" disabled")+'>'+v[0]+(av.includes(i)?"":" (đã mua)")+'</option>').join("");
   if(av.length)$("#buy-item").value=av[0];
 });
}
function option(name,value,title,desc,checked){return '<label class="option"><input type="radio" name="'+name+'" value="'+value+'"'+(checked?" checked":"")+'><span><b>'+esc(title)+'</b>'+esc(desc)+'</span></label>'}

function parcelsSelect(p,name="parcel"){return '<label>Thửa đất<select name="'+name+'">'+samples.map(s=>'<option value="'+s.id+'"'+(p&&p.id===s.id?" selected":"")+'>'+esc(s.name)+'</option>').join("")+(p&&!samples.some(s=>s.id===p.id)?'<option selected value="'+esc(p.id)+'">'+esc(p.name)+'</option>':'')+'</select></label>'}
function sodoPage(p){
 return page("Sổ đỏ Pro",'<p>Hồ sơ định vị tài sản từ sổ đỏ dành cho ngân hàng, thẩm định giá và đo vẽ.</p>'+
 '<div class="card"><span class="tag">Dịch vụ hồ sơ theo thửa</span><h2 style="margin-top:10px">Tạo hồ sơ định vị thửa đất</h2><p>Gồm vị trí, ranh thửa, tọa độ VN2000 và ảnh hiện trạng. Liên hệ Gnhà để nhận báo giá dịch vụ lập và kiểm tra hồ sơ.</p>'+
 link("sodo/"+p.id,"Đang xem: "+esc(p.name),"tag")+
 '<form data-form="sodo">'+parcelsSelect(p)+'<button class="btn secondary" type="submit">Đổi sang thửa đã chọn</button></form></div>'+
 visualHTML()+statsHTML(p)+
 '<div class="card"><h2>Đối chiếu giấy chứng nhận</h2><label>Chọn ảnh sổ đỏ để đối chiếu<input type="file" id="certificate" accept="image/*"></label><p class="muted">Ảnh chỉ hiển thị trên thiết bị này. Bản mẫu không tự đọc hoặc xác minh nội dung giấy chứng nhận.</p>'+
 '<div id="certificate-view"></div>'+(p.id==="lvs"?fold("Xem tài liệu sổ đỏ mẫu",'<img class="doc" loading="lazy" src="img/so-mau.jpg" alt="Sổ đỏ mẫu">'):"")+
 table([["Địa chỉ",p.addr],["Tọa độ VN2000",p.vn?"X "+num(p.vn[0])+" / Y "+num(p.vn[1]):"Chưa có dữ liệu"]])+
 '<div class="actions" style="margin-top:16px">'+btn("print","In / lưu hồ sơ PDF","btn primary")+btn("consult","Nhờ Gnhà lập hồ sơ")+'</div>'+contacts+'</div>',"sodo");
}
function bundlePage(p){
 return page("Bộ giá trị miễn phí",'<p>Bộ giá trị gồm tài liệu quy hoạch và giá đất chung của các địa phương. Anh/chị xem miễn phí, không cần mở khóa.</p>'+
 '<div class="card"><span class="tag free">Miễn phí</span><h2 style="margin-top:10px">Kho tài liệu quy hoạch Gnhà</h2><ol class="steps"><li><b>Quyết định quy hoạch:</b> văn bản phê duyệt quy hoạch của địa phương.</li><li><b>Bản đồ quy hoạch phân khu (QHPK):</b> quy hoạch theo từng khu vực.</li><li><b>Bảng giá đất:</b> bảng giá đất Nhà nước để tham khảo.</li><li><b>Bản đồ quy hoạch 63 tỉnh:</b> xem bản đồ theo tỉnh.</li><li><b>Tra cứu hành chính:</b> đối chiếu tên địa danh cũ và tên mới sau sáp nhập.</li></ol><div class="actions">'+link("free","Mở kho tài liệu miễn phí","btn primary")+link("search","Tra cứu địa chỉ cũ và mới")+'</div></div>'+
 '<section style="margin-top:20px">'+heading("Tài liệu chung miễn phí")+freeCards()+'</section>'+
 '<div id="bundle-data" class="sec sec"></div>',"value","narrow");
}
function freeCards(){
 return '<div class="grid grid3">'+
 documentCard("Bản đồ quy hoạch","img/qh_levansy_clean.jpg","Bản đồ quy hoạch khu vực Lê Văn Sỹ")+
 documentCard("Quyết định phê duyệt","img/quyet_dinh_qh.jpg","Quyết định phê duyệt quy hoạch mẫu")+
 documentCard("Bảng giá đất Nhà nước","img/bang_gia_dat.jpg","Bảng giá đất Nhà nước mẫu")+'</div>';
}
function documentCard(title,src,alt){return '<article class="card"><img class="doc" loading="lazy" src="'+src+'" alt="'+alt+'" style="height:180px;object-fit:contain"><h3>'+title+'</h3><a class="link" href="'+src+'" target="_blank" rel="noopener">Xem tài liệu đầy đủ →</a></article>'}
function consultForm(kind,p){
 return '<form data-form="consult"><input type="hidden" name="kind" value="'+esc(kind)+'">'+parcelsSelect(p||samples[0])+
 '<label>Số điện thoại<input type="tel" name="phone" inputmode="tel" autocomplete="tel" placeholder="0912 345 678" pattern="[0-9+ .-]{9,15}" required></label>'+
 '<label>Nội dung cần hỗ trợ<textarea name="message" required placeholder="Anh/chị cần luật sư kiểm tra vấn đề gì?"></textarea></label>'+
 '<label class="check"><input type="checkbox" name="agree" required> Đồng ý lưu yêu cầu trên thiết bị để thử bản mẫu</label>'+
 '<button class="btn primary full" type="submit">Lưu yêu cầu mô phỏng</button><div class="error form-error" role="alert"></div></form>';
}
function lawyerPage(p){
 return page("Tư vấn luật sư theo từng thửa",'<p>Luật sư xem giấy tờ, quy hoạch và tình trạng pháp lý của đúng thửa đất, rồi giải thích những việc cần làm trước khi đặt cọc.</p>'+
 '<div class="lawyer-line" style="margin-bottom:16px;background:white"><div class="avatar">LS</div><div><b>ThS. LS Phan Quang Thắng</b><br>Thạc sĩ, Luật sư – Chủ tịch HĐQT<br>Văn phòng Luật sư Lại Thị Lệ Thanh đồng hành cùng Gnhà</div></div>'+
 '<div class="grid" style="margin-bottom:16px">'+packCard("expert")+packCard("full")+'</div>'+
 '<div class="card"><h2>Gửi vấn đề cần tư vấn</h2>'+consultForm("Tư vấn luật sư",p)+contacts+'</div>',"legal","narrow");
}
function listingPage(l,p){
 let b="";
 if(p)b+=visualHTML()+statsHTML(p);
 else b+='<div class="note">Tin đăng này được lấy từ mẫu trang chủ. Chưa có ranh thửa để dựng 3D trong bộ dữ liệu thử nghiệm.</div>';
 b+='<div class="card"><div class="price" style="margin-top:0">'+esc(l.price)+'</div><p>'+esc(l.place)+'</p><p><b>Diện tích:</b> '+esc(l.area)+'</p><div class="chips">'+l.specs.map(x=>'<span class="tag navy">'+esc(x)+'</span>').join("")+'</div>'+(l.desc?'<p style="margin-top:12px">'+esc(l.desc)+'</p>':"")+
 '<p style="margin-top:14px">Anh/chị nên kiểm tra hồ sơ pháp lý của thửa đất trước khi đặt cọc.</p>'+
 '<div class="actions">'+(p?link("parcel/"+p.id,"Tra cứu pháp lý thửa này","btn primary"):link("search","Tra cứu pháp lý","btn primary"))+'</div>'+contacts+
 '<div style="margin-top:10px">'+btn("owner","Nhờ liên hệ chính chủ","btn light full",p?p.id:"lvs")+'</div></div>';
 if(p&&p.photos.length)b+=fold("Thư viện ảnh thật",'<div class="photos">'+p.photos.map(x=>'<figure><img loading="lazy" src="'+x[0]+'" alt="'+esc(x[1])+'"><figcaption>'+esc(x[1])+'</figcaption></figure>').join("")+'</div>');
 return page(esc(l.title),b,"listing");
}
function postPage(){
 return page("Đăng tin 3D",'<p>Tạo tin đăng cho thửa đất của Anh/chị. Tin sẽ mở bằng mô hình 3D của chính thửa đó.</p><div class="card"><form data-form="post">'+parcelsSelect(active||samples[0])+
 '<label>Tiêu đề tin đăng<input name="title" maxlength="120" required placeholder="Ví dụ: Bán nhà hẻm Trường Sa"></label>'+
 '<div class="grid2"><label>Loại tin<select name="type"><option>Bán</option><option>Cho thuê</option></select></label><label>Giá rao<input name="price" maxlength="40" required placeholder="Ví dụ: 5,5 tỷ"></label></div>'+
 '<label>Mô tả<textarea name="desc" maxlength="1500" required placeholder="Mô tả hiện trạng, lối đi và giấy tờ của nhà đất"></textarea></label>'+
 '<label class="check"><input type="checkbox" required> Tôi xác nhận có quyền đăng thông tin nhà đất này</label><button type="submit" class="btn primary full">Tạo bản xem trước</button>'+
 '<p class="muted" style="margin-top:12px">Tin chỉ lưu trong phiên thử nghiệm, không đăng lên gnha.vn.</p></form></div>'+
 '<section style="margin-top:22px">'+packCard("member")+'</section>',"post","narrow");
}
function packagesPage(){
 return page("Gói tra cứu và Hội viên",'<p>3D, cao độ nền, ngập ước tính và ảnh thật được xem miễn phí. Chọn gói khi cần kiểm tra chuyên sâu.</p>'+
 '<div class="note">Mỗi lượt tra cứu mở 1 mục thông tin. Nhóm quy hoạch và lộ giới được tính là một mục trong bản mẫu này.</div>'+
 '<section>'+heading("Cho người mua và chủ nhà","<span>Kiểm tra một thửa trước khi đặt cọc.</span>")+'<div class="grid grid3">'+["le","expert","full"].map(packCard).join("")+'</div></section>'+
 '<section style="margin-top:28px">'+heading("Gói nhiều lượt",saved.member?"Đã áp dụng giảm 20% cho Hội viên.":"Hội viên Môi giới được giảm 20%.")+'<div class="grid grid4">'+["m1","m3","m6","m12"].map(packCard).join("")+'</div></section>'+
 '<section style="margin-top:28px">'+heading("Dành cho môi giới")+'<div class="grid">'+packCard("member")+'<div class="card"><h3>Tin đăng 3D</h3><p>Hội viên có thể tạo trang tin đăng 3D cho nhà đất. Bản mẫu cho phép thử tạo và xem trước tin đăng.</p>'+link("post","Tạo tin đăng 3D")+'</div></div></section>'+
 '<section style="margin-top:28px">'+heading("Hồ sơ và tài liệu bổ sung")+'<div class="grid">'+product("navy","Liên hệ báo giá","Sổ đỏ Pro","Hồ sơ định vị tài sản từ sổ đỏ.","sodo","Mở Sổ đỏ Pro")+product("free","Miễn phí","Bộ giá trị Gnhà","Quyết định quy hoạch, bản đồ quy hoạch phân khu (QHPK), bảng giá đất, bản đồ quy hoạch 63 tỉnh và tra cứu hành chính.","free","Mở bộ giá trị miễn phí")+'</div></section>',"tools");
}
function accountPage(){
 const count=Object.values(saved.open).reduce((a,x)=>a+x.length,0);
 return page("Tài khoản thử nghiệm",'<p>Bản mẫu không yêu cầu số điện thoại hoặc mật khẩu để sử dụng.</p><div class="stats">'+
 [["Lượt còn lại",saved.credits],["Mục đã mở",count],["Hội viên",saved.member?"Đã đăng ký":"Chưa đăng ký"],["Yêu cầu mô phỏng",saved.consult.length]].map(x=>'<div class="stat"><span>'+x[0]+'</span><b>'+x[1]+'</b></div>').join("")+'</div>'+
 (Object.keys(saved.open).length?fold("Thửa đã mở thông tin",'<div class="list">'+Object.keys(saved.open).map(id=>'<a class="row" href="#/parcel/'+esc(id)+'">'+esc((samples.find(s=>s.id===id)||{}).name||id)+'</a>').join("")+'</div>',true):"")+
 '<div class="actions">'+link("packages","Xem các gói","btn primary")+btn("reset","Đặt lại dữ liệu thử nghiệm")+'</div>',"","narrow");
}
function allServices(){
 const groups=[
 ["Tra cứu",[["search","Tìm thửa đất"],["map/"+region,"Bản đồ quy hoạch"],["parcel/lvs","Xem thửa mẫu 3D"],["free","Kho tài liệu miễn phí 63 tỉnh"],["bai-viet","Bài viết: kiểm tra nhà đất trước khi đặt cọc"],["luat-su","Đặt lịch luật sư tư vấn từng thửa"]]],
 ["Hồ sơ và giao dịch",[["bang-gia","Bảng giá đầy đủ"],["sodo","Sổ đỏ Pro"],["bundle","Bộ giá trị miễn phí"],["listings","Tin đăng nhà đất"],["post","Đăng tin 3D"],["packages","Gói tra cứu và Hội viên"]]],
 ["Pháp lý",[["lawyer","Tư vấn luật sư theo từng thửa"],...services.map((s,i)=>["service/"+i,s[0]])]]
 ];
 modal("Tất cả dịch vụ Gnhà",groups.map((g,i)=>fold(g[0],'<div class="list">'+g[1].map(x=>'<a class="row" href="#/'+x[0]+'">'+x[1]+'</a>').join("")+'</div>',true)).join(""));
}
function navigation(){
 const n=route.name;
 $("#header").innerHTML='<div class="wrap bar">'+btn("all","☰","iconbtn").replace("<button ",'<button aria-label="Danh mục" ')+
 '<a class="brand" href="#/home" aria-label="Gnhà – Trang chủ"><img src="img/logo.png" alt="">Gnhà</a><span class="spacer"></span>'+
 '<div class="topnav"><a href="#/map/'+region+'" class="'+(n==="map"?"active":"")+'">Quy hoạch</a><a href="#/search">Tra cứu</a><a href="#/bang-gia">Bảng giá</a><a href="#/bai-viet">Tin tức</a><a href="#/post">Đăng tin</a></div>'+
 link("search",ic("search"),"iconbtn").replace("<a ",'<a aria-label="Tìm kiếm" ')+
 link("account","Tài khoản","btn secondary").replace('class="btn secondary"','class="btn secondary" style="padding:7px 10px"')+
 '</div>';
 let links;
 if(["search","map","parcel","sodo","bai-viet"].includes(n))links=[["search","search","Tìm thửa"],["map/"+region,"map","Bản đồ"],["parcel/"+(active?active.id:"lvs"),"cube","Thửa đất"],["packages","layers","Gói tra cứu"],["home","home","Trang chủ"]];
 else if(["listings","listing","post"].includes(n))links=[["listings","home2","Tin đăng"],["post","file","Đăng tin"],["sodo","cube","Sổ đỏ Pro"],["packages","layers","Gói Hội viên"],["home","home","Trang chủ"]];
 else if(["lawyer","service"].includes(n))links=[["lawyer","scale","Hỏi luật sư"],["search","search","Tra cứu"],["sodo","file","Sổ đỏ Pro"],["packages","layers","Bảng giá"],["home","home","Trang chủ"]];
 else links=[["home","home","Trang chủ"],["map/"+region,"map","Bản đồ"],["search","search","Tra cứu"],["listings","home2","Nhà đất"],["packages","layers","Gói dịch vụ"]];
 let current=n==="home"?"home":n==="map"?"map":n;
 $("#bottom").className=route.name==="home"?"":"sub";
 $("#bottom").innerHTML=links.map(l=>{
   const activeNav=l[0].split("/")[0]===current;
   return '<a href="#/'+l[0]+'" class="'+(activeNav?"active":"")+'"'+(activeNav?' aria-current="page"':"")+'><span class="ico">'+ic(l[1])+'</span><span>'+l[2]+'</span></a>';
 }).join("");
}

const sampleTag='<span class="tag navy sample-tag">số mẫu</span>';

function valuationHTML(p){
 if(!p)return "";
 let body;
 if(p.id==="lvs"){
   body='<div class="valuation-main"><div><span>Giá trị ước tính '+sampleTag+'</span><strong>8.698.318.174 đ</strong></div>'+
   '<div><span>Theo bảng giá Nhà nước '+sampleTag+'</span><strong>2.584.888.564 đ</strong></div></div>'+
   '<details class="inner"><summary>Xem cách tính và thuế dự kiến</summary><div class="detail-body">'+
   table([["Giá trị đất (số mẫu)","8.171.818.174 đ"],["Giá trị xây dựng (số mẫu)","526.500.000 đ"],["Đơn giá đất ở (số mẫu)","khoảng 52,8 triệu đ/m²"],["Thuế TNCN nếu khai 5,5 tỷ (số mẫu)","2% · 110.000.000 đ"],["Lệ phí trước bạ nếu khai 5,5 tỷ (số mẫu)","0,5% · 27.500.000 đ"]])+
   '</div></details>';
 }else body='<p>Chưa có dữ liệu định giá của vị trí này trong bản mẫu.</p>';
 return '<section class="valuation" aria-label="Định giá tự động"><div class="toolbar"><h3 style="margin:0">Định giá tự động</h3>'+sampleTag+'</div>'+body+
 '<p class="muted" style="margin:8px 0 0">Thông tin minh họa để tham khảo. Không dùng thay chứng thư thẩm định giá.</p></section>';
}

function cardFeature(t,d,r,l){return '<article class="card product"><h3>'+t+'</h3><p>'+d+'</p>'+link(r,l+" →")+'</article>'}
function pricingTable(){
 const rows=[
 ["Tra cứu từng thửa","Tra cứu lẻ","99.000 đ/lượt","Mở 1 thông tin của 1 thửa",btn("buy","Chọn","btn secondary","le")],
 ["Tra cứu từng thửa","1 tháng","300.000 đ","10 lượt",btn("buy","Chọn","btn secondary","m1")],
 ["Tra cứu từng thửa","3 tháng","750.000 đ","36 lượt",btn("buy","Chọn","btn secondary","m3")],
 ["Tra cứu từng thửa","6 tháng","1.200.000 đ","90 lượt",btn("buy","Chọn","btn secondary","m6")],
 ["Tra cứu từng thửa","12 tháng","1.500.000 đ","240 lượt",btn("buy","Chọn","btn secondary","m12")],
 ["Tin đăng 3D","Tin đăng trong gói Hội viên Môi giới","Gồm trong 1.990.000 đ/năm","Trang tin có 3D thửa đất và ảnh thật; liên hệ qua hotline, Zalo hoặc chính chủ",link("tin-3d","Xem tin mẫu")],
 ["Bộ giá trị","Kho tài liệu quy hoạch","Miễn phí","Quyết định quy hoạch, bản đồ quy hoạch phân khu (QHPK), bảng giá đất, bản đồ quy hoạch 63 tỉnh và tra cứu hành chính",link("free","Xem miễn phí")],
 ["Sổ Đỏ Pro","Hồ sơ từ sổ đỏ","Liên hệ báo giá","Tải sổ một lần để tạo hồ sơ định vị, tọa độ và hình ảnh",link("so-do-pro","Mở Sổ Đỏ Pro")],
 ["VIP","Hội viên Môi giới 12 tháng","1.990.000 đ/năm","Tin đăng 3D; giảm 20% khi mua gói lượt tra cứu",btn("buy","Chọn","btn secondary","member")],
 ["VIP","Chuyên gia 1–1","1.000.000 đ","Tư vấn trực tiếp về hồ sơ nhà đất",link("luat-su/lvs","Đặt lịch")],
 ["VIP","Trọn gói có Luật sư","3.000.000 đ/thửa","Quy hoạch, định giá, giá khai thuế, giá Nhà nước, xây dựng và hạn chế pháp lý",btn("buy","Chọn","btn primary","full")]
 ];
 const heads=["Sản phẩm","Gói","Giá","Quyền lợi","Thao tác"];
 return '<div class="pricing-wrap"><table class="pricing"><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join("")+'</tr></thead><tbody>'+
 rows.map(r=>'<tr>'+r.map((c,i)=>'<td data-label="'+heads[i]+'">'+c+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
}
function packagesPageV2(){
 return page("Bảng giá các gói Gnhà",'<p>Xem 3D, cao độ nền, ngập ước tính, ảnh thật và kho tài liệu quy hoạch miễn phí trước khi chọn gói.</p>'+pricingTable()+
 '<p class="note">Mỗi lượt tra cứu mở 1 mục thông tin. Trong bản mẫu, quy hoạch và lộ giới được gộp thành một mục. Hội viên được giảm 20% khi mua gói lượt tra cứu.</p>'+
 fold("Chọn gói theo nhu cầu",'<div class="grid grid3">'+
 cardFeature("Mua một căn nhà hoặc một thửa","Xem 3D miễn phí, sau đó chọn tra cứu lẻ hoặc trọn gói có Luật sư.","search","Tìm thửa đất")+
 cardFeature("Chuẩn bị hồ sơ ngân hàng","Tải sổ đỏ lên Sổ Đỏ Pro để gom thông tin vị trí và hồ sơ tài sản.","so-do-pro","Tải sổ đỏ")+
 cardFeature("Đăng bán hoặc cho thuê","Tạo tin đăng 3D cùng ảnh thật của nhà đất.","post","Tạo tin đăng 3D")+'</div>',true),"tools");
}

function listingPageV2(l,p){
 let b='<div class="toolbar"><span class="tag navy">Chính chủ · '+(l.local?"Bản nháp":"Tin minh họa")+'</span>'+link("listings","← Các tin đăng","link")+'</div>';
 if(p)b+=visualHTML()+statsHTML(p);
 else b+='<div class="note">Tin đăng này được lấy từ mẫu trang chủ. Chưa có ranh thửa để dựng 3D trong bản thử.</div>';
 b+='<div class="card"><span class="muted">Giá rao</span><div class="price" style="margin-top:0">'+esc(l.price)+'</div><p>'+esc(l.place)+'</p>'+
 table([
 ["Diện tích (số mẫu)",l.area],
 ["Tờ / thửa (số mẫu)",p&&p.to?p.to+" / "+p.thua:"Chưa có dữ liệu"],
 ["Địa chỉ cũ",p&&p.old?p.old:"Chưa có dữ liệu"],
 ["Đặc điểm (số mẫu)",l.specs.join(" · ")||"Chưa có dữ liệu"]
 ])+
 '<h2 style="margin-top:20px">Mô tả nhà đất</h2><p>'+esc(l.desc||(p&&p.id==="lvs"?"Nhà 4 tầng trong hẻm Trường Sa. Anh/chị có thể xoay mô hình 3D và xem ảnh thật của mặt tiền, hẻm và các phòng bên dưới.":"Liên hệ Gnhà để xem thông tin và sắp xếp thời gian xem nhà."))+'</p>'+
 '<h3>Liên hệ xem nhà</h3><p><span class="tag navy">Chính chủ</span></p>'+contacts+
 '<div style="margin-top:10px">'+btn("owner","Nhờ liên hệ chính chủ","btn light full",p?p.id:"lvs")+'</div></div>';
 if(p){
 b+=fold("Thư viện ảnh thật",p.photos.length?'<div class="photos">'+p.photos.map(x=>'<figure><img loading="lazy" src="'+esc(x[0])+'" alt="'+esc(x[1])+'"><figcaption>'+esc(x[1])+'</figcaption></figure>').join("")+'</div>':'<p>Chưa có ảnh thật của thửa đất này.</p>',true);
 b+='<div class="unlock"><h3>Kiểm tra pháp lý trước khi đặt cọc</h3><p>Quy hoạch chi tiết, lộ giới và các hạn chế pháp lý của thửa được cung cấp theo gói tra cứu.</p><div class="actions">'+
 btn("unlock","Mở khóa thông tin thửa đất","btn primary",p.id)+link("luat-su/"+encodeURIComponent(p.id),"Đặt lịch luật sư")+'</div></div>';
 b+='<div class="grid">'+cardFeature("Sổ Đỏ Pro","Gom thông tin định vị và hồ sơ của thửa đất.","so-do-pro/"+encodeURIComponent(p.id),"Mở Sổ Đỏ Pro")+
 cardFeature("Đọc trước khi đặt cọc","Những việc cần kiểm tra khi mua nhà đất có thể nằm trong quy hoạch.","bai-viet","Đọc bài của luật sư")+'</div>';
 }
 return page(esc(l.title),b,"listing");
}

function articleCTA(title,text,route,label){
 return '<aside class="article-cta"><h3>'+title+'</h3><p>'+text+'</p>'+link(route,label,"btn primary")+'</aside>';
}
function articlePage(p){
 return page("Mua nhà đất có thể dính quy hoạch: kiểm tra gì trước khi đặt cọc?", 
 '<article class="article">'+
 '<nav class="breadcrumb" aria-label="Đường dẫn"><a href="#/home">Trang chủ</a> → <span>Tin tức</span> → <span>Pháp lý nhà đất</span></nav>'+
 '<div class="byline"><div class="avatar">LS</div><div><b>ThS. LS Phan Quang Thắng</b><br><span>Thạc sĩ, Luật sư – Chủ tịch HĐQT Gnhà<br>Bài viết mẫu · 03/01/2027</span></div></div>'+
 '<p class="note">Bài viết mẫu để duyệt bố cục. Luật sư cần rà soát nội dung và hiệu lực văn bản trước khi đăng chính thức.</p>'+
 '<section class="answer"><h2>Trả lời ngắn</h2><p>Trước khi đặt cọc, Anh/chị nên xác định đúng thửa, đối chiếu sổ với quy hoạch và lộ giới, kiểm tra điều kiện chuyển nhượng, rồi ghi rõ cách xử lý tiền cọc nếu thông tin khác với thỏa thuận.</p></section>'+
 articleCTA("Kiểm tra thửa bạn định mua","Xem 3D miễn phí. Mở thông tin chuyên sâu từ 99.000 đ cho mỗi lượt.","search","Tra cứu thửa đất · 99.000 đ/lượt")+
 '<section id="bai-can-cu"><h2>Căn cứ pháp lý</h2><table><thead><tr><th>Văn bản</th><th>Nội dung cần đối chiếu</th></tr></thead><tbody>'+
 '<tr><td><a href="https://vanban.chinhphu.vn/?pageid=27160&amp;docid=209493" target="_blank" rel="noopener">Luật Đất đai 31/2024/QH15</a></td><td>Điều 45: điều kiện chuyển nhượng quyền sử dụng đất. Điều 220: điều kiện tách thửa đất, hợp thửa đất.</td></tr>'+
 '<tr><td><a href="https://vanban.chinhphu.vn/?pageid=27160&amp;docid=183188" target="_blank" rel="noopener">Bộ luật Dân sự 91/2015/QH13</a></td><td>Điều 328: đặt cọc và xử lý tài sản đặt cọc.</td></tr>'+
 '<tr><td>Quyết định quy hoạch và bảng giá đất của địa phương</td><td>Đối chiếu số quyết định, thời điểm áp dụng, ranh quy hoạch và vị trí của đúng thửa đất.</td></tr>'+
 '</tbody></table></section>'+
 '<details open><summary>Nội dung bài viết</summary><div class="detail-body"><ol class="toc-list">'+
 [["bai-3d","Xem thửa trên bản đồ và 3D"],["bai-dieu-kien","Điều kiện chuyển nhượng"],["bai-tinh-huong","Các tình huống thường gặp"],["bai-dat-coc","Ghi gì trong giấy đặt cọc?"],["bai-hoi-dap","Câu hỏi thường gặp"]].map(x=>'<li><button data-action="scroll" data-arg="'+x[0]+'">'+x[1]+'</button></li>').join("")+
 '</ol></div></details>'+
 '<section id="bai-3d"><h2>Xác định đúng thửa trước khi đọc quy hoạch</h2><p>Sổ cấp trước khi sắp xếp đơn vị hành chính có thể ghi tên phường, quận cũ. Hãy đối chiếu số tờ, số thửa, diện tích và tọa độ để tránh kiểm tra nhầm thửa. Khung dưới đây dùng thửa minh họa tại Trường Sa.</p>'+
 visualHTML()+statsHTML(p)+
 articleCTA("Tải sổ đỏ một lần để lập hồ sơ","Sổ Đỏ Pro gom vị trí, tọa độ VN2000, ảnh vệ tinh và các thông tin cần đối chiếu vào cùng một hồ sơ.","so-do-pro","Gom hồ sơ bằng Sổ Đỏ Pro")+'</section>'+
 '<section id="bai-dieu-kien"><h2>Điều kiện chuyển nhượng cần kiểm tra</h2><p>Theo Điều 45 Luật Đất đai 2024, người chuyển nhượng cần có Giấy chứng nhận hoặc thuộc trường hợp luật quy định khác; đất không có tranh chấp hoặc tranh chấp đã được giải quyết; quyền sử dụng đất không bị kê biên để bảo đảm thi hành án; đất còn trong thời hạn sử dụng.</p>'+
 '<p>Có sổ chưa đủ để kết luận thửa đất không bị ảnh hưởng bởi quy hoạch. Anh/chị cần xem thêm quyết định áp dụng cho khu vực, phần diện tích liên quan và quy định xây dựng. Nếu dự định tách thửa, cần đối chiếu Điều 220 và quy định về diện tích, kích thước của địa phương.</p></section>'+
 '<section id="bai-tinh-huong"><h2>Các tình huống thường gặp</h2><table><thead><tr><th>Tình huống</th><th>Việc nên làm</th></tr></thead><tbody>'+
 '<tr><td>Tên phường trên sổ khác tên hiện nay</td><td>Đối chiếu địa chỉ cũ và mới, số tờ, số thửa và tọa độ.</td></tr>'+
 '<tr><td>Một phần thửa nằm trong lộ giới</td><td>Xác định diện tích bị ảnh hưởng và phần còn lại; hỏi cơ quan có thẩm quyền trước khi giao dịch.</td></tr>'+
 '<tr><td>Diện tích thực tế khác diện tích trên sổ</td><td>Đề nghị đo đạc, kiểm tra mốc giới và thống nhất cách xử lý trước khi đặt cọc.</td></tr>'+
 '<tr><td>Sổ ghi nhận thế chấp hoặc có dấu hiệu tranh chấp</td><td>Yêu cầu giấy tờ bổ sung và nhờ luật sư xem hồ sơ.</td></tr></tbody></table></section>'+
 articleCTA("Xem quy hoạch, lộ giới của đúng thửa","Bản đồ tổng quan giúp Anh/chị hình dung khu vực. Báo cáo theo thửa cho biết loại đất, phần ảnh hưởng và căn cứ áp dụng.","parcel/lvs","Mở trang kiểm tra thửa mẫu")+
 '<section id="bai-dat-coc"><h2>Ghi gì trong giấy đặt cọc?</h2><p>Điều 328 Bộ luật Dân sự 2015 quy định về đặt cọc. Nếu hợp đồng được giao kết, thực hiện thì tài sản đặt cọc được trả lại hoặc trừ vào nghĩa vụ trả tiền. Khi một bên từ chối giao kết hoặc thực hiện hợp đồng, việc xử lý tài sản đặt cọc thực hiện theo thỏa thuận và điều luật này.</p>'+
 '<ul class="steps"><li>Ghi rõ thửa đất, số Giấy chứng nhận, giá chuyển nhượng và thời hạn ký hợp đồng.</li><li>Ghi thỏa thuận nếu phát hiện thửa bị quy hoạch, lộ giới, thế chấp hoặc tranh chấp.</li><li>Giữ chứng từ chuyển tiền và bản giấy đặt cọc có chữ ký của các bên.</li></ul></section>'+
 '<section class="card" id="bai-san-pham"><h2>Chọn hỗ trợ phù hợp</h2><div class="grid grid3">'+
 cardFeature("Tra cứu trả phí","Từ 99.000 đ/lượt, hoặc chọn gói nhiều lượt.","bang-gia","Xem bảng giá")+
 cardFeature("Sổ Đỏ Pro","Tạo hồ sơ định vị từ sổ đỏ. Liên hệ để nhận báo giá.","so-do-pro","Mở Sổ Đỏ Pro")+
 cardFeature("Luật sư tư vấn pháp lý từng thửa","Chuyên gia 1–1: 1.000.000 đ. Trọn gói có Luật sư: 3.000.000 đ/thửa.","luat-su/lvs","Đặt lịch tư vấn")+'</div></section>'+
 '<section id="bai-hoi-dap"><h2>Câu hỏi thường gặp</h2>'+
 fold("Sổ đỏ có cho biết đất không nằm trong quy hoạch không?","<p>Không. Cần đối chiếu thêm quy hoạch và quyết định áp dụng tại thời điểm giao dịch.</p>")+
 fold("Có thể dùng giá ước tính để quyết định giá mua không?","<p>Giá ước tính chỉ để tham khảo. Anh/chị nên so sánh thêm hiện trạng, giấy tờ và giao dịch tương tự.</p>")+
 fold("Khi nào nên nhờ luật sư?","<p>Nên hỏi luật sư trước khi đặt cọc nếu phát hiện tranh chấp, thế chấp, chênh lệch diện tích hoặc thông tin quy hoạch chưa rõ.</p>")+'</section>'+
 '<section><h2>Đọc tiếp</h2><div class="list">'+
 '<a class="row" href="https://gnha.vn/tin-tuc/du-dien-tich-toi-thieu-da-chac-tach-thua-duoc-chua" target="_blank" rel="noopener">Đủ diện tích tối thiểu đã chắc tách thửa được chưa?</a>'+
 '<a class="row" href="https://gnha.vn/tin-tuc/hoi-dap-kiem-tra-the-chap-so-do" target="_blank" rel="noopener">Kiểm tra thế chấp sổ đỏ trước khi đặt cọc</a>'+
 '<a class="row" href="#/free">Xem miễn phí quyết định quy hoạch, bản đồ QHPK và bảng giá đất</a></div></section>'+
 '<div class="byline"><div class="avatar">LS</div><div><b>ThS. LS Phan Quang Thắng</b><br>Cùng đội ngũ Luật sư Gnhà và Văn phòng Luật sư Lại Thị Lệ Thanh hỗ trợ kiểm tra pháp lý nhà đất.</div></div>'+
 '</article>',"","narrow");
}

function soDoAutoPage(p){
 return page("Sổ Đỏ Pro",'<p>Tải sổ đỏ một lần. Gnhà tự động gom vị trí, tọa độ và hình ảnh thành một hồ sơ để Anh/chị đối chiếu.</p>'+
 '<div class="card upload-card"><label for="certificate" class="upload-zone"><span class="pathicon">'+ic("file")+'</span><b>Tải ảnh hoặc PDF sổ đỏ</b><span>Chọn tệp trên điện thoại hoặc máy tính</span></label>'+
 '<input type="file" id="certificate" accept="image/*,application/pdf" aria-label="Tải ảnh hoặc PDF sổ đỏ">'+
 '<div class="toolbar"><span class="muted">Tệp chỉ xử lý trên thiết bị trong bản thử.</span>'+btn("sodo-demo","Dùng sổ đỏ mẫu","btn primary")+'</div>'+
 '<div id="certificate-error" class="error" role="alert"></div></div>'+
 '<div id="sodo-progress" class="card" hidden aria-live="polite"></div>'+
 '<div id="sodo-result" hidden><div class="toolbar" style="margin-top:20px"><h2 style="margin:0">Hồ sơ thửa đất</h2>'+sampleTag+'</div>'+
 '<p class="note">Đây là quy trình minh họa bằng thửa mẫu '+esc(p.name)+'. Bản thử chưa đọc nội dung tệp Anh/chị tải lên.</p>'+
 visualHTML()+statsHTML(p)+
 '<div class="card"><h2>Thông tin đã gom</h2>'+table([
 ["Địa chỉ hiện tại",p.addr],
 ["Địa chỉ cũ",p.old||"Chưa có dữ liệu"],
 ["Tọa độ VN2000 (số mẫu)",p.vn?"X "+num(p.vn[0])+" / Y "+num(p.vn[1]):"Chưa có dữ liệu"],
 ["Kinh tuyến trục (số mẫu)",p.ktt?num(p.ktt)+"°":"Chưa có dữ liệu"],
 ["Ảnh hiện trạng",p.photos&&p.photos.length?"Đã gắn ảnh thật":"Chưa có dữ liệu"],
 ["Quyết định quy hoạch, QHPK, bảng giá","Kho tài liệu chung: miễn phí. Thông tin riêng của thửa: mở theo gói tra cứu"]
 ])+
 '<div id="certificate-view"></div>'+
 '<label class="check" style="margin-top:16px"><input type="checkbox" id="sodo-confirm"> Tôi đã đối chiếu thông tin với sổ đỏ</label>'+
 '<div class="actions">'+btn("print","In / lưu hồ sơ PDF","btn primary")+link("free","Xem bộ giá trị miễn phí")+link("luat-su/"+encodeURIComponent(p.id),"Nhờ luật sư kiểm tra")+'</div></div></div>'+
 '<section style="margin-top:20px" class="card"><h3>Dịch vụ lập và kiểm tra hồ sơ Sổ Đỏ Pro</h3><p>Liên hệ Gnhà để nhận báo giá.</p>'+contacts+'</section>',"sodo");
}

async function runSodo(file,demo=false){
 const err=$("#certificate-error"),progress=$("#sodo-progress"),result=$("#sodo-result");
 if(!progress||!result)return;
 err.textContent="";
 if(!demo){
   if(!file)return;
   if(!(file.type.startsWith("image/")||file.type==="application/pdf")){err.textContent="Tệp chưa đúng định dạng. Vui lòng chọn ảnh hoặc PDF của sổ đỏ.";return;}
   if(file.size>15*1024*1024){err.textContent="Tệp lớn hơn 15 MB. Vui lòng chọn tệp nhỏ hơn.";return;}
 }
 token++;
 if(k3){try{k3.state.map.remove()}catch{}k3=null}
 if(lmap){try{lmap.remove()}catch{}lmap=null}
 const my=token;
 result.hidden=true;progress.hidden=false;
 const steps=["Nhận và kiểm tra tệp","Xác định vị trí thửa","Đối chiếu địa chỉ cũ và mới","Dựng 3D và gom hình ảnh","Chuẩn bị định giá tự động","Hoàn thành hồ sơ"];
 for(let i=0;i<steps.length;i++){
   if(my!==token)return;
   progress.innerHTML='<h2>Đang tạo hồ sơ…</h2><ol class="process">'+steps.map((s,j)=>'<li class="'+(j<i?"done":j===i?"running":"")+'"><span>'+(j<i?"✓":j+1)+'</span>'+s+'</li>').join("")+'</ol>';
   await new Promise(r=>setTimeout(r,250));
 }
 if(my!==token)return;
 progress.innerHTML='<h2 style="margin:0">Đã tạo hồ sơ minh họa</h2>';
 result.hidden=false;
 const view=$("#certificate-view");
 if(demo)view.innerHTML=fold("Ảnh sổ đỏ mẫu",'<img class="doc" src="img/so-mau.jpg" alt="Sổ đỏ mẫu">');
 else if(file.type.startsWith("image/"))view.innerHTML=fold("Tệp Anh/chị đã tải lên",'<img class="doc" alt="Ảnh sổ đỏ đã tải lên" src="'+URL.createObjectURL(file)+'">');
 else view.innerHTML='<p class="note" style="margin-top:12px">Đã nhận tệp PDF: '+esc(file.name)+'</p>';
 mode="3d";photo=0;setMode("3d");mountVisual(active,my);
 progress.scrollIntoView({behavior:"smooth",block:"start"});
}

function bookingPage(p){
 const today=new Date();const local=new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().slice(0,10);
 return page("Luật sư tư vấn pháp lý từng thửa",'<p>Đặt lịch để luật sư xem giấy tờ và giải đáp những vấn đề pháp lý của đúng thửa đất trước khi Anh/chị đặt cọc.</p>'+
 '<div class="byline"><div class="avatar">LS</div><div><b>ThS. LS Phan Quang Thắng</b><br>Thạc sĩ, Luật sư – Chủ tịch HĐQT<br>Văn phòng Luật sư Lại Thị Lệ Thanh đồng hành cùng Gnhà</div></div>'+
 visualHTML()+statsHTML(p)+
 '<div class="card"><h2>Đặt lịch tư vấn</h2><form data-form="booking">'+
 '<fieldset class="plain"><legend><b>Chọn dịch vụ</b></legend>'+
 option("booking-service","expert","Chuyên gia 1–1 – 1.000.000 đ","Trao đổi trực tiếp về giấy tờ và rủi ro của thửa đất.",true)+
 option("booking-service","full","Trọn gói có Luật sư – 3.000.000 đ/thửa","Kiểm tra quy hoạch, định giá, giá khai thuế, giá Nhà nước, xây dựng và hạn chế pháp lý.",false)+
 '</fieldset>'+parcelsSelect(p)+
 '<div class="grid2"><label>Họ và tên<input name="customer" autocomplete="name" maxlength="80" required></label>'+
 '<label>Số điện thoại<input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="0912 345 678" required></label></div>'+
 '<div class="grid2"><label>Ngày hẹn<input type="date" name="date" min="'+local+'" value="'+local+'" required></label>'+
 '<label>Giờ mong muốn<select name="time"><option>08:30</option><option>09:30</option><option>10:30</option><option>14:00</option><option>15:00</option><option>16:00</option></select></label></div>'+
 '<label>Hình thức<select name="method"><option>Trực tiếp tại văn phòng</option><option>Gọi điện thoại</option><option>Gọi video qua Zalo</option></select></label>'+
 '<label>Vấn đề cần tư vấn<textarea name="message" maxlength="1500" required placeholder="Ví dụ: Tôi chuẩn bị đặt cọc và muốn kiểm tra quy hoạch, lộ giới của thửa đất."></textarea></label>'+
 '<label>Giấy tờ kèm theo (không bắt buộc)<input type="file" name="attachment" accept="image/*,application/pdf" multiple></label>'+
 '<label class="check"><input type="checkbox" name="agree" required> Đồng ý lưu lịch hẹn trên thiết bị để thử bản mẫu.</label>'+
 '<div class="error form-error" role="alert"></div><button class="btn primary full" type="submit">Đặt lịch tư vấn mô phỏng</button></form>'+contacts+'</div>'+
 fold("Nên chuẩn bị gì trước buổi tư vấn?","<ul class='steps'><li>Giấy chứng nhận quyền sử dụng đất hoặc giấy tờ hiện có.</li><li>Dự thảo giấy đặt cọc hoặc hợp đồng, nếu đã nhận.</li><li>Các câu hỏi về quy hoạch, lộ giới, tranh chấp hoặc thủ tục.</li></ul>",true),"legal","narrow");
}

packagesPage=packagesPageV2;
listingPage=listingPageV2;
sodoPage=soDoAutoPage;
lawyerPage=bookingPage;

document.addEventListener("click",e=>{
 const b=e.target.closest("[data-action]");if(!b)return;
 if(b.dataset.action==="sodo-demo")runSodo(null,true);
 if(b.dataset.action==="scroll"){const t=document.getElementById(b.dataset.arg);if(t)t.scrollIntoView({behavior:"smooth",block:"start"});}
});
document.addEventListener("change",e=>{
 if(e.target.id==="certificate")runSodo(e.target.files[0],false);
});
document.addEventListener("submit",async e=>{
 const f=e.target;if(f.dataset.form!=="booking")return;
 e.preventDefault();
 const d=new FormData(f),err=f.querySelector(".form-error");
 const ph=String(d.get("phone")||"").replace(/[ .-]/g,"");
 if(!String(d.get("customer")||"").trim()){err.textContent="Vui lòng nhập họ và tên.";return;}
 if(!/^(0|\+84)\d{9,10}$/.test(ph)){err.textContent="Số điện thoại chưa đúng. Hãy nhập lại số gồm 10 chữ số, ví dụ 0912345678.";return;}
 const date=String(d.get("date")||"");
 if(!date||date<f.elements.namedItem("date").min){err.textContent="Vui lòng chọn hôm nay hoặc một ngày sau đó.";return;}
 const p=await loadParcel(String(d.get("parcel")));
 const service=packs[String(d.get("booking-service"))];
 saved.consult.push({kind:"Đặt lịch luật sư",parcel:p.id});persist();
 modal("Đã ghi nhận lịch hẹn mô phỏng",table([
 ["Dịch vụ",service.name],
 ["Giá",money(service.price)],
 ["Thửa đất",p.name],
 ["Thời gian",String(d.get("time"))+" · "+date.split("-").reverse().join("/")],
 ["Hình thức",String(d.get("method"))]
 ])+'<p class="note">Lịch hẹn chưa được gửi đến Gnhà và chưa thu tiền. Để đặt lịch thực tế, Anh/chị gọi '+phone+'.</p>'+contacts);
});

async function render(){
 closeModal();cleanup();
 const my=token;
 const raw=location.hash.replace(/^#\/?/,"")||"home";
 const [path,qs]=raw.split("?");
 const parts=path.split("/");
 const aliases={"bang-gia":"packages","tin-3d":"listing","so-do-pro":"sodo","luat-su":"lawyer"};
 if(aliases[parts[0]]){parts[0]=aliases[parts[0]];if(parts[0]==="listing"&&!parts[1])parts.push("lvs");}
 const [name,...rest]=parts;
 route={name,id:decodeURIComponent(rest.join("/")),query:new URLSearchParams(qs||"")};
 active=null;
 try{
 let html="",visual=false;
 if(name==="home")html=home();
 else if(name==="search"){
   if(route.query.has("q"))searchTab="address";
   html=searchPage();
 }
 else if(name==="map"){if(["lvs","kb","hv","ln","dl"].includes(route.id))region=route.id;html=mapPage()}
 else if(name==="parcel"){active=await loadParcel(route.id||"lvs");mode="3d";photo=0;region=active.xa||active.id;html=parcelPage(active);visual=true}
 else if(name==="packages")html=packagesPage();
 else if(name==="sodo"){active=await loadParcel(route.id||"lvs");mode="3d";photo=0;html=sodoPage(active);visual=false}
 else if(name==="bundle"){active=await loadParcel(route.id||"lvs");html=bundlePage(active)}
 else if(name==="lawyer"){active=await loadParcel(route.id||"lvs");mode="3d";photo=0;html=lawyerPage(active);visual=true}
 else if(name==="post")html=postPage();
 else if(name==="listings")html=page("Nhà đất chính chủ",'<div class="toolbar"><p style="margin:0">Tin mua bán và cho thuê gắn với từng thửa đất.</p>'+link("post","＋ Đăng tin 3D","btn primary")+'</div><div class="grid grid3">'+allListings().map(listingCard).join("")+'</div>',"listing");
 else if(name==="listing"){
   const l=allListings().find(x=>x.id===route.id);if(!l)throw new Error("Không tìm thấy tin đăng");
   if(l.sample||l.parcel){active=await loadParcel(l.parcel||l.id);visual=true;mode="3d";photo=0}
   html=listingPage(l,active);
 }
 else if(name==="service"){
   const s=services[Number(route.id)];if(!s)throw new Error("Không tìm thấy dịch vụ");
   html=page(esc(s[0]),'<div class="card"><p>'+esc(s[1])+'</p>'+consultForm(s[0],samples[0])+contacts+'</div>',"legal","narrow");
 }
 else if(name==="free")html=page("Bộ giá trị miễn phí",'<div class="freeword">MIỄN PHÍ</div><p>Bộ giá trị Gnhà miễn phí gồm quyết định quy hoạch, bản đồ quy hoạch phân khu (QHPK), bảng giá đất, bản đồ quy hoạch 63 tỉnh và tra cứu hành chính. Có thể tìm theo tên cũ và tên mới sau sáp nhập.</p>'+freeCards()+'<div class="actions" style="margin-top:20px"><a class="btn primary" href="https://gnha.vn/kho-ban-do-quy-hoach" target="_blank" rel="noopener">Vào kho bản đồ 63 tỉnh</a>'+link("map/"+region,"Mở bản đồ Gnhà")+link("search","Tra cứu hành chính: địa chỉ cũ và mới")+'</div><p class="note">Tài liệu bên trên là mẫu để xem thử. Thông tin chi tiết của từng thửa được cung cấp theo gói tra cứu.</p>',"free");
 else if(name==="bai-viet"){active=await loadParcel(route.id||"lvs");mode="3d";photo=0;html=articlePage(active);visual=true}
 else if(name==="account")html=accountPage();
 else throw new Error("Không tìm thấy trang");
 if(my!==token)return;
 $("#app").innerHTML='<div class="sample-notice"><div class="wrap">Bản mẫu Gnhà v2 · Các thông tin thửa đất, định giá và tin đăng hiển thị là <b>số mẫu</b>. Giá gói dịch vụ là giá Gnhà hiện hành.</div></div>'+html;navigation();
 const titles={"packages":"bang-gia"};
 document.title=(name==="home"?"Gnhà – Tra cứu pháp lý nhà đất trước khi đặt cọc":($("h1")?.textContent||"Gnhà")+" – Gnhà");
 window.scrollTo({top:0,behavior:"instant"});
 if(name==="search"){searchFields();if(route.query.get("q"))showSearchResults(route.query.get("q"))}
 if(visual){
   const p=active;setMode("3d");mountVisual(p,my);
   if(name==="parcel")renderPaid(my).catch(e=>{if(my===token)$("#paid-results").innerHTML='<p class="error">Không tải được kết quả. Vui lòng thử lại.</p>'});
 }
 if(name==="bundle"){
   const p=active;
   if(opened(p.id,"qh")){
     const d=await paidData(p);if(my!==token)return;
     $("#bundle-data").innerHTML=fold("Quy hoạch đã mở của thửa",table([["Quyết định",d.qd||"Chưa có dữ liệu"],["Loại đất",(d.parts||[]).map(x=>x.n||"Chưa phân loại").join("; ")||"Chưa có dữ liệu"]]),true);
   }else $("#bundle-data").innerHTML='<div class="unlock"><h3>Thông tin riêng của thửa đang được khóa</h3><p>Mở khóa để xem quy hoạch, lộ giới và quyết định áp dụng.</p>'+btn("unlock","Mở khóa thông tin thửa đất","btn primary full",p.id)+'</div>';
 }
 if(name==="home"){
   const footerEl=$("#app footer");
   if(footerEl){const old=footerEl.innerHTML;footerEl.innerHTML='<div class="wrap">'+old+'</div>'}
 }
 }catch(e){
   if(my!==token)return;
   console.error(e);
   $("#app").innerHTML=page("Chưa mở được trang",'<p>'+esc(e.message)+'</p>'+link("home","Về trang chủ","btn primary"));
   navigation();
 }
}
function showSearchResults(q){
 const matches=matchSearch(q);
 $("#search-results").innerHTML='<h2>Kết quả tìm kiếm</h2><div class="list">'+suggestionHTML(q)+'</div>';
 if(!matches.length)$("#search-error").textContent="Hãy nhập lại địa chỉ, tên xã hoặc tên dịch vụ ngắn hơn.";
}
window.addEventListener("message",e=>{
 const f=$("#gnha-map");
 if(e.origin!==location.origin||!f||e.source!==f.contentWindow||!e.data||!e.data.gnhaMap)return;
 const d=e.data;
 if(d.type==="ready"){
   mapReady=true;sendMap("overlay",{value:overlay});sendMap("planning",{value:planning});sendMap("opacity",{value:opacity/100});
 }
 if(d.type==="parcel")go("parcel/"+encodeURIComponent(d.id));
 if(d.type==="message")toast(d.text);
 if(d.type==="loading"){const el=$("#map-loading");if(el)el.hidden=!d.loading;}
 if(d.type==="area")modal("Thông tin khu vực",'<p>Đây là lớp quy hoạch tổng quan. Chọn thửa đất để xem thông tin chi tiết.</p>'+parcelLinks());
 if(d.type==="group"){
   modal("Các vị trí gần nhau",'<div class="list">'+d.items.map((id,i)=>{const s=samples.find(x=>x.id===id);return '<a class="row" href="#/parcel/'+encodeURIComponent(id)+'">'+esc(s?s.name:"Thửa đất "+(i+1)+" · "+regionName(id.split(":")[0]))+'</a>'}).join("")+'</div>');
 }
});
document.addEventListener("input",e=>{
 if(e.target.matches('[data-form=search] input')){
   const box=e.target.closest(".search").querySelector(".suggest");
   box.hidden=!e.target.value.trim();
   if(!box.hidden)box.innerHTML=suggestionHTML(e.target.value);
 }
 if(e.target.dataset.map==="opacity"){
   opacity=Number(e.target.value);$("#opacity-value").textContent=opacity+"%";sendMap("opacity",{value:opacity/100});
 }
});
document.addEventListener("change",e=>{
 const t=e.target,k=t.dataset.map;if(!k)return;
 if(k==="region"){region=t.value;sendMap("show",{key:region})}
 if(k==="overlay"){overlay=t.value;sendMap("overlay",{value:overlay})}
 if(k==="planning"){planning=t.checked;sendMap("planning",{value:planning})}
});
document.addEventListener("click",e=>{
 if(!e.target.closest(".search"))$$(".suggest").forEach(x=>x.hidden=true);
 const a=e.target.closest("a[href^='#/']");if(a)closeModal();
 const b=e.target.closest("[data-action]");if(!b)return;
 const action=b.dataset.action,arg=b.dataset.arg;
 if(action==="close")closeModal();
 if(action==="all")allServices();
 if(action==="guide"){const g=guides[arg];if(g)modal("Hướng dẫn: "+g[0],'<ol class="steps">'+g[1].map(x=>"<li>"+x+"</li>").join("")+"</ol>"+btn("close","Đã hiểu","btn primary full"))}
 if(action==="keyword"){
   const dest={"Tra quy hoạch":"search","Trường Sa":"parcel/lvs","Tách thửa":"service/9","Sổ đỏ":"sodo"};
   go(dest[arg]||"search");
 }
 if(action==="back"){if(history.length>1&&visited>1)history.back();else go("home")}
 if(action==="exit")go("home");
 if(action==="banner"){bannerIndex=(bannerIndex+Number(arg)+banners.length)%banners.length;$("#banner").innerHTML=bannerHTML()}
 if(action==="tab"){searchTab=arg;$$("#search-fields").forEach(()=>{});$$("[data-action=tab]").forEach(x=>{x.classList.toggle("active",x.dataset.arg===arg);x.setAttribute("aria-selected",String(x.dataset.arg===arg))});searchFields()}
 if(action==="samplevn"){const f=b.closest("form");f.elements.x.value="1193254.92";f.elements.y.value="601081.03"}
 if(action==="mode")setMode(arg);
 if(action==="photo"){photo=Number(arg);setMode("photo")}
 if(action==="zoom")sendMap("zoom",{value:Number(arg)});
 if(action==="locate")sendMap("locate");
 if(action==="sheet"){const s=$("#map-sheet");s.classList.toggle("collapsed");b.textContent=s.classList.contains("collapsed")?"Mở rộng ↓":"Thu gọn ↑"}
 if(action==="locate-map"&&active)go("map/"+(active.xa||active.id));
 if(action==="unlock")checkout("");
 if(action==="buy")checkout(arg);
 if(action==="confirm-service"){
   if(arg==="member")saved.member=true;
   saved.services.push({kind:arg,parcel:active?active.id:null});persist();
   modal("Đã ghi nhận mô phỏng",'<p>'+packs[arg].name+' đã được lưu trong phiên thử nghiệm. Không có khoản tiền nào được thu.</p>'+btn("close","Đóng","btn primary full"));
 }
 if(action==="print")window.print();
 if(action==="consult")modal("Đăng ký nhận tư vấn",consultForm(route.name==="sodo"?"Sổ đỏ Pro":"Bộ tài liệu theo thửa",active||samples[0]));
 if(action==="owner")modal("Nhờ Gnhà liên hệ chính chủ",consultForm("Liên hệ chính chủ",active||samples[0]));
 if(action==="reset"){saved={credits:0,member:false,open:{},services:[],consult:[]};posts=[];persist();render();toast("Đã đặt lại dữ liệu thử nghiệm.")}
});
$("#modal").addEventListener("click",e=>{if(e.target===$("#modal"))closeModal()});
document.addEventListener("submit",async e=>{
 const f=e.target;
 if(f.id==="checkout"){
   e.preventDefault();
   try{
     const p=await loadParcel($("#buy-parcel").value);
     const k=f.elements.namedItem('buy-pack').value,item=f.elements.namedItem('buy-item').value;
     const open=saved.open[p.id]||[];
     if(k!=="full"){
       if(!item||open.includes(item))throw new Error("Hãy chọn một mục thông tin chưa mở hoặc chọn thửa khác.");
       if(k==="credit"){if(saved.credits<1)throw new Error("Không còn lượt tra cứu.");saved.credits--}
       if(packs[k]&&packs[k].credits>1)saved.credits+=packs[k].credits-1;
       open.push(item);
     }else{
       Object.keys(items).forEach(i=>{if(!open.includes(i))open.push(i)});
     }
     saved.open[p.id]=open;persist();closeModal();
     toast("Đã mở khóa mô phỏng.");
     if(route.name==="parcel"&&active&&active.id===p.id){
       await renderPaid();if(mode==="2d"||mode==="sat")setMode(mode);
       $("#paid-results").scrollIntoView({behavior:"smooth",block:"start"});
     }else go("parcel/"+encodeURIComponent(p.id));
   }catch(err){$("#checkout-error").textContent=err.message}
   return;
 }
 const type=f.dataset.form;if(!type)return;
 e.preventDefault();
 const d=new FormData(f);
 if(type==="search"){
   const q=String(d.get("q")||"").trim();
   if(q)go("search?q="+encodeURIComponent(q));else go("search");
 }
 if(type==="lookup"){
   const err=$("#search-error");err.textContent="";
   if(searchTab==="address"){
     const q=String(d.get("q")||"").trim();
     const parcel=samples.find(s=>norm(s.name)===norm(q));
     if(parcel)go("parcel/"+parcel.id);else showSearchResults(q);
   }
   if(searchTab==="number"){
     const s=samples.find(x=>x.ma===d.get("province")&&x.to===String(d.get("to")).trim()&&x.thua===String(d.get("thua")).trim());
     if(s)go("parcel/"+s.id);else err.textContent="Không tìm thấy tờ/thửa này trong dữ liệu mẫu. Hãy kiểm tra tỉnh, số tờ và số thửa rồi nhập lại.";
   }
   if(searchTab==="vn"){
     const parse=v=>{const s=String(v||"").trim().replace(",",".");return /^\d+(\.\d+)?$/.test(s)?Number(s):NaN};
     const x=parse(d.get("x")),y=parse(d.get("y"));
     if(!Number.isFinite(x)||!Number.isFinite(y)){err.textContent="Tọa độ X và Y phải là số. Hãy nhập lại tọa độ trên sổ đỏ.";return}
     const s=samples.find(s=>s.vn&&Math.hypot(s.vn[0]-x,s.vn[1]-y)<=20);
     if(s)go("parcel/"+s.id);else err.textContent="Không tìm thấy thửa mẫu trong phạm vi 20 m quanh tọa độ này. Hãy kiểm tra lại X và Y.";
   }
   if(searchTab==="image"){
     const file=f.elements.image.files[0];
     if(!file||!file.type.startsWith("image/")){err.textContent="Vui lòng chọn một tệp hình ảnh.";return}
     modal("Đối chiếu ảnh với thửa đất",'<p>Bản mẫu chưa tự nhận diện ảnh. Chọn thửa phù hợp với thông tin trên ảnh.</p>'+parcelLinks());
   }
 }
 if(type==="sodo")go("sodo/"+encodeURIComponent(d.get("parcel")));
 if(type==="consult"){
   const ph=String(d.get("phone")||"").replace(/[ .-]/g,"");
   if(!/^(0|\+84)\d{9,10}$/.test(ph)){f.querySelector(".form-error").textContent="Số điện thoại chưa đúng. Hãy nhập lại số gồm 10 chữ số, ví dụ 0912345678.";return}
   saved.consult.push({kind:d.get("kind"),parcel:d.get("parcel")});persist();
   modal("Đã lưu yêu cầu mô phỏng",'<p>Yêu cầu được ghi nhận trong phiên thử nghiệm. Thông tin chưa được gửi đến Gnhà. Để được hỗ trợ thực tế, Anh/chị gọi '+phone+'.</p>'+contacts);
 }
 if(type==="post"){
   const p=await loadParcel(d.get("parcel"));
   const id="local-"+Date.now();
   posts.unshift({id,parcel:p.id,local:true,title:String(d.get("title")).trim(),place:p.addr,price:String(d.get("price")).trim(),area:p.area!=null?num(p.area)+" m²":"Chưa có dữ liệu",specs:[String(d.get("type"))],desc:String(d.get("desc")).trim(),img:p.photos.length?p.photos[0][0]:""});
   persist();go("listing/"+id);
 }
});
let visited=0;
window.addEventListener("hashchange",()=>{visited++;render()});
Promise.all([get("data/mau.json"),get("data/bang_mau_tt16_sang.json")]).then(([s,p])=>{samples=s;palette=p;visited=1;render()}).catch(()=>{$("#app").innerHTML='<div class="wrap page"><h1>Chưa tải được Gnhà</h1><p>Vui lòng tải lại trang.</p></div>'});
})();
