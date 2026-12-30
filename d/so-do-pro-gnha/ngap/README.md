# Lớp «Nguy cơ ngập» – Gnhà Sổ đỏ Pro (bản thử, TP.HCM)

Mọi kết quả đều ghi: **Ước tính tham khảo, độ ngập thực tế phụ thuộc cốt nền từng căn.**

## Thành phần
- `lib/gnha-ngap.js` – thư viện, không phụ thuộc thư viện ngoài.
  - `GnhaNgap.kiemTra(geojsonParcel[, {caoDoNenM}])` → Promise kết quả (mức xanh/vàng/đỏ, ngập mưa, ngập triều, bản đồ toàn cầu, nguồn).
  - `GnhaNgap.renderThe(el, ketQua)` – thẻ đầy đủ «Nguy cơ ngập» có hình mực nước triều lên xuống và nút «Dừng lên xuống».
  - `GnhaNgap.renderGon(el, ketQua)` – huy hiệu gọn cho tin đăng 3D / hồ sơ đăng tin, chạm để mở thẻ đầy đủ.
  - `GnhaNgap.htmlThe(ketQua, {pdf:true})` – HTML tĩnh cho PDF báo cáo / hồ sơ ngân hàng (không có nút, nước vẽ ở mức đỉnh triều).
  - `GnhaNgap.htmlGon(ketQua)`, `GnhaNgap.taiDuLieu()`, `GnhaNgap.cauHinh({dataBase})`.
- `data/` – điểm/tuyến ngập (134), đỉnh triều, cao độ SRTM 30 m dạng PNG (~4,1 MB), bản đồ nguy cơ WRI Aqueduct dạng PNG (~21 KB).
- `index.html` – trang thử với 3 thửa mẫu.
- `HUONG_DAN_GAN.md` – cách gắn vào Sổ đỏ Pro (chưa sửa cong-cu.html).

## Quy tắc kết luận
- **Đỏ «Thường xuyên ngập»**: thửa nằm trong hoặc sát (≤ 50 m) điểm/tuyến ngập do mưa hoặc do triều đã công bố.
- **Vàng «Có nguy cơ ngập»**: có điểm/tuyến đã công bố trong 300 m; hoặc nền không cao hơn đỉnh triều quá sai số; hoặc bản đồ toàn cầu có ngập.
- **Xanh «Không có nguy cơ ngập»**: không có điều nào ở trên.
- Sai số so với đỉnh triều: ±3 m khi dùng SRTM; ±30 cm khi bên gọi truyền `caoDoNenM` (cốt nền đo thực tế).

## Nguồn
| Dữ liệu | Nguồn | Giấy phép |
|---|---|---|
| 83 điểm ngập do mưa, 39 điểm ngập do triều | Phòng CSGT TP.HCM, đăng trên Tuổi Trẻ 07/10/2026 20:32 – https://tuoitre.vn/danh-sach-122-diem-ngap-do-mua-lon-trieu-cuong-tai-tphcm-100261007160246997.htm | Danh sách công bố; chép lại tên điểm |
| 23 tuyến ngập khi triều vượt báo động (dùng 12 tuyến TP.HCM cũ) | Sở Xây dựng TP.HCM, Thanh Niên 21/11/2025 – https://thanhnien.vn/danh-sach-23-tuyen-duong-bi-ngap-nuoc-do-trieu-cuong-o-tphcm-185251120195250754.htm | Danh sách công bố |
| Vị trí điểm theo tên đường | OpenStreetMap – https://www.openstreetmap.org/copyright | ODbL 1.0 (ghi nguồn) |
| Đỉnh triều Phú An 1,78 m, 04:00 06/11/2025 | Sở NN-MT TP.HCM, họp báo 13/11/2025 – https://giaoduc.edu.vn/co-quan-chuc-nang-tp-hcm-thong-tin-ve-dot-trieu-cuong-vuot-ky-luc-thang-11/ | Tin công bố |
| Đỉnh triều Nhà Bè 1,78 m, chiều 18/10/2024 | Đài KTTV khu vực Nam Bộ, VnExpress 18/10/2024 – https://vnexpress.net/nha-dan-bi-co-lap-ngay-trieu-cuong-o-tp-hcm-cao-nhat-tu-dau-nam-4805869.html | Tin công bố |
| Báo động 3 = 1,60 m tại Nhà Bè | Bản tin triều cường 007-SG 07/01/2026 – http://kttv-nb.org.vn/attachments/article/26397/HOCM_TBTC_20260107_0900.pdf | Tin công bố |
| Tháng đỉnh triều 10–11 | Thanh Niên 28/9/2026 – https://thanhnien.vn/trieu-cuong-tphcm-chua-dat-dinh-thang-10-11-con-cao-hon-185260928223229803.htm | Tin |
| Cao độ nền | SRTM GL1 30 m (USGS), hệ EGM96 | Public domain (USGS) |
| Bản đồ nguy cơ toàn cầu | WRI Aqueduct Floods Hazard Maps v2, ~1 km – https://datasets.wri.org/datasets/aqueduct-floods-hazard-maps | CC BY (được dùng thương mại, phải ghi nguồn) |

Đã xem nhưng chưa dùng: JRC Global River Flood Hazard Maps v2.1 (không hạn chế sử dụng/phân phối, 90 m, chỉ ngập sông; máy chủ tải tạm thời không vào được); Copernicus DEM GLO-30 (miễn phí, được sao chép/phân phối/chỉnh sửa, phải ghi nguồn); FABDEM (CC BY-NC-SA 4.0 – **không dùng thương mại**, không dùng).

## Lưu ý hệ cao độ
- SRTM là mô hình bề mặt (gồm mái nhà, cây), sai số vài mét.
- Bản tin triều không ghi hệ cao độ; thường quy về Hòn Dấu, nhưng chưa kiểm được cho Phú An và Nhà Bè. Chênh EGM96 – Hòn Dấu tại TP.HCM: chưa kiểm được.
- «Đỉnh triều cường: 1,60 m» trên mô tả thẻ mẫu trùng mức báo động 3 (Nhà Bè/Phú An 1,60 m), không phải đỉnh kỷ lục 1,78 m.

## Còn thiếu
- 15/134 điểm định vị tự động chưa kiểm lại (8 mưa, 7 triều), vẽ nét đứt trên trang thử.
- Danh sách công bố không ghi mức độ riêng cho từng điểm, nên thẻ ghi «nguồn không ghi mức độ riêng cho điểm này».
- Cao độ nền lấy từ SRTM 30 m, sai số ±3 m, nên phần lớn thửa thấp ở TP.HCM ra vàng vì «chưa loại trừ được». Truyền cốt nền đo thực tế để sai số còn ±30 cm.
- Đỉnh triều năm 2025 riêng của trạm Nhà Bè: chưa kiểm được.
- Chưa dùng JRC (máy chủ tải tạm thời không vào được) và chưa thay SRTM bằng Copernicus GLO-30.

## Kế hoạch mở rộng sang các tỉnh Đồng bằng sông Cửu Long
1. Lấy danh sách điểm ngập do triều/mưa do UBND hoặc Sở Xây dựng từng tỉnh công bố (Cần Thơ, Vĩnh Long, Đồng Tháp, An Giang, Cà Mau); chỉ đưa điểm có nguồn.
2. Lấy đỉnh triều các trạm cửa sông (ví dụ Mỹ Tho, Đại Ngãi, Trần Đề, Cần Thơ) từ Đài KTTV khu vực Nam Bộ, ghi trạm, năm, hệ cao độ.
3. Cắt cao độ theo ranh tỉnh mới từ bản SRTM/Copernicus đã có trên máy; cắt WRI Aqueduct theo cửa sổ từng tỉnh (đọc theo vùng, không tải cả nước).
4. Thêm tham số tỉnh vào thư viện (`cauHinh({tinh})`) và kiểm tra 3 thửa mỗi tỉnh.
