# Backend SportStore

Đây là website SportStore dùng Node.js, Express, EJS và MySQL (`mysql2/promise`). Backend xử lý tài khoản, sản phẩm, khuyến mãi, banner, gợi ý sản phẩm, tồn kho, đơn hàng, chat nhân viên và mã QR chuyển khoản. File `data/store.json` được giữ làm nguồn import/backup, không còn là kho dữ liệu runtime.

## Chạy tại máy

Cần Node.js 18 trở lên và MySQL/MariaDB đang chạy. Trong SQLTools, tạo kết nối tới server MySQL (có thể chọn database `mysql` lúc kết nối lần đầu), mở `migrations/000-create-database.sql` rồi chạy toàn bộ file. Sau đó chọn database `sportstore_v2` cho kết nối SQLTools và chạy `migrations/001-initial-schema.sql` nếu muốn tạo bảng trực tiếp trong editor. Hai file chỉ tạo database/bảng còn thiếu, không xóa database hiện có.

Nếu bạn dùng database tên khác, cập nhật `DB_NAME` trong `.env` cho trùng. Với XAMPP, `DB_HOST` thường là `127.0.0.1`; nếu MariaDB trên máy chỉ lắng nghe IPv6, dùng `::1`. Tiếp theo, mở PowerShell tại thư mục dự án:

```powershell
npm install
Copy-Item .env.example .env   # chỉ khi chưa có file .env
# Điền DB_HOST, DB_PORT, DB_USER, DB_PASSWORD và DB_NAME trong .env
npm run db:migrate
npm run db:import-json
npm start
```

Mở `http://localhost:3000`. `db:migrate` chỉ tạo bảng còn thiếu và ghi nhận phiên bản schema; script không xóa bảng. `db:import-json` import duy nhất `data/store.json`, giữ nguyên ID, chạy trong transaction, đối chiếu số bản ghi và bỏ qua an toàn nếu cùng file đã import. JSON nguồn không bị xóa hay ghi đè. Báo cáo import (nếu đã chạy) nằm trong `migration-reports/` và được loại khỏi Git.

Các lệnh MySQL có thể chạy lại an toàn. Nếu import gặp lỗi, transaction sẽ rollback và báo cáo ghi trạng thái `failed_rolled_back`; hãy sửa cấu hình/dữ liệu nguồn rồi chạy lại. Không import các file `store.json.backup-*` vì đó là snapshot cũ.

Kiểm thử adapter nghiệp vụ hiện có bằng `npm test`. Bộ test dùng một JSON tạm trong thư mục hệ thống tạm, còn khi chạy website bình thường, `backend/store.js` chọn MySQL. Nếu MySQL chưa sẵn sàng, website vẫn khởi động để hiển thị giao diện; `/health` kiểm tra tiến trình, `/ready` báo `503` đến khi schema và database hoạt động, còn API nghiệp vụ trả lỗi dịch vụ an toàn.

## Cấu hình tính năng

- **Nhân viên:** Khi chạy development, trang nhân viên dùng được để demo. Trên production, đăng nhập tài khoản nhân viên hoặc đặt `STAFF_API_KEY`; API quản trị sẽ từ chối request khi không xác thực.
- **Tạo tài khoản nhân viên đầu tiên:** đặt `STAFF_API_KEY`, sau đó gọi `POST /api/staff/users` với header `x-staff-key`. Ví dụ PowerShell:

```powershell
$headers = @{ 'x-staff-key' = $env:STAFF_API_KEY }
$body = @{ name = 'Nhân viên SportStore'; email = 'staff@example.com'; phone = '0900000000'; role = 'staff'; password = 'doi-mat-khau-nay' } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri 'http://localhost:3000/api/staff/users' -Headers $headers -ContentType 'application/json' -Body $body
```

Dùng `role = 'admin'` để tạo tài khoản quản trị. Khách hàng đăng ký qua trang web; mật khẩu được băm bằng `scrypt` trước khi lưu. Mỗi phiên đăng nhập có bearer token hết hạn sau 30 ngày.
- Mỗi đơn VietQR có [mã QR](https://www.vietqr.io/qr-dong) riêng chứa số tiền và mã đơn. Nếu để trống `SEPAY_API_TOKEN`, cửa hàng đối soát thủ công như trước. Xem cách bật tự động bên dưới.
- **Chatbot và gợi ý AI:** Đặt `AI_CHAT_COMPLETIONS_URL`, `AI_API_KEY`, `AI_MODEL` cho một dịch vụ tương thích Chat Completions. Chatbot gửi câu hỏi, tối đa 10 tin nhắn hội thoại gần nhất, danh sách sản phẩm phù hợp và khuyến mãi đang chạy; không gửi thông tin tài khoản hay đơn hàng. Backend giữ API key, không đưa key ra trình duyệt. Khi thiếu cấu hình hoặc dịch vụ lỗi, chatbot và gợi ý sản phẩm dùng phương án dự phòng cục bộ.

Các biến mẫu nằm trong `.env.example`. Server tự đọc file `.env` khi khởi động; biến đã có sẵn trong môi trường chạy Node sẽ được ưu tiên.

## Bật xác nhận VietQR tự động trên localhost

1. Liên kết tài khoản nhận tiền với SePay. Trong `.env`, đặt `VIETQR_BANK_ID` là mã BIN ngân hàng, `VIETQR_ACCOUNT_NO` là số tài khoản và `VIETQR_ACCOUNT_NAME` là tên chủ tài khoản. Tài khoản phải đang kết nối và nhận được giao dịch chuyển trực tiếp.
2. Tạo token trên trang [API Access của SePay](https://my.sepay.vn/companyapi) theo [hướng dẫn API v2](https://developer.sepay.vn/vi/sepay-api/v2/bat-dau-nhanh). Dán riêng giá trị vào dòng `SEPAY_API_TOKEN=` trong `.env`. Giữ khóa trên máy chủ. Nếu có nhiều kết nối trùng ngân hàng và số tài khoản, đặt thêm `SEPAY_BANK_ACCOUNT_ID` theo UUID tài khoản SePay.
3. Chạy `npm run db:migrate` để bổ sung mã giao dịch duy nhất và thời điểm nhận tiền vào bảng `payments`, sau đó khởi động lại bằng `npm start`. Không cần mở cổng Internet. Giữ máy chủ chạy và có kết nối mạng.
4. Đặt đơn VietQR, quét mã của đơn và giữ nguyên số tiền cùng nội dung. Khi có đơn đang chờ, máy chủ kiểm tra [giao dịch tiền vào](https://developer.sepay.vn/vi/sepay-api/v2/giao-dich/danh-sach) khoảng 5 giây một lần. Khi giao dịch khớp, trang QR tự chuyển sang kết quả và hiển thị tối đa 4 sản phẩm liên quan. Trạng thái giao hàng được xử lý riêng.

Nếu giao dịch chậm, đừng chuyển lại. Kiểm tra kết nối ngân hàng, số tiền và mã đơn. Khoản chuyển sai nội dung, thiếu hoặc thừa tiền, giao dịch trước lúc tạo đơn và đơn đã hủy đều cần được kiểm tra riêng. Nếu mất kết nối, máy chủ tự thử lại và rà soát các đơn còn chờ sau khi khởi động lại.

Chạy `npm test` để kiểm thử bằng dữ liệu mô phỏng. Bộ kiểm thử không cần khóa SePay hay giao dịch thật.

## API chính

| Phương thức | Đường dẫn | Chức năng |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Tạo tài khoản khách hàng |
| `POST` | `/api/auth/login` | Đăng nhập khách, nhân viên hoặc quản trị viên |
| `POST` | `/api/auth/logout` | Thu hồi phiên đăng nhập |
| `GET` | `/api/my/orders` | Lịch sử đơn của tài khoản đang đăng nhập |
| `GET` | `/api/my/returns` | Lịch sử yêu cầu đổi trả của khách hàng |
| `POST` | `/api/my/orders/:id/returns` | Gửi yêu cầu đổi trả trong 7 ngày sau khi giao hàng |
| `GET` | `/api/products` | Danh sách, tìm kiếm sản phẩm; gồm nhãn trạng thái ngừng bán |
| `GET` | `/api/products/:id/reviews` | Danh sách đánh giá đã lưu trong MySQL |
| `POST` | `/api/products/:id/reviews` | Khách hàng đã mua và nhận hàng gửi đánh giá |
| `GET` | `/api/promotions` | Khuyến mãi còn hiệu lực |
| `GET` | `/api/banners` | Banner đang hiển thị |
| `POST` | `/api/recommendations` | Gợi ý theo môn, danh mục, mục tiêu và ngân sách |
| `POST` | `/api/assistant` | Trả lời câu hỏi sản phẩm và cửa hàng |
| `POST` | `/api/orders` | Kiểm tra giá/tồn kho/mã giảm giá rồi tạo đơn |
| `GET` | `/api/orders/:id/confirmation` | Xem xác nhận đặt hàng COD và tối đa 4 sản phẩm gợi ý trên trang `/order-success?order=...` của người đặt |
| `GET` | `/api/orders/:id/payment` | Lấy thông tin VietQR và gợi ý theo đơn hàng |
| `GET` | `/api/orders/:id/payment-status` | Kiểm tra trạng thái dành cho chủ đơn |
| `POST` | `/api/support/tickets` | Tạo cuộc trò chuyện với nhân viên |
| `GET` | `/api/support/tickets/:id` | Đọc cuộc trò chuyện bằng token riêng của khách |
| `POST` | `/api/support/tickets/:id/messages` | Gửi tin nhắn khách hoặc nhân viên |
| `GET/PATCH` | `/api/staff/orders...` | Xem chi tiết đơn và cập nhật trạng thái, thời điểm xử lý |
| `GET/PATCH` | `/api/staff/returns...` | Xem và cập nhật yêu cầu đổi trả |
| `GET/PATCH` | `/api/staff/support-tickets...` | Nhận và trả lời yêu cầu hỗ trợ |
| `GET/POST/PATCH/DELETE` | `/api/staff/products...` | Quản lý sản phẩm và tồn kho |
| `GET/POST/PATCH/DELETE` | `/api/staff/promotions...` | Quản lý khuyến mãi |
| `GET/POST/PUT` | `/api/staff/banners...` | Quản lý banner |
| `GET/POST/PATCH/DELETE` | `/api/staff/users...` | Quản lý tài khoản theo nhóm khách hàng, nhân viên, quản lý |

Đăng nhập chỉ cần email và mật khẩu; hệ thống đọc vai trò đã lưu để chuyển người dùng tới đúng khu vực. Mật khẩu không được lưu ở trình duyệt; trang đăng nhập hỗ trợ trình quản lý mật khẩu của trình duyệt và có tùy chọn ghi nhớ phiên đăng nhập. Các API quản trị dùng `x-staff-key` nếu cấu hình `STAFF_API_KEY`, hoặc bearer token của tài khoản có quyền phù hợp. Dữ liệu tài khoản, sản phẩm, giỏ và đơn hàng được đọc/ghi trong MySQL bằng transaction; khóa gửi đơn lặp bảo vệ khách khỏi đơn trùng khi mạng chập chờn. JSON chỉ dùng làm nguồn import cũ và fixture tạm cho bộ test.

