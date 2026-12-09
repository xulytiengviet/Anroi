# Anroi v1.0 — Universal Android WebAssembly Studio (1.0.0-rc.1)

Biến trình duyệt thành một thiết bị Android ảo, biến APK thành ứng dụng có thể trải nghiệm tức thì, biến CVNSS4.0 thành hệ sinh thái ứng dụng AI tiếng Việt có thể thử nghiệm trên nhiều nền tảng mà không phụ thuộc vào các bộ giả lập truyền thống.

## Kiến trúc và phạm vi

- Portal GitHub Pages: giao diện tiếng Việt, kiểm tra APK ZIP/ABI bằng File/Blob API, không upload, không giải nén, không thực thi APK, không xác thực chữ ký hay minSdk.
- Runtime: Wasmdroid/unkernel đã pin, Android 17 LineageOS 24, ARM64 JIT, WebGL2, OPFS. Chrome Extension là launcher không có quyền truy cập trang/APK. APK thực cài qua luồng upstream sau boot; không tự grant mọi quyền.
- Runtime Manager: danh mục Android 1–17; chỉ Android 17 có nền tảng upstream. Không có runtime image Anroi đã chứng nhận. Android 32-bit-only và Windows x64 kernel không hỗ trợ.
- CVNSS4.0 Lab: danh mục nguồn; APK, benchmark và IME tests còn thiếu.
- SDK: docs/sdk.mjs, CLI Node 22+, manifest SHA-256. Hash tự sinh chỉ bảo vệ đối chiếu tính toàn vẹn, không chứng minh xuất xứ; phải lấy manifest từ nguồn tin cậy.

## Cài runtime cục bộ

```bash
git clone --recurse-submodules https://github.com/xulytiengviet/Anroi.git
cd Anroi
node cli/anroi.mjs doctor
```

Linux/WSL2: chuẩn bị dependencies unkernel, WASMDROID_ANDROID_KERNEL, WASMDROID_IMAGE_DIR (android.erofs, android.id), KW_KERNEL, KW_DISTROS, KW_GL, SET_DIR (snapshot và manifest) như README upstream. Dùng bản build phù hợp hash kernel. Không đặt KW_WISP nếu muốn tắt mạng guest. Snapshot tooling upstream chưa đầy đủ. SET_DIR có thể chứa trực tiếp <resolution>/<look>/ hoặc v5/<resolution>/<look>/; cần manifest JSON tương ứng. Captcha/test mode upstream có thể cần mạng; không cam kết offline tuyệt đối.

```bash
bash site/build-site.sh
bash local/local.sh up
```

Mở http://127.0.0.1:8497/ bằng Chrome/Edge hiện đại. Chờ runtime tải và boot, kéo APK đơn vào điện thoại. Cài extension qua chrome://extensions → Developer mode → Load unpacked → extension. Extension không bao gồm kernel/image.

## SDK / CLI / integrity

```bash
node cli/anroi.mjs inspect app.apk
node cli/anroi.mjs profiles
node cli/anroi.mjs doctor
node --test tests/sdk.test.mjs site/localize-vi.test.mjs
```

Nếu đã bố trí runtime ở site/dist, image và set trong một thư mục bundle, dùng `node cli/anroi.mjs manifest <root>` để ghi manifest mới (không ghi đè). Dùng `node cli/anroi.mjs verify <root>` để kiểm tra mọi tệp bằng SHA-256. Không thay thế kiểm thử boot.

## GitHub Pages

Settings → Pages → Build and deployment → Source: GitHub Actions. Workflow pages.yml upload docs và deploy sau unit tests. Hoặc chọn main /docs để phục vụ portal tĩnh; không dùng cả hai chế độ đồng thời. Không deploy runtime qua Pages: cần máy chủ có COOP/COEP, range requests, session API và assets lớn; dùng local/serve-local.mjs hoặc hạ tầng được cấu hình riêng.

## Release gate

RC không phải bản stable: cần build runtime thành công từ artifacts hợp pháp, boot Android, cài/chạy APK ARM64 và Java thuần, thử APK lỗi và quyền, kiểm chứng network/OPFS, đo cold/warm boot và RAM, kiểm tra các CVNSS4.0 APK, kiểm tra bảo mật và giấy phép. Mỗi Android image cũ cần port và test riêng. Không có số benchmark hoặc chứng nhận pentest giả định.
