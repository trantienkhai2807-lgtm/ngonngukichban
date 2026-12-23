# Hệ thống gợi ý sản phẩm Hybrid của SportStore

## Mục tiêu

Gợi ý sản phẩm phù hợp với sở thích và nhu cầu của khách, đồng thời xử lý được trường hợp tài khoản mới chưa có lịch sử. Mô hình chạy trong backend Express, đọc dữ liệu qua lớp lưu trữ hiện tại nên dùng được với MySQL và bộ dữ liệu JSON kiểm thử mà không cần dịch vụ hay bảng mới.

## Các phương pháp kết hợp

1. **Content-based filtering (lọc theo nội dung):** so khớp môn thể thao, danh mục, thương hiệu, từ khóa, khoảng giá và bộ lọc khách chọn. Với khách đã đăng nhập, nội dung sản phẩm còn được so với món họ từng mua, thêm vào giỏ hoặc đánh giá từ 3 sao trở lên.
2. **User-based collaborative filtering (lọc cộng tác theo người dùng):** tạo hồ sơ tương tác từ đơn hàng, giỏ hàng và đánh giá. Độ tương tự giữa hai khách dùng cosine similarity trên sản phẩm đã tương tác và các đặc trưng môn thể thao/danh mục/thương hiệu. Sản phẩm được khách gần sở thích chọn sẽ có điểm cộng; các đơn đã hủy không được tính.
3. **Popularity/trending (độ phổ biến):** tính tín hiệu từ lượng hàng trong đơn không bị hủy, lượt thêm giỏ, lượt xem gần đây và đánh giá thật; dữ liệu mới có trọng số lớn hơn dữ liệu cũ.

## Công thức xếp hạng

Khi có lịch sử và có khách tương đồng:

```text
Điểm cuối = 0,40 × Nội dung + 0,40 × Cộng tác + 0,20 × Phổ biến
```

Khi chưa có đủ khách tương đồng:

```text
Điểm cuối = 0,65 × Nội dung + 0,35 × Phổ biến
```

Các thành phần được chuẩn hóa về khoảng 0–1. Sau đó, sản phẩm ngừng bán, hết hàng, nằm ngoài bộ lọc cứng hoặc đã loại trừ sẽ không xuất hiện. Từng thẻ nhận lý do gợi ý ngắn để khách hiểu vì sao sản phẩm được chọn.

## Cold start và quyền riêng tư

- Khách chưa đăng nhập hoặc tài khoản chưa có dữ liệu dùng bộ lọc hiện tại và xu hướng chung của cửa hàng.
- API chỉ trả sản phẩm và trọng số mô hình; không trả danh tính hay lịch sử của khách khác.
- Hồ sơ cá nhân được tính tại thời điểm yêu cầu, không lưu thêm dữ liệu nhận dạng và không cần migration database.
- Có thể bật LLM để sắp xếp lại tối đa 30 ứng viên đầu bằng `AI_RECOMMENDATION_RERANK=true`. Đây là bước tùy chọn; mặc định mô hình Hybrid cục bộ tự chạy, không phụ thuộc API key.

## Nạp khách mô phỏng để demo

Sau khi MySQL đã chạy, schema đã migrate và có sản phẩm đang bán, chạy:

```bash
npm run db:seed-recommender-demo
```

Lệnh tạo 28 tài khoản mẫu bị khóa đăng nhập, cùng lịch sử đơn và một số giỏ hàng. Đơn mô phỏng có mã bắt đầu bằng `DEMO-REC-`, chỉ dùng cho recommender, không trừ tồn kho và được loại khỏi doanh thu, báo cáo khách thật và danh sách bán chạy. Chạy lại lệnh sẽ bỏ qua dữ liệu đã có; script không xóa hay ghi đè dữ liệu khác. Không chạy lệnh này trong môi trường production.

## Giới hạn trong đồ án

Đây là bộ gợi ý lai dựa trên tính điểm và cosine similarity, phù hợp quy mô dữ liệu cửa hàng và dễ giải thích khi bảo vệ. Nó chưa phải mô hình deep learning được huấn luyện trên tập dữ liệu lớn; chất lượng lọc cộng tác sẽ tăng khi có thêm đơn hàng, giỏ hàng và đánh giá thật.
