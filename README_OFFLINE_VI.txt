FANTASY REALM — CHƠI OFFLINE TRÊN ANDROID

CÁCH CÀI:
1. Giải nén ZIP này. Trong thư mục cần có index.html, game.js, style.css,
   manifest.webmanifest, service-worker.js và icon.svg nằm CÙNG CẤP.
2. Đưa các FILE bên trong thư mục lên Netlify (Drop new files). Đừng upload ZIP
   Android Studio và đừng để index.html nằm sâu trong một thư mục con.
3. Mở URL HTTPS của site bằng Chrome, chờ tải trang hoàn toàn và đợi vài giây
   để service worker cache các file. Nên tải/mở lại trang một lần khi còn mạng.
4. Trong menu Chrome (⋮), chọn “Cài đặt ứng dụng” hoặc “Thêm vào màn hình chính”.
5. Mở Fantasy Realm từ icon vừa tạo khi còn mạng ít nhất một lần, sau đó bật chế độ
   máy bay và thử mở lại.

LƯU Ý:
- Phải truy cập qua HTTPS (Netlify đáp ứng điều này). Mở index.html trực tiếp từ
  file manager không cài được service worker.
- Phải mở online ít nhất một lần để tải game và cache. Nếu deploy bản mới, cần online
  lại để cập nhật cache.
- Tiến trình dùng localStorage của trình duyệt trên thiết bị này. Xóa dữ liệu Chrome
  có thể xóa save; dữ liệu không tự đồng bộ sang thiết bị khác.
- Đây là PWA offline, không phải APK Android độc lập.

Cập nhật quái (Monster Pack):
- Thêm 11 archetype quái có tên, hình dáng/màu, HP/ATK/tốc độ và kiểu đánh riêng: Hỏa Châm, Thiết Thuẫn Xung Phong, Độc Vụ, Pháp Sư Chấn Động, Huyết Bầy, Cầu Xung Kích, Pháo Đài Cổ, Lôi Bộ, Tự Bạo, Xạ Thủ Tán Xạ, Pháo Thạch.
- Raid Boss có Boss 1 với sóng chấn động và đòn tụ lực diện rộng.
- Wave tăng 5% HP/ATK mỗi wave như thiết kế đã trao đổi.
- Nhân vật mới mặc định HP 200; save cũ đang ở HP cơ bản 100 sẽ được nâng lên 200.
