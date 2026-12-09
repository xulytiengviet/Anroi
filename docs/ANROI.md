# Anroi v0.1 — Android WebAssembly Studio

Việt hóa giao diện máy chủ trình duyệt, giữ nguyên unkernel, ARM64 JIT, LineageOS 24, WebGL2 và luồng cài APK streaming của Wasmdroid. Không có máy giả lập từ xa. Cấu hình mạng Wisp là tùy chọn; trang upstream có captcha và proxy riêng.

## Chạy cục bộ

1. `git clone --recurse-submodules https://github.com/xulytiengviet/Anroi.git`.
2. Chuẩn bị Android kernel, android.erofs/android.id, default kernel, distros, GL build, snapshot sets và manifest theo README upstream. Dùng Linux hoặc WSL2, Node và pnpm theo unkernel.
3. Cài dependencies theo unkernel. Đặt các biến môi trường theo README gốc. Không đặt KW_WISP nếu muốn tắt mạng guest. Chạy `bash site/build-site.sh` (áp dụng overlay Việt hóa trước build, sửa các file trong submodule; không commit submodule đã sửa).
4. Chạy `bash local/local.sh up`, mở http://127.0.0.1:8497/ bằng Chrome/Edge tương thích. Chờ tải, chọn Bắt đầu, kéo thả APK đơn hoặc Cài APK. Có thể cần kết nối cho bước captcha/tải ban đầu; offline hoàn toàn chưa kiểm chứng.
5. Chrome Extension tùy chọn: chrome://extensions → Chế độ nhà phát triển → Tải tiện ích đã giải nén → thư mục extension. Tiện ích không chạy kernel; nó mở Studio.

## Phạm vi

Android 17 API 37 là runtime kế thừa; ứng dụng cũ chỉ chạy nếu Android 17 chấp nhận API, ABI và các phụ thuộc. Android 1–16 system image chưa được tích hợp; Android rất cũ chỉ có 32-bit không chạy trực tiếp. Windows x64 kernel không được hỗ trợ. Không hỗ trợ APK chỉ AArch32, split bundles, Google sign-in, camera/GPS/call/SMS theo upstream. Không tự cấp toàn bộ runtime permissions khi cài APK (bỏ -g), không sửa chữ ký hoặc bỏ kiểm tra Android. APK không gửi lên máy chủ qua luồng cài; bản thân ứng dụng có thể truy cập mạng nếu bật Wisp. Không dùng APK nhạy cảm/không tin cậy. Giữ notices MIT/GPL/AOSP gốc.

## CVNSS4.0

Ưu tiên APK bộ gõ, chuyển đổi CQN/CVN, G2P, TinyLLM offline. Ma trận thử nghiệm: APK Java/Kotlin thuần, APK NDK arm64-v8a, ứng dụng IME, Unicode/NFC, sao chép/dán, cold/warm start, permission prompts, không gửi APK ra ngoài. Chưa có APK mẫu được cung cấp hoặc kiểm chứng. Không công bố tương thích trước khi chạy test thực.

## Điều kiện phát hành

Build thành công, boot đến home, APK thực cài và mở, test quyền, xác minh mạng và hash, kiểm tra OPFS, đo RAM/CPU, tái khởi động, xác minh license và nguồn image. Snapshot tooling upstream chưa công bố đầy đủ. Github Pages chỉ phù hợp landing tĩnh, runtime cần COOP/COEP, byte ranges, image/snapshot hosting và session route.
