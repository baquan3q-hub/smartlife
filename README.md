<div align="center">

<img src="docs/images/thumbnail.png" alt="SmartLife: a student's whole day in one app, with an AI companion, REST API and MCP server" />

# SmartLife

**A student's whole day in one app: schedule, tasks, money, GPA and habits, with an AI companion that works on your own data.**

*Một ngày của sinh viên, gói gọn trong một app, có trợ lý AI hiểu dữ liệu của chính bạn.*

[![Live demo](https://img.shields.io/badge/Live%20demo-smartlife.courses-111111?style=for-the-badge&logo=googlechrome&logoColor=white)](https://smartlife.courses)

![React](https://img.shields.io/badge/React-TypeScript-3178C6?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20RLS-3ECF8E?logo=supabase&logoColor=white)
![Gemini](https://img.shields.io/badge/AI-Gemini-8E75B2?logo=googlegemini&logoColor=white)
![MCP](https://img.shields.io/badge/MCP-18%20tools-8B5CF6)
![Platforms](https://img.shields.io/badge/Web%20·%20PWA%20·%20Android%2FiOS%20·%20Windows-informational)

![AI Literacy](https://img.shields.io/badge/AI%20Literacy-8B5CF6)
![AI Tools](https://img.shields.io/badge/AI%20Tools-8B5CF6)
![AI Automation](https://img.shields.io/badge/AI%20Automation-8B5CF6)
![Data Application](https://img.shields.io/badge/Data%20Application-8B5CF6)
![Analytical & Systems Thinking](https://img.shields.io/badge/Analytical%20%26%20Systems%20Thinking-2563EB)
![Creative Thinking](https://img.shields.io/badge/Creative%20Thinking-2563EB)
![Curiosity & Lifelong Learning](https://img.shields.io/badge/Curiosity%20%26%20Lifelong%20Learning-2563EB)
![Agility](https://img.shields.io/badge/Agility%20·%20Flexibility%20·%20Resilience-16A34A)
![Cooperation](https://img.shields.io/badge/Cooperation-16A34A)
![Product Thinking](https://img.shields.io/badge/Product%20Thinking-16A34A)

</div>

---

## At a glance

| | |
|---|---|
| **Problem** | A Vietnamese university student juggles about eight apps a day: timetable, to-dos, Google Calendar, a spending log, a GPA spreadsheet, habits, notes. Data never meets, so no tool can give advice that fits *this* student. |
| **Solution** | One app where the modules share data, so an AI companion can read your real schedule, spending and grades and **act** on them (add a task, log an expense, simulate GPA). The same data is open to Claude and Gemini through a scoped REST API and an MCP server. |
| **My role** | Solo: user research, PRDs, UX/UI, code, pricing, landing page and launch video. |
| **Timeline** | January 2026 to now. 291 commits (as of 8 Dec 2026), live in production. |
| **Result** | Live web app + PWA, Android/iOS build (Capacitor), Windows app (Tauri). 10+ modules, 30 in-app AI tools, 18 MCP tools, 41 database tables with Row Level Security, 5 paid plans. |
| **Recognition** | No awards to claim yet. Validation so far: 3 feedback rounds with a real primary user on the Windows Sticky Notes feature ([research notes](docs/sticky-notes/USER_RESEARCH.md)). |

## Screenshots

Taken from the live site, on pages anyone can open without an account.

| | |
|---|---|
| <img src="docs/images/live-landing-hero.webp" alt="SmartLife landing page hero" /> | <img src="docs/images/live-ai-companion.webp" alt="AI companion: pick a character and relationship style" /> |
| **Landing page.** The pitch is one sentence; the dashboard and phone mock-ups show real modules. | **AI companion.** Users pick a character and a relationship style (best friend, study buddy, senior, mentor). |
<p align="center"><img src="docs/images/live-pricing.webp" width="760" alt="Free vs Pro pricing" /><br/><sub><b>Pricing.</b> Free covers daily use; Pro starts at about 10,000 VND a month on the 4-year plan.</sub></p>

<img src="landingpage.png" alt="SmartLife connected to Google Tasks, Calendar, Sheets, Drive, Maps and Gemini" />

<sub>Marketing visual for the Google integrations. In code, Tasks and Calendar sync both ways; Sheets is used to archive notes (through the narrow `drive.file` scope).</sub>

## Telegram bot: reminders, notifications and finance through the API

The bot is a second front door to SmartLife. It talks to the same [REST API / tool layer](api/_lib/tools.js) as the MCP server, so it can only see and change what its API key allows.

<table>
<tr>
<td width="44%" valign="top"><img src="docs/images/telegram-bot.webp" alt="SmartLife Telegram bot: afternoon check-in and end-of-day summary with quick-reply buttons" /></td>
<td valign="top">

**Pushes reminders on a schedule.** Vercel Cron sends three messages a day ([`vercel.json`](vercel.json), [`cron-telegram.js`](api/cron-telegram.js)):
- **08:00** morning briefing: today's classes and events, top tasks, overdue tasks, balance, habits.
- **14:00** afternoon check-in: tasks due within 48 hours, overdue tasks, suggested goals for the afternoon.
- **22:00** end-of-day review: tasks done vs. open, available balance, a nudge to log today's spending.
- Outside those hours a manual run sends a deadline alert instead.

**Updates money in one line.** `/spend 45k ăn tối` logs an expense and updates the wallet balance the same way the app does. A voice message ("lunch was 45 thousand") is parsed by Gemini and saved only after the user taps **Confirm**.

**Answers from pre-approved data only.** Quick-reply buttons (Top tasks, Schedule, Overdue, Balance & spending, Habits, AI summary), commands (`/today`, `/finance`, `/overdue`) or free questions. Free questions go through Gemini function calling over the shared tools, and the bot is told to quote numbers from tool results rather than compute its own.

</td>
</tr>
</table>

**How access is configured**

| Setting | Effect |
|---|---|
| API key created in *Settings → AI & API*, stored as `SMARTLIFE_API_KEY` | The bot acts with that key's **scopes** only, e.g. `tasks:read` + `finance:write`. Sticky notes need their own `sticky:*` scope; `read:all` does not include them. Keys can be revoked any time. |
| `TELEGRAM_ALLOWED_CHAT_ID` | The bot answers one chat only; anyone else gets nothing. |
| `TELEGRAM_WEBHOOK_SECRET` | Telegram updates are accepted only with the secret header. |

Setup steps are in [`docs/api-v1.md`](docs/api-v1.md#8-bot-telegram--apitelegramjs).

## Skills in action

Skill groups follow the *World Economic Forum, Future of Jobs Report 2025*. Every row links to the place in this repo that shows it.

### 🟣 AI & Digital Fluency

| Skill | Evidence | Where |
|---|---|---|
| **AI Automation** | Personal API keys with **scopes** (`tasks:write`, `finance:read`, `sticky:read`…), SHA-256 hashed inside Postgres, 120 requests/minute per key. Users create and revoke them in *Settings → AI & API*. | [`sql/api_v1_external_ai.sql#L215`](sql/api_v1_external_ai.sql#L215) · [`ApiKeysTab.tsx`](src/components/settings/ApiKeysTab.tsx) |
| **AI Automation** | REST API `/api/v1` for tasks, finance, context and insights, with a public OpenAPI spec for GPT Actions or n8n. | [`api/v1/`](api/v1) · [`docs/api-v1.md`](docs/api-v1.md) |
| **AI Automation** | **MCP server with 18 tools** (Streamable HTTP, stateless) so Claude Code, Claude Desktop, claude.ai and Gemini CLI can read and write a user's tasks, money and sticky notes. Same scopes and rate limits as REST. | [`api/mcp.js`](api/mcp.js) · [`api/_lib/tools.js`](api/_lib/tools.js) |
| **AI Automation** | **Telegram bot** that reads and writes tasks and transactions with Gemini function calling, accepts voice messages, and shows a confirm button before saving a spoken expense. Three daily briefings (08:00, 14:00, 22:00) run on Vercel Cron. | [`api/telegram.js`](api/telegram.js) · [`api/cron-telegram.js`](api/cron-telegram.js) · [`vercel.json`](vercel.json) |
| **AI Tools** | In-app AI advisor with **30 function-calling tools** (`add_todo`, `add_transaction`, `simulate_gpa`, `add_calendar_event`, `render_chart`…) and three answer speeds (fast, medium, deep) to balance cost and quality. | [`toolDeclarations.ts`](src/services/ai/toolDeclarations.ts) |
| **AI Literacy** | The Gemini key never reaches the browser: a server proxy checks the user's plan, deducts token quota and switches to another key on rate-limit or quota errors. The AI is told to quote pre-computed totals instead of doing its own maths. | [`api/_lib/geminiClient.js`](api/_lib/geminiClient.js) · [`api/_lib/aiQuota.js`](api/_lib/aiQuota.js) · [`tools.js#L9`](api/_lib/tools.js#L9) |
| **Data Application** | Two-way sync with **Google Tasks** (pull into Kanban, push every edit back) and **Google Calendar**; notes archived to Google Sheets. | [`googleTasksService.ts#L805`](src/services/googleTasksService.ts#L805) · [`googleCalendarService.ts#L355`](src/services/googleCalendarService.ts#L355) · [`googleSheetsService.ts`](src/services/googleSheetsService.ts) |
| **Data Application** | 42 SQL files, **41 tables with Row Level Security** and 104 policies: each user can only touch their own rows, even through the raw API. | [`sql/`](sql) |

### 🔵 Human-centred Cognitive

| Skill | Evidence | Where |
|---|---|---|
| **Analytical & Systems Thinking** | Wrote a 670-line GPA design doc before coding: the VNU 2022 grading rules, three score structures, courses excluded from GPA, academic-warning thresholds. This made reverse simulation possible ("what grades do I need for a Good degree?"). | [`docs/GPA_System_Design.md`](docs/GPA_System_Design.md) |
| **Analytical & Systems Thinking** | Traced three different-looking Windows bugs from three feedback rounds to **one** root cause (the bridge between the web page and the Tauri shell) and fixed that instead of patching each bug. | [`USER_RESEARCH.md`](docs/sticky-notes/USER_RESEARCH.md) · [`src-tauri/`](src-tauri) |
| **Creative Thinking** | Expense input that reads like chat: `50k + 1.5tr` is parsed as a sum, and Vietnamese keywords suggest the category (`trà sữa` → Food). Custom number pad on mobile. | [`TransactionEntryModal.tsx#L41`](src/components/finance/TransactionEntryModal.tsx#L41) |
| **Curiosity & Lifelong Learning** | Market sizing (TAM ≈ 234 billion VND/yr, SAM ≈ 45.2 billion, SOM year 1 ≈ 99.5 million) written up while learning startup finance. | [`SmartLife_Startup_Pricing_TAM_SAM_SOM_v2.docx`](docs/SmartLife_Startup_Pricing_TAM_SAM_SOM_v2.docx) |

### 🟢 Self & Social

| Skill | Evidence | Where |
|---|---|---|
| **Product Thinking** | Freemium line drawn by cost: daily-habit features are free, AI costs money per call so it sits in Pro. **5 plans** from 59,000 VND/month to 499,000 VND for 4 years (one degree's length). | [`docs/PRICING.md`](docs/PRICING.md) · [`subscriptionService.ts`](src/services/subscriptionService.ts) |
| **Product Thinking** | PRD with measurable goals for Sticky Notes (≥ 10 notes per active user per week, 0 data-loss incidents) and an impact × effort matrix to cut scope for v0.2. | [`docs/sticky-notes/PRD.md`](docs/sticky-notes/PRD.md) |
| **Agility · Flexibility · Resilience** | Shipped to four platforms from one codebase and kept iterating after each round of feedback: 291 commits over 11 months, 65 of them in November 2026 alone. | [`capacitor.config.ts`](capacitor.config.ts) · [`src-tauri/tauri.conf.json`](src-tauri/tauri.conf.json) |
| **Cooperation** | Worked with a real user across three feedback rounds and planned a 5-person think-aloud usability test with pass criteria per task. | [`USER_RESEARCH.md`](docs/sticky-notes/USER_RESEARCH.md) |

## Product thinking

**Who it is for.** Vietnamese university students on a tight budget, phone first, laptop for study, already living in Google Calendar, Google Tasks and Microsoft Sticky Notes.

**Key decisions and trade-offs**

1. **Meet students where they already are.** SmartLife syncs both ways with Google Tasks and Calendar instead of asking users to move. *Trade-off:* sync code is the hardest part to keep correct, and it needs Google OAuth scopes, so I limited Drive access to `drive.file` (only files the app creates).
2. **AI that acts on your data, not generic advice.** Each question carries context from the app, and the model can call tools to change things. *Trade-off:* personal data goes to an AI provider, so AI is opt-in, quota-limited per plan, and the key lives only on the server.
3. **Open the data to other AI tools (API + MCP) instead of building every AI feature myself.** A user can plug SmartLife into Claude or Gemini CLI. *Trade-off:* a public API is a security surface, so keys are scoped, hashed in the database, rate-limited, and sticky notes are excluded from `read:all` because they are often private.
4. **Free what builds the habit, charge for what costs money.** Timetable, Kanban, finance and Pomodoro are free; AI, journal and career tools are Pro. *Trade-off:* fewer reasons to pay early, accepted because retention comes first for a student product.

## How it works

```mermaid
flowchart LR
    subgraph Clients
        W["Web / PWA"]
        M["Android / iOS (Capacitor)"]
        D["Windows (Tauri)"]
    end
    subgraph External["External AI"]
        C["Claude · Gemini CLI (MCP)"]
        N["GPT Actions · n8n (REST)"]
        T["Telegram bot"]
    end
    subgraph Vercel
        FE["React + TypeScript + Vite"]
        GP["Gemini proxy: plan check, quota, key rotation"]
        V1["REST /api/v1 + MCP /api/mcp: scoped API keys"]
    end
    SB[("Supabase: Postgres + Auth + RLS")]
    G["Google Tasks, Calendar, Sheets"]
    AI["Gemini"]

    W & M & D --> FE
    FE <--> SB
    FE <-->|two-way sync| G
    FE -->|user JWT| GP --> AI
    C & N & T --> V1
    T --> AI
    V1 -->|"SQL functions check key + scope"| SB
```

## Results and honest limits

**What exists today**
- A working product at [smartlife.courses](https://smartlife.courses), with a Windows app and mobile builds from the same codebase.
- An AI layer that can act, not only answer: 30 in-app tools, plus an 18-tool MCP server, a REST API and a Telegram bot that share one permission model (scoped API keys checked inside Postgres).
- Written product artefacts: PRD, user research synthesis, GPA system design, pricing and market sizing.

**Limits I want to be clear about**
- **No usage numbers yet.** Behaviour-event tracking is still being standardised, so I do not publish active-user or retention figures.
- **User research is small.** The Sticky Notes findings come from 3 rounds with one primary user; the 5-person usability test is planned, not done.
- **AI helped write the code.** I used AI coding assistants heavily (64 of 291 commits carry a Claude co-author line). Product decisions, specs, data model, pricing and testing on real devices are mine.
- **Test coverage is partial.** 22 test files cover logic such as the expense calculator, sticky notes, task sharing and the AI quota; GPA and subscription logic still need tests.
- **Some admin rules still live in front-end code** rather than the database; moving them is on the roadmap.
- The Gemini consumer app (gemini.google.com) cannot call external APIs yet, so Gemini users connect through Gemini CLI or AI Studio.

## Tech stack

| Layer | Tech |
|---|---|
| Front end | React, TypeScript, Vite, TailwindCSS, dnd-kit, Tiptap, Lottie |
| Data & auth | Supabase (Postgres, Auth, Row Level Security, Realtime) |
| AI | Google Gemini through a serverless proxy, function calling, per-plan quotas; MCP server; REST API v1 |
| Platforms | PWA, Capacitor (Android/iOS), Tauri (Windows), Chrome extension |
| Integrations | Google Tasks, Google Calendar, Google Sheets, Firebase Cloud Messaging, Telegram |
| Tests | Vitest |

## Run locally

Requires Node.js 18+.

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # Vitest
npm run build
```

Create `.env.local`:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
GEMINI_API_KEYS=your_gemini_api_key   # no VITE_ prefix, so the key never ends up in the browser bundle
```

`npm run dev` does not serve `/api/*`; use `vercel dev` for the API, MCP server and bot. Database schema and RLS policies are in [`sql/`](sql). API setup: [`docs/api-v1.md`](docs/api-v1.md).

---

<details>
<summary><b>🇻🇳 Bản tiếng Việt chi tiết</b> (bấm để mở)</summary>
<br/>

## Tóm tắt 30 giây

| | |
|---|---|
| **Sản phẩm** | Ứng dụng tự quản đời sống cho sinh viên đại học Việt Nam: web, PWA, mobile (Capacitor) và desktop Windows (Tauri) |
| **Vai trò của tôi** | Làm một mình từ đầu đến cuối: nghiên cứu người dùng, viết PRD, thiết kế UX/UI, lập trình, định giá, marketing (landing page, video ra mắt) |
| **Thời gian** | Từ 01/2026 đến nay, 291 commit (tính đến 08/12/2026), sản phẩm đang chạy thật |
| **Điểm khác biệt** | Dữ liệu các phân hệ nối với nhau, nên AI tư vấn dựa trên điểm số, chi tiêu và lịch của chính người dùng chứ không trả lời chung chung |
| **Mô hình** | Freemium: phần thiết yếu miễn phí, trả phí cho AI và các công cụ nâng cao |

---

## 1. Vì sao tôi làm SmartLife

Nói thật thì SmartLife bắt đầu từ nhu cầu của chính tôi. Là sinh viên, tôi cần vài công cụ để quản lý việc học và cuộc sống hằng ngày cho thuận tiện, và tôi muốn chúng hoạt động đúng theo cách mình cần. Vì thế tôi tự làm lấy.

Lý do thứ hai là tôi muốn học cách làm ra một sản phẩm thật: tự nghĩ ra vấn đề, tự thiết kế, tự code, đưa cho người khác dùng thử rồi sửa theo phản hồi của họ. Làm SmartLife là cách tôi rèn những kỹ năng đó qua từng phiên bản.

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

### 5.6. Mở dữ liệu cho AI bên ngoài: API key, REST API và MCP
- **API key cá nhân có scope** (`tasks:write`, `finance:read`, `sticky:read`…), băm SHA-256 ngay trong Postgres, giới hạn 120 request/phút/key. Tạo và thu hồi trong *Cài đặt → AI & API* ([`sql/api_v1_external_ai.sql`](sql/api_v1_external_ai.sql), [`ApiKeysTab.tsx`](src/components/settings/ApiKeysTab.tsx)).
- **REST API `/api/v1`** cho task, tài chính, ngữ cảnh và insight, có OpenAPI công khai ([`docs/api-v1.md`](docs/api-v1.md)).
- **MCP server 18 tool** để Claude Code, Claude Desktop, claude.ai và Gemini CLI đọc, ghi task, giao dịch và ghi chú dán ([`api/mcp.js`](api/mcp.js), [`api/_lib/tools.js`](api/_lib/tools.js)).
- **Bot Telegram** dùng chung bộ tool đó ([`api/telegram.js`](api/telegram.js), [`api/cron-telegram.js`](api/cron-telegram.js)):
  - **Nhắc việc và đẩy thông báo** qua Vercel Cron: 8h tóm tắt buổi sáng, 14h nhắc task sắp đến hạn trong 48 giờ và task quá hạn, 22h tổng kết ngày kèm số dư. Ngoài các khung giờ đó, chạy tay sẽ gửi cảnh báo hạn chót.
  - **Cập nhật tài chính:** `/spend 45k ăn tối` ghi chi tiêu và cập nhật số dư ví như trong app. Gửi giọng nói thì Gemini tách số tiền và danh mục, người dùng bấm **Xác nhận** mới ghi.
  - **Chỉ truy xuất dữ liệu đã cho phép:** bot dùng API key có scope do người dùng tạo (`SMARTLIFE_API_KEY`) và chỉ trả lời một chat (`TELEGRAM_ALLOWED_CHAT_ID`). Nút trả lời nhanh, lệnh `/today`, `/finance`, `/overdue` hoặc câu hỏi tự do đều đi qua các tool dùng chung.

  <img src="docs/images/telegram-bot.webp" width="360" alt="Bot Telegram SmartLife: nhắc việc buổi chiều và tổng kết cuối ngày" />
- **Đánh đổi:** API công khai là bề mặt tấn công, nên key có scope, được băm trong DB, có rate limit, và ghi chú dán không nằm trong `read:all` vì thường là nội dung riêng tư.

### 5.7. Về việc dùng AI khi viết code
Tôi dùng trợ lý AI để viết phần lớn code (64/291 commit có dòng đồng tác giả Claude). Quyết định sản phẩm, đặc tả, mô hình dữ liệu, định giá và kiểm thử trên thiết bị thật là phần việc của tôi.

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

</details>
