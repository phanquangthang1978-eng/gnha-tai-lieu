# Hướng dẫn gắn lớp «Nguy cơ ngập» vào Sổ đỏ Pro

Chưa sửa `cong-cu.html`. Các bước dưới đây để người phụ trách gắn khi được duyệt.

1. Chép `lib/gnha-ngap.js` và cả thư mục `data/` vào cạnh trang Sổ đỏ Pro, giữ nguyên vị trí tương đối `../data/` so với `lib/`. Nếu đặt khác, gọi `GnhaNgap.cauHinh({ dataBase: "<đường dẫn>/data/" })` trước.
2. Nạp thư viện: `<script src="ngap/lib/gnha-ngap.js"></script>`. Dữ liệu điểm ngập, triều, cao độ và bản đồ nguy cơ được nạp tự động khi gọi lần đầu (cao độ ~4,1 MB, chỉ tải khi người dùng xem nguy cơ ngập).
3. Khi người dùng chọn thửa:
   ```js
   GnhaNgap.kiemTra(parcelGeoJSON /*, { caoDoNenM: cotNenDoThucTe }*/).then(function (kq) {
     GnhaNgap.renderThe(document.getElementById("ngapThe"), kq);   // kết quả tra cứu
     GnhaNgap.renderGon(document.getElementById("ngapGon"), kq);   // tin đăng 3D / hồ sơ đăng tin
   });
   ```
4. **Tin đăng 3D / hồ sơ đăng tin**: đặt huy hiệu gọn (`renderGon`) cạnh phần quy hoạch. Huy hiệu cùng màu xanh/vàng/đỏ với thẻ; chạm vào mở thẻ đầy đủ ngay bên dưới.
5. **PDF báo cáo và hồ sơ ngân hàng**: dùng thẻ đầy đủ, dạng tĩnh:
   ```js
   var html = GnhaNgap.htmlThe(kq, { pdf: true });
   ```
   Không dùng huy hiệu gọn trong PDF.
6. Nếu hồ sơ có cốt nền đo thực tế, truyền `caoDoNenM` (mét); sai số khi đó là ±30 cm thay vì ±3 m.
7. Ngoài TP.HCM (gồm Bình Dương, Bà Rịa – Vũng Tàu cũ) chưa có điểm ngập; kết quả chỉ dựa vào cao độ và bản đồ toàn cầu, cần ghi rõ.

Mọi đầu ra đã có dòng «Ước tính tham khảo, độ ngập thực tế phụ thuộc cốt nền từng căn» và danh sách nguồn.
