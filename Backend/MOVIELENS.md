# MovieLens 100K — lọc cộng tác

Trang `Frontend/movielens.html` chạy độc lập bằng HTTP, không cần MySQL hay API key. Trang chủ có liên kết **Gợi ý MovieLens**. Chọn người dùng mẫu hoặc chấm phim trong hồ sơ riêng, rồi bấm **Gợi ý phim**. Điểm tự chấm giữ trong bộ nhớ của phiên trang; không gửi lên server.

## Chuẩn bị dữ liệu

1. Tải [ml-100k.zip từ GroupLens](https://grouplens.org/datasets/movielens/100k/).
2. Giải nén thành `Backend/data/ml-100k/` (bên trong có `u.data`, `u.item`, `README`).
3. Từ thư mục gốc chạy `npm run movielens:import`.
4. Mở `Frontend` bằng HTTP server, ví dụ `python -m http.server 8080 --directory Frontend`, truy cập `http://localhost:8080/movielens.html`.

Lệnh import kiểm tra 100.000 đánh giá, 943 người dùng, 1.682 phim; đọc tên phim bằng Latin-1 và xuất JSON dùng trực tiếp trên trình duyệt. Không nhập thông tin nhân khẩu học. File dữ liệu gốc và JSON được bỏ qua trong Git; khi chuyển máy cần nhập lại. Không tải dữ liệu mẫu giả nếu chưa có dữ liệu thật.

## Thuật toán

`Frontend/movielens-cf.js` thực hiện User-based Collaborative Filtering:

- Ma trận thưa user–item, điểm 1–5; ô trống không coi là điểm 0.
- Pearson trên các phim cùng chấm, tối thiểu 3 phim; nhân `n/(n+10)` để giảm ảnh hưởng của mẫu ít phim.
- Lấy tối đa 40 hàng xóm tương quan dương, loại chính người dùng đang thử.
- Dự đoán `mean(u) + sum(sim(u,v) * (r(v,i) - mean(v))) / sum(sim(u,v))`, giới hạn 1–5.
- Chỉ giữ phim có ít nhất 3 hàng xóm chấm; loại toàn bộ phim người dùng đã chấm, sắp xếp điểm dự đoán giảm dần.
- Hồ sơ ít điểm, điểm hằng hoặc không đủ hàng xóm trả về thông báo thiếu dữ liệu. Không dùng thể loại để giả làm lọc cộng tác.

Đây là demo gợi ý, chưa phải báo cáo đánh giá chất lượng mô hình. Muốn báo cáo MAE/RMSE cần huấn luyện bằng `u1.base` và đánh giá riêng `u1.test`, không dùng toàn bộ `u.data` để vừa học vừa đo. Kiểm tra thuật toán: `npm run test:movielens`.

MovieLens sử dụng mã phim riêng, không ghép trực tiếp với slug LauPhim. Dữ liệu chủ yếu là phim trước năm 1998; trang này hiển thị tên phim và điểm dự đoán, không cung cấp liên kết phát phim từ mã MovieLens.

## Nguồn và điều kiện sử dụng

GroupLens Research, University of Minnesota: https://grouplens.org/datasets/movielens/100k/ . Đọc `README` đi kèm: dữ liệu dành cho nghiên cứu; phân phối lại và sử dụng thương mại cần sự cho phép riêng. Không đưa dữ liệu vào Git hoặc bản phát hành công khai khi chưa có quyền.

Trích dẫn trong báo cáo: F. Maxwell Harper and Joseph A. Konstan. 2015. *The MovieLens Datasets: History and Context*. ACM Transactions on Interactive Intelligent Systems 5(4), Article 19. https://doi.org/10.1145/2827872
