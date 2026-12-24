# Vận hành SportStore

SportStore giữ nguyên Node.js, Express, EJS và MySQL. Cấu hình Docker Compose mẫu chạy MySQL trong mạng riêng, đưa ứng dụng qua Caddy để cấp HTTPS, và không mở cổng MySQL ra Internet.

## Trước khi mở bán

- Có máy chủ Linux với Docker Compose, tên miền trỏ đúng IP máy chủ, và cổng TCP 80/443 được phép truy cập.
- Điền `.env.production` từ `.env.production.example`. Dùng mật khẩu riêng, dài cho MySQL app, MySQL root và `STAFF_API_KEY`; không dùng tài khoản root trong ứng dụng. Tạo `MFA_ENCRYPTION_KEY` bằng `openssl rand -base64 32`, lưu bản dự phòng riêng với backup DB và không đổi khóa khi tài khoản quản lý đã bật MFA.
- Điền tên miền, thông tin liên hệ thật, chính sách giao hàng/đổi trả đã chốt và tài khoản nhận VietQR. Các trang chính sách hiện là bản khởi đầu, cần rà soát theo hoạt động thực tế của cửa hàng.
- Ảnh sản phẩm hiện còn phụ thuộc URL bên ngoài. Chỉ mở bán sau khi xác minh quyền sử dụng và kiểm tra ảnh; ảnh dự phòng SVG không thay thế ảnh sản phẩm thật.
- COD và vận chuyển được xử lý thủ công. Để đối soát VietQR tự động, chạy migration 004 và cấu hình SePay theo [hướng dẫn thanh toán](README.md#bật-xác-nhận-vietqr-tự-động-trên-localhost). Khi chưa cấu hình token, nhân viên đối soát thủ công.

## Khởi chạy trên máy chủ mới

1. Sao chép dự án lên máy chủ và tạo `.env.production` từ file mẫu. Không đưa `.env.production`, JSON khách hàng hoặc bản sao lưu lên Git.
2. Đảm bảo dữ liệu cũ đã có bản sao lưu. Chép `data/store.json` lên máy chủ qua kênh riêng, đặt quyền chỉ tài khoản vận hành được đọc.
3. Khởi chạy MySQL riêng:

   ```sh
   docker compose --env-file .env.production -f compose.production.yml up -d mysql
   ```

4. Chạy migration và import dữ liệu cũ đúng một lần. Importer chỉ đọc `data/store.json`; file được mount chỉ đọc và không nằm trong image:

   ```sh
   docker compose --env-file .env.production -f compose.production.yml --profile import run --rm importer
   ```

   Nếu cơ sở dữ liệu đã được nhập rồi, bỏ qua bước này. Script import có cơ chế tránh nhập trùng.

5. Khởi chạy website và HTTPS:

   ```sh
   docker compose --env-file .env.production -f compose.production.yml up -d --build
   docker compose --env-file .env.production -f compose.production.yml ps
   ```

   Caddy cần tên miền trỏ đến máy chủ để cấp chứng thư TLS. Khi ứng dụng sẵn sàng, kiểm tra `https://<APP_DOMAIN>/ready` và `https://<APP_DOMAIN>/health`.

6. Cấu hình SMTP trong `.env.production`. Đăng ký khách mới sẽ yêu cầu xác minh email; cùng dịch vụ gửi thư được dùng cho đặt lại mật khẩu và thông báo đơn hàng.

7. Tạo tài khoản quản lý đầu tiên bằng `STAFF_API_KEY`, sau đó xoay khóa bootstrap. Đăng nhập, mở `/admin/security`, bật MFA và lưu 10 mã khôi phục. MySQL không publish cổng ra ngoài; quản trị DB qua SSH tunnel hoặc lệnh trong container.

## Sao lưu MySQL

Ứng dụng container có `mysqldump`; bản dump được ghi trong volume riêng `backup_data`, không nằm trong Git. Trên máy chủ:

```sh
docker compose --env-file .env.production -f compose.production.yml exec app npm run db:backup
```

Mỗi lần tạo gồm file `.sql`, checksum SHA-256 và manifest số lượng bản ghi cho các bảng chính. File chứa thông tin tài khoản/đơn hàng; giữ quyền truy cập hạn chế và sao chép sang nơi lưu trữ riêng có mã hóa. Không coi bản sao lưu cùng ổ đĩa là bản sao duy nhất.

Để chép bản sao lưu ra kho ngoài máy chủ, dùng `docker compose ... cp app:/app/backups ./backups` rồi chuyển bản sao tới nơi lưu trữ mã hóa. Lệnh khôi phục thử chạy trong container nên vẫn đọc bản gốc từ volume.

Có thể lên lịch sao lưu hằng ngày bằng cron của máy chủ (đổi `/srv/sportstore` thành thư mục cài đặt thật):

```cron
15 2 * * * cd /srv/sportstore && docker compose --env-file .env.production -f compose.production.yml exec -T app npm run db:backup >> /var/log/sportstore-backup.log 2>&1
```

Theo dõi dung lượng volume và log; sao chép backup đã mã hóa ra khỏi máy chủ.

## Thử khôi phục an toàn

Tạo một database rỗng có tên bắt đầu `sportstore_restore_` và cấp quyền cho tài khoản DBA thử nghiệm. Không dùng tên database production. Script kiểm tra checksum, từ chối database đã có bảng, nhập dump rồi đối chiếu số dòng; script không xóa database.

Tạo `.env.restore` cục bộ từ `.env.restore.example`, điền thông tin DBA và tên schema thử mới. Trên máy chủ Docker, gắn file cấu hình này chỉ trong lần chạy thử:

```sh
docker compose --env-file .env.production -f compose.production.yml run --rm --no-deps \
  -e RESTORE_ENV_FILE=/run/restore.env \
  -v "$PWD/.env.restore:/run/restore.env:ro" \
  app npm run db:restore-test -- /app/backups/<ten-ban-sao-luu>.sql
```

Lệnh để lại database kiểm thử sau khi xác minh; chỉ xóa nó sau khi chủ cửa hàng xác nhận không cần giữ. Trước khi dùng thường xuyên, hãy chạy quy trình này trên một bản sao thử nghiệm định kỳ.

## Cấu hình hình ảnh và chính sách

- Cập nhật email, điện thoại, địa chỉ và giờ hỗ trợ bằng `STORE_SUPPORT_EMAIL`, `STORE_SUPPORT_PHONE`, `STORE_ADDRESS`, `STORE_SUPPORT_HOURS`.
- Các trang `/terms`, `/privacy`, `/shipping-returns`, `/contact` đã được thêm và liên kết ở footer. Thông tin liên hệ chưa cấu hình sẽ hiện rõ là “Chưa cấu hình”.
- `public/images/products/product-*.svg` là fallback khi URL ảnh lỗi. Thay URL ảnh ngoài bằng ảnh do cửa hàng sở hữu/có quyền dùng, rồi kiểm tra tải ảnh trên trang chủ, danh sách và chi tiết sản phẩm.

## Việc còn cần hoàn tất trước khi mở bán

- Điền thông tin tên miền, SMTP, liên hệ cửa hàng, chính sách đã chốt, tài khoản VietQR và ảnh có quyền sử dụng.
- API kiểm tra Origin và Fetch Metadata cho yêu cầu ghi; production yêu cầu `PUBLIC_ORIGIN` HTTPS và cookie phiên có cờ Secure. MFA TOTP có tại `/admin/security`; mỗi mã xác thực và mã khôi phục chỉ dùng một lần. Lưu khóa mã hóa MFA riêng và cất 10 mã khôi phục khi bật MFA.
- Hạn chế đăng nhập hiện nằm trong bộ nhớ tiến trình; khi chạy nhiều bản sao ứng dụng cần chuyển giới hạn sang kho dùng chung.
- Trước khi bật VietQR tự động, kiểm tra tài khoản nhận tiền và quyền truy cập SePay. Kiểm thử giao dịch khớp, lệch số tiền và gửi trùng. Hãng vận chuyển chưa được tích hợp.
- Trước khi công khai, kiểm thử trên staging bằng tài khoản và đơn giả, thử thanh toán/hoàn đơn, rà soát log, tốc độ, mobile, backup/restore và quyền truy cập DB.
