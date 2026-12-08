<div align="center">

<img src="Video_Marketing_WEBAPP/smartlife-video/public/logo.png" width="88" alt="SmartLife logo" />

# SmartLife

**Một ngày của sinh viên, gói gọn trong một app.**

Lịch học, việc cần làm, chi tiêu, GPA, thói quen, nhật ký và một người bạn AI hiểu dữ liệu của chính bạn.

[**Dùng thử: smartlife.courses**](https://smartlife.courses) · [Tài liệu sản phẩm](docs/PRODUCT_BUSINESS.md) · [Kiến trúc](docs/SYSTEM_ARCHITECTURE.md)

![React](https://img.shields.io/badge/React-TypeScript-3178C6?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20RLS-3ECF8E?logo=supabase&logoColor=white)
![Gemini](https://img.shields.io/badge/AI-Gemini-8E75B2?logo=googlegemini&logoColor=white)
![Platforms](https://img.shields.io/badge/Web%20·%20PWA%20·%20Android%2FiOS%20·%20Windows-informational)

<img src="public/landing/hero-dashboard-1800.webp" alt="Bảng điều khiển SmartLife: Kanban, Pomodoro, ghi chú, thói quen trên cùng một màn hình" />

</div>

---

## Tóm tắt 30 giây

| | |
|---|---|
| **Sản phẩm** | Ứng dụng tự quản đời sống cho sinh viên đại học Việt Nam: web, PWA, mobile (Capacitor) và desktop Windows (Tauri) |
| **Vai trò của tôi** | Làm một mình từ đầu đến cuối: nghiên cứu người dùng, viết PRD, thiết kế UX/UI, lập trình, định giá, marketing (landing page, video ra mắt) |
| **Thời gian** | Từ 01/2026 đến nay, hơn 280 commit, sản phẩm đang chạy thật |
| **Điểm khác biệt** | Dữ liệu các phân hệ nối với nhau, nên AI tư vấn dựa trên điểm số, chi tiêu và lịch của chính người dùng chứ không trả lời chung chung |
| **Mô hình** | Freemium: phần thiết yếu miễn phí, trả phí cho AI và các công cụ nâng cao |

---

## 1. Vấn đề: một ngày, tám app

Tôi là sinh viên, và tôi để ý thấy một ngày của mình và bạn bè trông như thế này:

> Lịch học chụp màn hình trong thư viện ảnh. Chi tiêu ghi trong file Excel, được ba hôm thì bỏ. Deadline nằm trong Zalo nhóm. GPA tính tay bằng máy tính bỏ túi mỗi cuối kỳ. Nhật ký viết trên giấy. Nhạc học bài mở trên một app khác.

Mỗi công cụ đều tốt ở việc của nó. Vấn đề là **không công cụ nào nhìn thấy cả ngày của bạn**. Vì thế không ai trả lời được những câu sinh viên thật sự hỏi:

- *"Kỳ này mình phải được bao nhiêu điểm để ra trường bằng Giỏi?"*
- *"Tháng này mình tiêu lố ở đâu, và còn đủ tiền đến cuối tháng không?"*
- *"Với điểm số và tính cách của mình, nên đi theo nghề gì?"*

**Giả thuyết sản phẩm:** nếu gom dữ liệu học tập, thời gian và tiền bạc về một chỗ, thì một trợ lý AI có thể trả lời được những câu hỏi đó. Thứ giữ chân người dùng sẽ là các câu trả lời đó, chứ không phải số lượng tính năng.

## 2. Người dùng và việc họ cần làm

**Người dùng chính:** sinh viên đại học, ngân sách eo hẹp, dùng điện thoại là chính, laptop khi học. Họ đã có thói quen với Google Calendar, Google Tasks và Microsoft Sticky Notes.

| Khi tôi… | Tôi muốn… | Để… |
|---|---|---|
| bắt đầu một ngày | thấy lịch học, deadline và việc cần làm trên một màn hình | không bỏ sót gì |
| vừa mua ly trà sữa | ghi chi tiêu trong 3 giây, gõ như nói chuyện (`25k`) | không bỏ cuộc sau một tuần |
| có điểm giữa kỳ | biết ngay GPA đang ở đâu so với mục tiêu bằng cấp | điều chỉnh kịp trong kỳ |
| tối về mệt và rối | có người để hỏi, hiểu hoàn cảnh của mình | ra quyết định tốt hơn |

## 3. Nguyên tắc sản phẩm

Đây là các nguyên tắc tôi dùng để quyết định nên làm gì và **không** làm gì:

1. **Bắt đầu từ nơi người dùng đã ở.** Không bắt sinh viên bỏ Google Calendar hay Google Tasks. SmartLife đồng bộ hai chiều với chúng, và chỉ xin những quyền Google tối thiểu.
2. **Nhập liệu phải gần như không tốn công.** App quản lý chi tiêu thường chết vì người dùng lười nhập. Muốn có dữ liệu cho AI thì việc ghi chép phải nhanh hơn mở Excel.
3. **Đúng luật thật, không đúng gần đúng.** GPA tính theo đúng quy chế ĐHQGHN 2022, gồm cả những học phần không tính vào GPA và ngưỡng cảnh báo học vụ. Sai một chút là sinh viên mất niềm tin.
4. **Dữ liệu nhạy cảm được mặc định là riêng tư.** Nhật ký, CCCD, thẻ sinh viên và tài chính được bảo vệ ở tầng cơ sở dữ liệu, không chỉ ở giao diện.
5. **Miễn phí những gì dùng hằng ngày, thu phí những gì tốn chi phí.** Lịch, tài chính và Pomodoro miễn phí để tạo thói quen. AI mỗi lần gọi đều tốn tiền nên nằm ở gói trả phí.

## 4. Giải pháp: một ngày với SmartLife

Thay vì liệt kê tính năng, tôi thiết kế sản phẩm (và cả landing page) quanh một ngày của sinh viên.

### 07:00 · Lên kế hoạch
Kanban kéo thả, thời khoá biểu tuần, Pomodoro có nhạc lo-fi, thói quen hằng ngày, tất cả trên một bảng.

<img src="public/landing/story-kanban-1600.webp" alt="Kanban và thời khoá biểu" />

### 12:30 · Đồng bộ
Việc thêm trong SmartLife xuất hiện trong Google Tasks và Calendar, và ngược lại. Người dùng không phải bỏ công cụ cũ.

<img src="public/landing/story-google-1600.webp" alt="Đồng bộ hai chiều với Google Tasks và Calendar" />

### 17:30 · Tiền bạc
Gõ `50k + 1.5tr` thẳng vào ô số tiền, app tự tính và tự gán danh mục từ từ khoá tiếng Việt. Có ví, quỹ mục đích, chuyển tiền nội bộ, sổ ghi nợ và ngân sách theo danh mục.

<img src="public/landing/story-finance-1600.webp" alt="Tổng quan tài chính với ngân sách và biểu đồ thu chi" />

### 22:00 · Trò chuyện và định hướng
Bạn đồng hành AI đọc dữ liệu thật của người dùng (chi tiêu, mục tiêu, lịch, GPA) và **làm được việc**, không chỉ nói: thêm lịch, thêm việc, ghi giao dịch, mô phỏng GPA. Người dùng chọn nhân vật, kiểu quan hệ và cách xưng hô.

<img src="public/landing/story-ai-1600.webp" alt="SmartLife AI Advisor với tóm tắt tài chính và gợi ý lệnh" />

<details>
<summary><b>Các phân hệ khác</b> (bấm để xem)</summary>
<br/>

| GPA Tracker theo quy chế ĐHQGHN | Nhật ký có khoá PIN |
|---|---|
| <img src="public/landing/bento-gpa-1200.webp" alt="GPA Tracker" /> | <img src="public/landing/bento-journal-1200.webp" alt="Nhật ký" /> |
| **Mục tiêu** | **Kho lưu trữ cá nhân** |
| <img src="public/landing/bento-goals-1200.webp" alt="Mục tiêu" /> | <img src="public/landing/bento-storage-1200.webp" alt="Kho lưu trữ" /> |

Ngoài ra: Cố vấn nghề nghiệp AI (GPA + MBTI/DISC), tạo CV chuẩn ATS xuất PDF, xuất thời khoá biểu thành ảnh nền điện thoại, ví tài liệu số (QR, thẻ SV, CCCD), Sticky Notes trên Windows, bot Telegram, giao diện 3 ngôn ngữ (Việt, Anh, Hàn).

</details>

---

## 5. Những quyết định sản phẩm đáng kể

### 5.1. Nhập chi tiêu "như nói chuyện"
**Vấn đề:** người dùng bỏ app chi tiêu vì nhập liệu chậm, mà không có dữ liệu chi tiêu thì AI không tư vấn được gì.
**Quyết định:** ô số tiền là một bộ giải biểu thức hiểu `k`, `tr`, `+ - * /`, đi kèm bàn phím số tự làm trên mobile. Danh mục và biểu tượng được gợi ý từ từ khoá tiếng Việt (`trà sữa` → Ăn uống).
**Đánh đổi:** tốn thêm công làm bàn phím riêng thay vì dùng bàn phím hệ thống, nhưng đây là thao tác người dùng làm nhiều lần nhất mỗi ngày.

### 5.2. AI dùng dữ liệu của chính bạn, và làm được việc
**Vấn đề:** chatbot chung chung trả lời *"bạn nên lập ngân sách"*, điều sinh viên đã biết.
**Quyết định:** mỗi câu hỏi đi kèm ngữ cảnh lấy từ app (giao dịch, mục tiêu, lịch, GPA). AI được cấp công cụ (function calling) như `add_transaction`, `add_todo`, `add_timetable`, `simulate_gpa`, `calculate_needed_gpa` để biến lời khuyên thành hành động ngay trong app. Có 3 tốc độ trả lời (Nhanh, Nghĩ vừa, Nghĩ sâu) để cân bằng giữa chi phí và chất lượng.
**Đánh đổi:** gửi dữ liệu cá nhân cho AI là vấn đề riêng tư, nên AI là tính năng người dùng chủ động bật, có hạn mức rõ ràng, và key AI không bao giờ nằm ở phía trình duyệt.

### 5.3. GPA đúng theo quy chế, không phải "máy tính GPA"
Tôi viết riêng [tài liệu thiết kế hệ thống GPA](docs/GPA_System_Design.md) trước khi code: ba bước tính theo quy chế ĐHQGHN 2022, ba dạng cấu trúc điểm thành phần, ba loại "điểm trung bình" sinh viên hay nhầm, các học phần không tính vào GPA, và ngưỡng cảnh báo học vụ. Từ đó có tính năng **mô phỏng ngược**: cần bao nhiêu điểm ở các kỳ còn lại để đạt bằng Khá, Giỏi hay Xuất sắc.

### 5.4. Lắng nghe người dùng: Sticky Notes cho Windows
Đây là ví dụ rõ nhất về cách tôi làm việc với phản hồi. Sau [PRD](docs/sticky-notes/PRD.md) có mục tiêu đo được (≥ 10 note/người/tuần, 0 sự cố mất dữ liệu), tôi phát hành và nhận phản hồi qua 3 vòng từ người dùng thật. [Bản tổng hợp nghiên cứu](docs/sticky-notes/USER_RESEARCH.md) gồm:

- **Affinity mapping** các phản hồi thành 4 "việc cần làm" (ghi nhanh, đặt note trên màn hình, tin dữ liệu, xem lại).
- **Tìm nguyên nhân gốc:** cả 3 lỗi chặn ở 3 vòng nhìn bề ngoài khác nhau nhưng đều xuất phát từ **một** điểm yếu kiến trúc: kênh liên lạc giữa trang web và vỏ app Windows. Sửa tận gốc thay vì vá từng lỗi.
- **Ma trận tác động × công sức** để chọn việc làm ngay và việc để sang v0.2.
- **Kế hoạch usability test** 5 người, think-aloud, có tiêu chí đạt cụ thể cho từng nhiệm vụ.
- **Bài học quy trình:** build qua CI chưa đủ, mỗi bản phát hành cần checklist kiểm thử chấp nhận trên máy Windows thật.

### 5.5. Riêng tư ở tầng dữ liệu
- **Row Level Security** trên Supabase: mỗi người chỉ đọc và ghi được dữ liệu của mình, kể cả khi ai đó cố gọi API trực tiếp.
- **Nhật ký có khoá PIN riêng**, độc lập với khoá máy.
- **Key Gemini chỉ nằm ở server:** trình duyệt gửi JWT của người dùng tới proxy `/api/gemini`. Proxy kiểm tra gói, trừ hạn mức token và tự xoay vòng key khi gặp rate limit.

---

## 6. Mô hình kinh doanh

| | Miễn phí | Pro |
|---|---|---|
| Thời khoá biểu, Kanban, Pomodoro, nhạc | ✅ | ✅ |
| Tài chính: ví, quỹ, sổ nợ, chuyển tiền | ✅ | ✅ |
| Thói quen | Tối đa 3 | Không giới hạn |
| Nhật ký, AI Advisor, Cố vấn nghề nghiệp, CV ATS, mô phỏng GPA | | ✅ |

**Giá:** từ 59.000đ/tháng đến gói **"Sinh viên chăm chỉ" 499.000đ cho 4 năm** (khoảng 10.000đ/tháng). Gói 4 năm khớp với vòng đời một khoá đại học, và với người dùng là sinh viên thì cái giá họ nghĩ tới là "một ly trà sữa mỗi tháng".

**Vì sao cắt ở đây:** những gì giúp tạo thói quen hằng ngày đều miễn phí để người dùng ở lại. AI có chi phí cho mỗi lần gọi nên được đặt hạn mức theo ngày và tháng, có thêm gói AI Boost khi cần. Chi tiết: [PRICING.md](docs/PRICING.md).

## 7. Đo lường

| Câu hỏi | Chỉ số |
|---|---|
| Người dùng có quay lại mỗi ngày không? | Số ngày hoạt động mỗi tuần, chuỗi ngày (streak) thói quen |
| Nhập liệu có đủ nhẹ không? | Số giao dịch ghi được mỗi người mỗi tuần |
| AI có thật sự hữu ích không? | Tỉ lệ câu trả lời AI dẫn tới một hành động (thêm lịch, việc, giao dịch) |
| Sticky Notes có thành thói quen không? | ≥ 10 note/người/tuần, ≥ 15% note dùng "Tách task bằng AI", 0 sự cố mất dữ liệu |

---

## 8. Kiến trúc

```mermaid
flowchart LR
    subgraph Clients
        W[Web / PWA]
        M[Android / iOS<br/>Capacitor]
        D[Windows<br/>Tauri]
        T[Telegram bot]
    end
    subgraph Vercel
        FE[React + TypeScript + Vite]
        API[Serverless API<br/>Gemini proxy · cron · email]
    end
    SB[(Supabase<br/>Postgres + Auth + RLS)]
    G[Google Tasks<br/>& Calendar]
    AI[Gemini]
    FCM[Firebase<br/>Messaging]

    W & M & D --> FE
    FE <--> SB
    FE <--> G
    FE -- JWT --> API
    T --> API
    API -- kiểm tra gói, hạn mức --> SB
    API --> AI
    FE --> FCM
```

| Lớp | Công nghệ |
|---|---|
| Giao diện | React, TypeScript, Vite, TailwindCSS, dnd-kit, Tiptap, Lottie |
| Dữ liệu và đăng nhập | Supabase (Postgres, Auth, Row Level Security) |
| AI | Google Gemini qua proxy serverless, function calling, hạn mức theo gói |
| Nền tảng | PWA, Capacitor (Android/iOS), Tauri (Windows), tiện ích Chrome |
| Tích hợp | Google Tasks, Google Calendar, Google Sheets, Firebase Cloud Messaging, Telegram |
| Kiểm thử | Vitest cho các phần logic như máy tính biểu thức, Sticky Notes, chia sẻ task |

Cấu trúc thư mục chính:

```
src/
├── components/   # Giao diện theo phân hệ: finance, habits, journal, ai, landing, sticky…
├── services/     # Logic nghiệp vụ: gpaCalculator, walletService, aiEngine, googleTasksService…
├── hooks/        # useFocusTimer, useProAccess, useAudioPlayer…
└── i18n/         # Tiếng Việt, Anh, Hàn
api/              # Serverless: gemini proxy, cron, telegram, email
sql/              # Schema và RLS policy cho từng phân hệ
docs/             # PRD, nghiên cứu người dùng, kiến trúc, định giá
```

## 9. Bài học và hướng tiếp theo

**Những gì tôi học được**
- Gom nhiều tính năng chưa phải là sản phẩm. Giá trị chỉ xuất hiện khi dữ liệu giữa các phân hệ nói chuyện được với nhau.
- Người dùng so sánh mình với công cụ họ đang dùng (Microsoft Sticky Notes, Google Calendar). Chỉ một lỗi ở thao tác cơ bản là đủ mất niềm tin, nên thao tác cốt lõi phải được ưu tiên hơn tính năng mới.
- Viết tài liệu thiết kế trước khi code (GPA, Sticky Notes) giúp tôi phát hiện các trường hợp đặc biệt sớm hơn rất nhiều so với sửa lỗi sau.

**Đang làm tiếp**
- Chuẩn hoá ghi nhận sự kiện hành vi (hoàn thành task, bắt đầu/kết thúc phiên tập trung, vượt ngân sách, dùng AI) để đo các chỉ số ở mục 7 chính xác hơn.
- Usability test 5 người cho Sticky Notes v0.1.3.
- Chuyển quyền admin vào cơ sở dữ liệu, mở rộng test cho `gpaCalculator` và `subscriptionService`.

---

## Chạy trên máy

Cần Node.js 18 trở lên.

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # Vitest
npm run build
```

Tạo file `.env.local`:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
GEMINI_API_KEYS=your_gemini_api_key   # không có tiền tố VITE_ để key không lọt vào bundle phía trình duyệt
```

Khi deploy lên Vercel, thêm `GEMINI_API_KEYS` trong **Settings → Environment Variables**. Schema cơ sở dữ liệu và RLS policy nằm trong thư mục [`sql/`](sql/).

## Tài liệu

| Tài liệu | Nội dung |
|---|---|
| [PRODUCT_BUSINESS.md](docs/PRODUCT_BUSINESS.md) | Sản phẩm dưới góc nhìn business: người dùng, vấn đề, giá trị từng phân hệ |
| [SYSTEM_ARCHITECTURE.md](docs/SYSTEM_ARCHITECTURE.md) | Kiến trúc, luồng dữ liệu, AI pipeline, bảo mật |
| [GPA_System_Design.md](docs/GPA_System_Design.md) | Quy chế tính GPA ĐHQGHN và thiết kế luồng |
| [PRICING.md](docs/PRICING.md) | Gói dịch vụ, phân quyền tính năng, hạn mức AI |
| [Sticky Notes PRD](docs/sticky-notes/PRD.md) · [Nghiên cứu người dùng](docs/sticky-notes/USER_RESEARCH.md) | Một tính năng từ PRD đến phản hồi người dùng |
