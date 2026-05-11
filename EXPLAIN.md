# Giải thích từng trường trong profile Hidemium

> Ký hiệu:
> - ✅ **Lấy được** từ JavaScript thuần trong trang web bình thường
> - ⚠️ **Lấy được nhưng cần permission / điều kiện** (HTTPS, user gesture, prompt…)
> - 🟡 **Lấy gián tiếp / không chính xác** (suy đoán, có thể bị spoof)
> - ❌ **KHÔNG lấy được** từ JS – cần native app / extension / patch Chromium

---

## 1. Hệ thống & định danh profile

| Trường Hidemium | Lấy được? | API / Cách lấy | Giải thích |
|---|:---:|---|---|
| `uuid` | ❌ | — | Đây là **ID nội bộ của Hidemium** để quản lý profile, không phải dữ liệu của browser. JS không có khái niệm này. Bạn có thể tự sinh bằng `crypto.randomUUID()` rồi lưu vào `localStorage`/cookie để tracking session. |
| `hidemium.signature` | ❌ | — | Chữ ký nội bộ của Hidemium dùng để verify profile hợp lệ với server của họ. |
| `hidemium.name_profile` | ❌ | — | Tên profile do user đặt trong UI Hidemium. Không tồn tại ở phía web. |
| `hidemium.url_blocked` | ❌ | — | Cài đặt blacklist URL ở tầng network của browser. JS không thấy được. |
| `hidemium.referer` | 🟡 | `document.referrer` | Lấy được referrer **của trang hiện tại**, nhưng không sửa được. Hidemium can thiệp ở tầng HTTP header. |
| `hidemium.popup.mode` | ❌ | — | Chính sách block popup, thuộc cấu hình browser engine. |
| `hidemium.twitter_url.mode` | ❌ | — | Tính năng nội bộ. |
| `hidemium.url.custom` | ❌ | — | Danh sách URL Hidemium thay thế resource (replace JS file thật bằng file fake). Đây là **MITM ở tầng network** – web JS không thể can thiệp. |

---

## 2. Mạng / IP

| Trường Hidemium | Lấy được? | API / Cách lấy | Giải thích |
|---|:---:|---|---|
| `hidemium.ip_public` | ✅ | `fetch('https://api.ipify.org')` | Phải gọi server bên thứ ba vì JS không đọc được IP công cộng trực tiếp. |
| `hidemium.webrtc.public_ip` | ✅ | `RTCPeerConnection` + STUN | WebRTC ICE candidate sẽ chứa public IP. |
| `hidemium.webrtc.local_ip` | ⚠️ | WebRTC | Chrome 78+ đã ẩn local IP bằng **mDNS** (`*.local`), trừ khi user grant camera/mic. Hidemium override để lộ IP LAN thật/giả. |
| `hidemium.webrtc.mode` | ❌ | — | Cài đặt nội bộ Hidemium (real / fake / disable). |
| `hidemium.dns.mode`, `dns.domain` | ❌ | — | Chỉ định DNS resolver – cấu hình ở tầng OS / browser engine, không phải JS. |
| `hidemium.proxy.*` | ❌ | — | Proxy được cấu hình ở browser engine. JS chỉ biết là **có** proxy nếu detect ra mismatch IP, không đọc được user/pass. |
| `hidemium.port_protect` | ❌ | — | Block một số port nguy hiểm khi truy cập (2112, 3389, 5800, 5900…). Đây là **port LAN scan protection**, JS không thể đọc port mở của máy. |
| `hidemium.network.type` (wifi) | ✅ | `navigator.connection.type` | API NetworkInformation. Trả về 'wifi' / 'cellular' / 'ethernet'… |
| `hidemium.network.downlink` | ✅ | `navigator.connection.downlink` | Tốc độ đường truyền ước lượng (Mbps). |
| `hidemium.network.downlinkmax` | ✅ | `navigator.connection.downlinkMax` | Tốc độ tối đa lý thuyết. |
| `hidemium.network.effective_type` | ✅ | `navigator.connection.effectiveType` | '4g' / '3g' / '2g' / 'slow-2g'. |
| `hidemium.network.rtt` | ✅ | `navigator.connection.rtt` | Round-trip-time ước lượng. |
| `hidemium.network.save_data` | ✅ | `navigator.connection.saveData` | User có bật chế độ tiết kiệm data hay không. |

---

## 3. SSL / TLS

| Trường Hidemium | Lấy được? | Giải thích |
|---|:---:|---|
| `hidemium.ssl.random_number` | ❌ | TLS Client Hello chứa 32 bytes random. Diễn ra **trước** khi browser chạy JS, chỉ server thấy. |
| `hidemium.ssl.ja4` | ❌ | JA4 = hash của các trường trong TLS Client Hello (cipher suites, extensions, signature algos…). Chỉ server fingerprint được. Hidemium patch Chromium để giả JA4. |

> **Tại sao quan trọng?** Anti-fraud server (Cloudflare, PerimeterX, DataDome) thường dùng JA3/JA4 để phát hiện request không khớp với UA. Nếu UA = Chrome 146 mà JA4 = curl thì lập tức bị flag.

---

## 4. Header HTTP

| Trường Hidemium | Lấy được? | Giải thích |
|---|:---:|---|
| `hidemium.header.mode`, `header.value` | ❌ | Sửa HTTP request header (Accept-Language, Sec-CH-UA…). JS chỉ sửa header của **fetch/XHR** mà mình tự gọi, không sửa được header khi browser load trang chính. |
| `hidemium.header.domain_nofake.languages` | ❌ | Whitelist domain không fake header. Cấu hình network engine. |

---

## 5. User Agent & Client Hints

| Trường Hidemium | Lấy được? | API JS |
|---|:---:|---|
| `useragent.useragent` | ✅ | `navigator.userAgent` |
| `useragent.version_useragent` | ✅ | `navigator.userAgentData.getHighEntropyValues(['fullVersionList'])` |
| `useragent.platforms` (Win32) | ✅ | `navigator.platform` *(deprecated)* hoặc `userAgentData.platform` |
| `useragent.fullversion` | ✅ | UA-CH `uaFullVersion` |
| `useragent.architecture` (x86) | ✅ | UA-CH `architecture` |
| `useragent.bitness` (64) | ✅ | UA-CH `bitness` |
| `useragent.wow64` | ✅ | UA-CH `wow64` |
| `useragent.model` (RZ09-0347) | ⚠️ | UA-CH `model` – **chỉ trả giá trị trên mobile** trong UA-CH chuẩn. Hidemium fake để desktop cũng trả model laptop Razer. |
| `useragent.manufacturer` (Razer Inc.) | ❌ | Không có API web nào trả manufacturer của desktop. Có thể có trong UA-CH `formFactor` nhưng rất hạn chế. |
| `os.platform_os` (Windows) | ✅ | `userAgentData.platform` |
| `os.platforms_version` (19.0.0) | ✅ | UA-CH `platformVersion` |

---

## 6. Navigator – Hardware

| Trường Hidemium | Lấy được? | API JS | Ghi chú |
|---|:---:|---|---|
| `navigator.hardware_concurrency` (6) | ✅ | `navigator.hardwareConcurrency` | Số logical CPU cores |
| `navigator.device_memory` (4) | ✅ | `navigator.deviceMemory` | Làm tròn (0.25/0.5/1/2/4/8 GB) |
| `navigator.physical_memory` (10) | ❌ | — | Không có API web cho RAM vật lý thật. Hidemium đọc từ Windows API. |
| `navigator.max_touch_point` (0) | ✅ | `navigator.maxTouchPoints` | |
| `navigator.is_mobile` / `is_tablet` | ✅ | `userAgentData.mobile` + UA parse | |
| `navigator.pixel_ratio` (1) | ✅ | `window.devicePixelRatio` | |
| `navigator.donottrack` | ✅ | `navigator.doNotTrack` | |
| `navigator.product` (Gecko) | ✅ | `navigator.product` | Luôn = 'Gecko' (legacy) |
| `navigator.product_sub` | ✅ | `navigator.productSub` | |
| `navigator.product_name` | ❌ | — | Không có API. Trên Edge/Chrome đôi khi suy ra từ `userAgentData.brands`. |

---

## 7. Screen / Display

| Trường Hidemium | Lấy được? | API JS |
|---|:---:|---|
| `screen.width` | ✅ | `screen.width` |
| `screen.height` | ✅ | `screen.height` |
| `screen.color_depth` | ✅ | `screen.colorDepth` |
| `screen.pixel_depth` | ✅ | `screen.pixelDepth` |
| `screen.avail_left` | ✅ | `screen.availLeft` |
| `screen.avail_top` | ✅ | `screen.availTop` |
| `screen.avail_width` | ✅ | `screen.availWidth` |
| `screen.avail_height` | ✅ | `screen.availHeight` |
| `screen.outer_width` | ✅ | `window.outerWidth` |
| `screen.outer_height` | ✅ | `window.outerHeight` |
| `screen.inner_width` | ✅ | `window.innerWidth` |
| `screen.inner_height` | ✅ | `window.innerHeight` |

---

## 8. Timezone & Language

| Trường Hidemium | Lấy được? | API JS |
|---|:---:|---|
| `timezone` (Asia/Ho_Chi_Minh) | ✅ | `Intl.DateTimeFormat().resolvedOptions().timeZone` |
| `languages` | ✅ | `navigator.languages`, `navigator.language` |

---

## 9. Canvas Fingerprint

| Trường Hidemium | Lấy được? | Giải thích |
|---|:---:|---|
| `canvas.value` (0.4653) | ✅ | Tự vẽ rồi `canvas.toDataURL()` → hash. Mỗi GPU + OS + driver render text/anti-alias hơi khác nhau → hash khác nhau. |
| `canvas.image_noise` (noise) | ❌ | Đây là **chế độ chống fingerprint** của Hidemium: thêm nhiễu pixel vào ảnh canvas trước khi trả `toDataURL`. JS không tự "noise" được output của chính mình một cách hữu ích – cần intercept Web API. |
| `canvas.canvas_cpu` | ❌ | Cấu hình nội bộ. |
| `canvas.width`, `canvas.height` | ✅ | Đây là size canvas test do Hidemium quy định, bạn tự đặt. |
| `canvas.perfect_canvas` | ❌ | Tính năng "ép" canvas hash khớp với một profile mục tiêu (clone máy thật). Cần patch engine. |

---

## 10. WebGL

| Trường Hidemium | Lấy được? | API JS |
|---|:---:|---|
| `webgl.vendor` (Google Inc. (Intel)) | ✅ | `gl.getParameter(gl.VENDOR)` |
| `webgl.renderer` (base64 → ANGLE Intel UHD 630…) | ✅ | `gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)` với extension `WEBGL_debug_renderer_info` |
| `webgl.image_value` | ✅ | Hash của ảnh do WebGL render (giống canvas, khác là dùng GPU shader) |
| `webgl.image_mode` | ❌ | Mode chống fingerprint (real/noise/fake). Cấu hình engine. |
| `webgl.webgl_param.*` (max_texture_size, max_viewport_dims, max_anisotropy, extensions…) | ✅ | Tất cả gọi qua `gl.getParameter(...)` hoặc `gl.getSupportedExtensions()` |
| `webgl.mode` (noise) | ❌ | Tương tự canvas mode |

---

## 11. WebGPU

| Trường Hidemium | Lấy được? | API JS |
|---|:---:|---|
| `webgpu.vendor`, `architecture` | ✅ | `(await navigator.gpu.requestAdapter()).info` (vendor, architecture, device) |
| `webgpu.param.maxTextureDimension*` | ✅ | `có… |
| `webgpu.param.maxBindGroups`, `maxBufferSize`… | ✅ | `adapter.limits.*` |
| `webgpu.features` | ✅ | `Array.from(adapter.features)` |
| `webgpu.param.minSubgroupSize` (default) | ⚠️ | Mới có ở Chrome rất gần đây, có thể trả `undefined` |

---

## 12. Audio Fingerprint

| Trường Hidemium | Lấy được? | Giải thích |
|---|:---:|---|
| `audio_context.value` (0.00124) | ✅ | Dùng `OfflineAudioContext` + `DynamicsCompressor` rồi tổng hợp tín hiệu sample. Mỗi CPU/FPU làm tròn floating-point hơi khác → hash khác. |
| `audio_context.mode` (off) | ❌ | Cài đặt chống fingerprint của Hidemium |

---

## 13. Media Devices

| Trường Hidemium | Lấy được? | API JS |
|---|:---:|---|
| `media_device.audio_input.id/label/group` | ⚠️ | `navigator.mediaDevices.enumerateDevices()` – `label` chỉ hiện sau khi user grant `getUserMedia`. `deviceId` và `groupId` là **hash đã salt theo origin** (mỗi domain thấy ID khác nhau). |
| `media_device.audio_output.*` | ⚠️ | Tương tự |
| `media_device.video_input.*` | ⚠️ | Tương tự |
| `media_device.uid_media_device` | ❌ | UID gốc của thiết bị media – browser cố ý ẩn để chống tracking. Hidemium đọc từ OS. |
| `media_device.enabled_masking` | ❌ | Cài đặt fake media devices |

---

## 14. Voice / Speech

| Trường Hidemium | Lấy được? | API JS |
|---|:---:|---|
| `voice.uri`, `voice.name`, `voice.lang` | ✅ | `speechSynthesis.getVoices()` trả về danh sách object có `voiceURI`, `name`, `lang`, `localService` |

---

## 15. Storage

| Trường Hidemium | Lấy được? | API JS |
|---|:---:|---|
| `storage.size` (~376 GB) | ✅ | có. Đây là quota browser cấp cho origin (tỉ lệ % dung lượng đĩa trống). |
| `storage.usage` | ✅ | `navigator.storage.estimate()` → `usage` |
| `storage.mode` | ❌ | Cài đặt nội bộ |

---

## 16. Geolocation

| Trường Hidemium | Lấy được? | API JS |
|---|:---:|---|
| `geolocation.latitude/longitude/accuracy` | ⚠️ | `navigator.geolocation.getCurrentPosition()` – cần permission user. Hidemium tự cấp giá trị giả (21.06667 / 106.31667 = Bắc Ninh, VN). |
| `geolocation.status` (prompt) | ✅ | `navigator.permissions.query({name:'geolocation'})` |
| `geolocation.mode` (noise) | ❌ | Cài đặt chống fingerprint |

---

## 17. Battery

| Trường Hidemium | Lấy được? | API JS |
|---|:---:|---|
| `battery.charging` | ✅ | `navigator.getBattery()` *(đã bị Firefox + Safari bỏ vì lý do privacy, Chrome còn giữ nhưng có thể bị restrict)* |
| `battery.level` | ✅ | `(await navigator.getBattery()).level` |
| `battery.charging_time/discharging_time` | ✅ | tương tự |

---

## 18. App / Browser

| Trường Hidemium | Lấy được? | API JS |
|---|:---:|---|
| `app.app_code_name` (Mozilla) | ✅ | `navigator.appCodeName` |
| `app.app_name` (Netscape) | ✅ | `navigator.appName` |
| `app.app_version` | ✅ | `navigator.appVersion` |
| `app.cookie_enable` | ✅ | `navigator.cookieEnabled` |
| `app.vendor` / `vendor_sub` | ✅ | `navigator.vendor`, `navigator.vendorSub` |
| `app.build_official` (true) | ❌ | Đây là flag Hidemium tự gắn để biết build chính thức của họ, không phải API web. |
| `app.computer_name` | ❌ | Tên máy = tên Windows hostname. Web KHÔNG có API. Cần native code: `os.hostname()` (Node) hoặc `GetComputerNameW` (WinAPI). |
| `app.serial_number` | ❌ | Serial number BIOS / motherboard. Cần WMIC: `wmic bios get serialnumber`. |
| `app.mac_address` | ❌ | Lý do bảo mật: nếu web đọc được MAC, có thể track user xuyên trang. Cần Node: `os.networkInterfaces()` hoặc Windows: `getmac /v`. |

---

## 19. Registry (Windows)

> **Toàn bộ nhóm này KHÔNG thể đọc từ JS web.** Đây là Windows Registry – chỉ truy cập được qua `reg.exe`, WMI, hoặc Win32 API.

| Trường Hidemium | Cách Hidemium lấy |
|---|---|
| `registry.computer_name` (DESKTOP-MNRBWIQ) | `HKLM\SYSTEM\CurrentControlSet\Control\ComputerName\ComputerName` |
| `registry.serial_number` | WMI: `Win32_BIOS.SerialNumber` |
| `registry.machine_id` | `HKLM\SOFTWARE\Microsoft\Cryptography\MachineGuid` |
| `registry.mac_address` (base64 của 00:16:6F:F1:2B:8C) | Win32 API `GetAdaptersInfo` |
| `registry.numberofprocessors` | `Win32_ComputerSystem.NumberOfProcessors` |
| `registry.amountoftotaldiskspace` | `Win32_LogicalDisk` |
| `registry.operatingsystemname/version/architecture` | `Win32_OperatingSystem` |
| `registry.hardwaremodelname` | `Win32_ComputerSystemProduct.Name` |

→ **Để JS thấy được**, ứng dụng của bạn phải là một trong các dạng sau:

1. **Electron / Tauri / NW.js**: chạy như desktop app, có thể `require('os')`, `require('child_process').exec('wmic ...')`.
2. **Browser extension + Native Messaging**: extension gọi sang một file `.exe` của bạn, exe đọc registry rồi gửi JSON về.
3. **Chromium fork** (cách Hidemium làm): patch C++ source code để inject các giá trị này vào DOM.

---

## 20. Plugins / Fonts

| Trường Hidemium | Lấy được? | API JS |
|---|:---:|---|
| `plugin.name/description/file` | ⚠️ | `navigator.plugins` – Chrome 88+ chỉ trả 5 plugin "ảo" cố định (PDF Viewer x5) để chống fingerprint. |
| `fonts` (default) | 🟡 | Không có API list font. Phải dùng kỹ thuật **so sánh kích thước `<span>`** với danh sách font phổ biến → suy ra font nào đã cài. Có FontAccess API mới nhưng cần permission. |
| `fontface`, `fontsfaceset` | ⚠️ | `document.fonts` (FontFaceSet) – chỉ thấy font đã được trang load qua `@font-face`, không phải font hệ thống. |
| `fonts_value` (0.5230) | ✅ | Hash của danh sách font detect được |

---

## 21. Codecs

| Trường Hidemium | Lấy được? | API JS |
|---|:---:|---|
| `codecs.audio`, `codecs.video` | ✅ | `<video>.canPlayType('video/mp4; codecs="avc1.42E01E"')` → trả 'probably' / 'maybe' / '' |

---

## 22. Client Rects (chống fingerprint)

| Trường Hidemium | Lấy được? | Giải thích |
|---|:---:|---|
| `navigator.client_rects.value` (1.00029452) | ✅ | `element.getBoundingClientRect()` trả tọa độ float. Khác nhau theo zoom/DPI/font rendering. |
| `navigator.client_rects.mode` (off) | ❌ | Chế độ noise của Hidemium. |

---

## Tóm tắt: phân loại nhanh

### ✅ Lấy được hết bằng JS (thuần web, không cần permission)
- Toàn bộ `navigator.*` cơ bản (UA, platform, languages, hw concurrency, deviceMemory, maxTouchPoints, vendor…)
- `screen.*`, `window.inner/outer*`
- `Intl` (timezone, locale)
- `navigator.connection.*` (network info)
- Canvas hash, WebGL (gồm UNMASKED_VENDOR/RENDERER), WebGPU, AudioContext hash
- `speechSynthesis.getVoices()`
- `canPlayType` codecs
- `document.fonts`, font detection bằng span trick

### ⚠️ Cần permission / điều kiện
- Geolocation (cần user click allow)
- Media device labels (cần getUserMedia)
- Battery API (Chrome only, có thể bị disable)
- Public IP (cần fetch external API)
- WebRTC local IP (Chrome ẩn dưới mDNS từ 78+)

### ❌ Không thể lấy bằng JS web (chỉ Hidemium / native app làm được)
- **Registry Windows**: computer_name, machine_id, serial_number, mac_address
- **Phần cứng vật lý**: physical RAM thật, manufacturer, model laptop
- **TLS/Network**: JA3/JA4, SSL random, port LAN, proxy credentials
- **HTTP headers** của trang chính (Accept-Language order, Sec-CH-UA…)
- **DNS resolver** đang dùng
- **URL replacement** (Hidemium thay file JS thật bằng file fake)
- **Mode chống fingerprint** (canvas/webgl/audio/webrtc noise) – đây là Hidemium **can thiệp** chứ không **đọc**

---

## Tại sao browser cố tình giấu các thông tin này?

1. **Privacy**: nếu MAC/serial đọc được từ web → user bị track xuyên trang vĩnh viễn dù xóa cookie/đổi IP.
2. **Anti-fingerprinting**: từ 2018 (sau Apple iOS 13, Firefox Tor mode) các browser dần "đồng nhất hóa" output canvas/webgl/audio để hàng triệu user trả về giá trị giống nhau → khó track.
3. **Same-origin policy**: JS chỉ đọc được tài nguyên của origin hiện tại. Tài nguyên hệ thống (registry, hardware) nằm ngoài origin.
4. **Sandbox**: Chrome render process chạy trong sandbox không có quyền đọc registry / file system / network adapter info.

→ Muốn vượt sandbox: phải có code **native** chạy ngoài browser (extension native messaging, Electron, hoặc fork Chromium).
