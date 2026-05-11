# Browser Fingerprint Collector

Một dự án web nhỏ, **không cần build tool**, dùng JavaScript thuần để thu thập **toàn bộ thông tin trình duyệt có thể đọc được từ phía client** – tương tự cách FingerprintJS, ClientJS, Hidemium… làm.

## Cách chạy

Chỉ cần serve thư mục bằng bất kỳ static server nào (vì có dùng `fetch`, WebRTC, Permissions API – một số browser sẽ chặn nếu mở trực tiếp `file://`):

```bash
# Cách 1: dùng Python
python -m http.server 8000

# Cách 2: dùng Node
npx serve .

# Cách 3: dùng PHP
php -S localhost:8000
```

Sau đó mở `http://localhost:8000`.

## Những gì script lấy được (✅)

| Nhóm | Trường tiêu biểu |
|------|------------------|
| **Navigator** | userAgent, platform, languages, hardwareConcurrency, deviceMemory, maxTouchPoints, vendor, product, doNotTrack, webdriver |
| **UA Client Hints** | brands, mobile, platform, architecture, bitness, model, platformVersion, fullVersionList |
| **Screen / Window** | width, height, availWidth/Height, colorDepth, pixelDepth, devicePixelRatio, inner/outer size |
| **Time / Locale** | timezone (Intl), timezoneOffsetMin, locale |
| **Network Information** | type, effectiveType, downlink, downlinkMax, rtt, saveData |
| **Battery** | charging, chargingTime, dischargingTime, level |
| **Storage** | quota, usage (StorageManager.estimate) |
| **Plugins / MimeTypes** | name, filename, description |
| **Canvas Fingerprint** | hash SHA-256 của ảnh canvas vẽ text |
| **WebGL** | vendor, renderer, UNMASKED_VENDOR/RENDERER, version, extensions, max* params |
| **WebGPU** | adapter.info (vendor, architecture, device), features, limits |
| **AudioContext** | hash từ OfflineAudioContext + DynamicsCompressor |
| **Media Devices** | enumerateDevices() – kind, deviceId, groupId, label |
| **Speech Voices** | speechSynthesis.getVoices() |
| **WebRTC IPs** | local IP (mDNS) + public IP qua STUN |
| **Public IP** | gọi `https://api.ipify.org` |
| **Geolocation** | latitude/longitude (cần permission) |
| **Permissions** | trạng thái của geolocation, camera, mic, clipboard, notifications… |
| **Fonts** | dùng kỹ thuật so sánh kích thước `<span>` để dò ~50 font phổ biến |
| **Codecs** | `canPlayType` với MP4/WebM/Opus/Vorbis/FLAC/AAC/H.264/H.265/AV1… |

Cuối cùng tạo ra `_fingerprintHash` (SHA-256) làm device-id cố định cho người dùng.

## Những gì **KHÔNG** lấy được từ JS trình duyệt (❌)

Đây là các trường có trong profile Hidemium bạn dán nhưng **không thể đọc bằng JavaScript thuần** trong trang web bình thường:

- `registry.computer_name` (tên máy DESKTOP-…)
- `registry.serial_number`, `registry.machine_id`
- `registry.mac_address`, `app.mac_address`
- `app.serial_number`, `app.computer_name`
- `ssl.ja4`, `ssl.random_number` (TLS handshake – chỉ server thấy)
- `port_protect` (danh sách port LAN)
- `proxy.user`, `proxy.pass`
- `header.value` / `header.domain_nofake` (chỉ sửa được ở tầng network)
- Việc **cố định** giá trị canvas/webgl/audio/clientRects/fontsValue (đây là chống fingerprint, cần intercept Web API)

Để đọc được những trường trên, cần một trong các giải pháp sau (mức quyền tăng dần):

1. **Browser Extension** với permission `nativeMessaging` + một native helper (.exe/.app) → đọc được registry, MAC, serial qua WMIC / `getmac` / `wmic bios get serialnumber`.
2. **Electron / Tauri / CEF** app: chạy như một desktop app, dùng `os.networkInterfaces()`, `child_process.exec('getmac')`, `systeminformation` package.
3. **Chromium fork** (cách Hidemium / AdsPower / GoLogin / Multilogin làm): patch trực tiếp source code Chromium để override các Web API → tạo profile giả.
4. **Server-side fingerprint**: TLS JA3/JA4, HTTP/2 fingerprint, header order – chỉ server thấy được.

## Cấu trúc dự án

```
getInforBrowser/
├── index.html           # Trang hiển thị
├── styles.css           # Theme tối, modern
├── README.md
└── src/
    ├── collector.js     # Module thu thập (BrowserCollector.collectAll)
    ├── ui.js            # Render card key-value + JSON
    └── main.js          # Entry, gắn event nút Refresh / Copy / Download
```

## Dùng riêng module collector

```html
<script src="src/collector.js"></script>
<script>
  BrowserCollector.collectAll({ askGeo: true }).then(data => {
    console.log(data);
    fetch('/api/fingerprint', { method: 'POST', body: JSON.stringify(data) });
  });
</script>
```

## Ghi chú pháp lý

Việc thu thập fingerprint trình duyệt thuộc phạm vi điều chỉnh của **GDPR (EU), CCPA (California), Nghị định 13/2023/NĐ-CP (VN)**… Khi triển khai trên trang thật cần:

- Hiển thị **consent banner** trước khi gọi `collectAll()`.
- Ghi vào privacy policy rõ thông tin nào được thu thập, lưu bao lâu, dùng cho mục đích gì.
- Không dùng để giả mạo / vượt KYC / vượt anti-fraud của bên thứ ba.

Mục đích đúng đắn của script này: **học cách hoạt động của fingerprinting**, làm hệ thống **anti-fraud / bot-detection** cho chính sản phẩm của bạn, hoặc kiểm thử anti-detect browser.
