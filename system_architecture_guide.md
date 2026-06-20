# HƯỚNG DẪN KIẾN TRÚC HỆ THỐNG & QUY TRÌNH KỸ THUẬT (HEULWEN AI)

Tài liệu này được biên soạn chi tiết nhằm giúp bạn hiểu rõ cấu trúc dự án, các luồng nghiệp vụ kỹ thuật, cơ chế hoạt động của AI (RAG, Embeddings, Holland Test) và chuẩn bị tốt nhất cho buổi bảo vệ đồ án chuyên ngành.

---

## I. CẤU TRÚC THƯ MỤC DỰ ÁN (PROJECT DIRECTORY STRUCTURE)

Dưới đây là sơ đồ tổ chức mã nguồn của hệ thống:

```text
d:\Đồ Án Chuyên Ngành\
├── .env.local                  # Lưu trữ biến môi trường bảo mật (Gemini Key, SMTP Mail)
├── server.ts                   # Mã nguồn Backend (Express.js + Socket.io + Gemini SDK)
├── package.json                # Quản lý thư viện phụ thuộc và scripts chạy dự án
├── tsconfig.json               # Cấu hình TypeScript cho Backend và Frontend
├── vite.config.ts              # Cấu hình đóng gói React bằng Vite
├── tailwind.config.js          # Cấu hình CSS Utility-First (Tailwind v4)
├── Heulwen_AI_System_Documentation.md # Tài liệu tổng quan hệ thống ngắn gọn
│
├── data/                       # Các file cơ sở dữ liệu cục bộ dạng JSON
│   ├── users.json              # Thông tin người dùng (Admin, Staff, Student)
│   ├── majors.json             # Danh mục hơn 50 ngành học Đại học Vinh
│   ├── faqs.json               # Câu hỏi thường gặp RAG
│   ├── posts.json              # Các bài viết, tin tức tuyển sinh
│   ├── live_chats.json         # Lịch sử chat thời gian thực giữa Thí sinh & Cán bộ
│   └── documents.json          # Kho tài liệu huấn luyện AI đã được vector hóa (Embeddings)
│
├── uploads/                    # Thư mục lưu trữ hình ảnh và văn bản upload thực tế
│   └── img_*.jpg, doc_*.txt    # Tài liệu văn bản thô + minh chứng học bạ của thí sinh
│
├── src/                        # Mã nguồn Frontend (React.js)
│   ├── main.tsx                # Điểm khởi đầu của ứng dụng React
│   ├── App.jsx                 # Routing chính và quản lý State toàn cục
│   ├── index.css               # Chứa custom styling và Tailwind CSS
│   │
│   ├── pages/                  # Các màn hình chính (Pages)
│   │   ├── Home.jsx            # Trang chủ tuyển sinh
│   │   ├── Majors.jsx          # Trang tra cứu ngành học
│   │   ├── FAQ.jsx             # Trang câu hỏi thường gặp
│   │   ├── Admission.jsx       # Trang đăng ký xét tuyển trực tuyến
│   │   ├── Admin.jsx           # Trang Dashboard quản trị của Admin / Staff
│   │   ├── Recommendation.jsx  # Trang trắc nghiệm Holland & tư vấn định hướng AI
│   │   └── DocumentViewer.jsx  # Trang quản lý văn bản RAG cho Admin
│   │
│   ├── components/             # Các component tái sử dụng
│   │   ├── layout/             # Navbar, Footer, SmartSearchModal
│   │   ├── chat/               # HeulwenChatbot (Chatbot AI ở góc màn hình)
│   │   ├── admin/              # LiveChatTab, FAQList, MajorList, MajorForm
│   │   └── majors/             # MajorRow
```

---

## II. LUỒNG NGHIỆP VỤ & SƠ ĐỒ HOẠT ĐỘNG (SYSTEM WORKFLOWS)

### 1. Luồng Chatbot AI hỗ trợ RAG (Retrieval-Augmented Generation)

Cơ chế RAG giúp AI chỉ trả lời các thông tin chính thống của Đại học Vinh bằng cách đối chiếu câu hỏi của người dùng với cơ sở dữ liệu tài liệu đã học.

```mermaid
sequenceDiagram
    autonumber
    actor User as Thí sinh
    participant FE as Frontend (React)
    participant BE as Backend (Express)
    participant DB as documents.json
    participant Gemini as Google Gemini API

    User->>FE: Gửi câu hỏi: "Học phí ngành CNTT là bao nhiêu?"
    FE->>BE: API POST /api/chat { message }
    Note over BE: Khởi tạo Gemini client<br/>Tạo vector embedding cho câu hỏi
    BE->>Gemini: API EmbedContent (Text -> Vector 768 chiều)
    Gemini-->>BE: Trả về vector embedding của câu hỏi
    Note over BE: Tính Cosine Similarity giữa câu hỏi<br/>với các chunks trong documents.json
    BE->>DB: Truy vấn các chunks có độ tương đồng cao nhất (> 0.6)
    DB-->>BE: Trả về 2-3 chunks văn bản chứa thông tin học phí CNTT
    Note over BE: Ghép ngữ cảnh (Context) vào Prompt hệ thống:<br/>"Dựa vào thông tin sau: {Context}... Hãy trả lời..."
    BE->>Gemini: API GenerateContent (System Prompt + Context + Chat History)
    Gemini-->>BE: Trả về câu trả lời đã được căn cứ thực tế
    BE->>FE: Trả về chuỗi Markdown câu trả lời
    FE->>User: Hiển thị câu trả lời lên khung chat
```

### 2. Luồng Trò chuyện trực tuyến (Live Chat qua WebSocket)

Khi AI không thể giải quyết câu hỏi phức tạp hoặc thí sinh yêu cầu gặp tư vấn viên, hệ thống chuyển sang Live Chat thời gian thực.

```mermaid
sequenceDiagram
    autonumber
    actor Student as Thí sinh
    actor Staff as Cán bộ tư vấn
    participant BE as Backend (Socket.io)
    participant DB as live_chats.json

    Student->>BE: Yêu cầu gặp tư vấn viên (Event: join_room { studentId })
    Note over BE: Tạo phiên chat mới với trạng thái "waiting"<br/>Lưu vào live_chats.json
    BE->>Staff: Phát tín hiệu có phòng chat mới (Event: chat_session_created)
    Staff->>BE: Cán bộ nhận phòng chat (Event: claim_session { studentId })
    Note over BE: Đổi trạng thái phiên thành "active"<br/>Gán assigned_staff_id
    BE->>Student: Thông báo: "Cán bộ [Tên] đã tham gia phòng"
    Student->>BE: Gửi tin nhắn (Event: send_message)
    BE->>DB: Ghi tin nhắn vào lịch sử phiên
    BE->>Staff: Chuyển tiếp tin nhắn thời gian thực (Event: receive_message)
    Staff->>BE: Phản hồi tin nhắn (Event: send_message)
    BE->>DB: Ghi tin nhắn cán bộ vào lịch sử
    BE->>Student: Chuyển tiếp tin nhắn thời gian thực (Event: receive_message)
    Staff->>BE: Nhấn "Hoàn thành" giải quyết xong (Event: resolve_session)
    Note over BE: Đổi trạng thái phiên thành "resolved"
    BE->>Student: Thông báo phiên chat đã kết thúc
```

### 3. Luồng Trắc nghiệm tính cách Holland AI & Tư vấn định hướng

```mermaid
graph TD
    A[Thí sinh vào trang định hướng] -->|Cổng kiểm tra đăng nhập| B{Đã đăng nhập qua Google?}
    B -->|Chưa| C[Hiện màn hình phủ mờ Glassmorphism & Nút Login]
    B -->|Rồi| D[Trả lời 18 câu hỏi trắc nghiệm sở thích]
    D -->|Submit| E[Frontend phân loại & Tính điểm 6 nhóm RIASEC]
    E --> F[Vẽ biểu đồ Radar trực quan bằng Recharts]
    E --> G[Gửi điểm RIASEC lên Backend]
    G --> H[Backend gửi cấu trúc điểm sang Gemini AI]
    H --> I[Gemini phân tích chuyên sâu tính cách & Gợi ý công việc]
    I --> J[Gemini tra cứu thông tin majors.json để chỉ ra ngành học Đại học Vinh phù hợp nhất]
    J --> K[Hiển thị kết quả chi tiết & Lời khuyên định hướng nghề nghiệp]
```

### 4. Luồng Phân tích văn bản thông minh (Smart RAG Document Upload)

```mermaid
graph LR
    A[Admin tải lên tài liệu PDF/DOCX/TXT] --> B[Backend sử dụng mammoth/pdf-parse trích xuất chữ thô]
    B --> C[Gemini AI phân tích trích xuất ngày ban hành tự động]
    B --> D[Gemini AI đối chiếu thông tin để tự động cập nhật majors.json]
    B --> E[Cắt nhỏ văn bản thô thành các Chunks có độ đè gối 150 ký tự]
    E --> F[Gửi Chunks lên Gemini Embedding API để lấy vector]
    F --> G[Lưu trữ Chunks + Vectors + Metadata vào documents.json]
```

---

## III. CHI TIẾT CÁC CƠ CHẾ KỸ THUẬT CỐT LÕI (TECHNICAL DEEP DIVE)

### 1. Vector Search trực tiếp trong Node.js (Không cần Vector DB)
* **Lý do**: Vì kho tài liệu tuyển sinh của trường Đại học Vinh có quy mô nhỏ (dưới vài trăm trang tài liệu), việc cài đặt và duy trì các cơ sở dữ liệu vector chuyên dụng như Pinecone, ChromaDB hay pgvector là dư thừa và làm tăng chi phí hạ tầng.
* **Giải pháp**: Hệ thống lưu các vector đặc trưng (768 chiều từ mô hình embedding của Google) trực tiếp trong file `documents.json`. Khi nhận câu hỏi, Backend tính toán độ tương đồng Cosine (Cosine Similarity) trực tiếp trên RAM:
  $$\text{Cosine Similarity} = \frac{A \cdot B}{\|A\| \|B\|}$$
* **Tốc độ**: Quá trình tìm kiếm vector tương tự trên RAM chỉ mất dưới **5ms**, cực kỳ tối ưu và nhẹ nhàng.

### 2. Thiết lập Hệ thống AI (Prompt Engineering)
Để AI hoạt động chuẩn xác như một cán bộ tư vấn tuyển sinh chính thức và từ chối các câu hỏi ngoài lề, prompt hệ thống trong `server.ts` được thiết lập vô cùng chặt chẽ:
* **Vai trò**: Trợ lý tư vấn tuyển sinh thông minh Heulwen AI của Trường Đại học Vinh.
* **Căn cứ dữ liệu**: Chỉ trả lời dựa trên thông tin ngữ cảnh được cung cấp (từ cơ chế RAG). Tuyệt đối không tự bịa ra thông tin.
* **Từ chối**: Nếu câu hỏi không liên quan đến tuyển sinh, học phí, ngành học hoặc hoạt động của Đại học Vinh, AI sẽ khéo léo từ chối trả lời và hướng dẫn thí sinh hỏi đúng trọng tâm.

### 3. Cơ chế Chống Spam & Kiểm duyệt Tin nhắn nhạy cảm
Hệ thống được thiết kế theo tiêu chuẩn phần mềm production thực tế với 3 lớp bảo vệ:
* **Tần suất (Rate Limit)**: Sử dụng cấu trúc lưu trữ tạm trên RAM (`ipRateLimit`) để giới hạn tối đa 1 tin nhắn/giây cho mỗi địa chỉ IP.
* **Chặn tin trùng lặp**: Lưu nội dung tin nhắn gần nhất. Nếu thí sinh gửi lại tin nhắn giống hệt trong vòng 10 giây sẽ bị cảnh báo và khóa chat tạm thời (30 giây).
* **Kiểm duyệt ngôn từ (Content Moderation)**:
  * Backend định nghĩa một mảng từ khóa nhạy cảm `SENSITIVE_KEYWORDS` (chứa các từ tục tĩu, chính trị, tệ nạn xã hội).
  * Trước khi gửi yêu cầu tới AI hoặc tư vấn viên, hệ thống sẽ kiểm tra. Nếu vi phạm, tin nhắn sẽ bị chặn ngay lập tức và hệ thống tự động phản hồi cảnh báo bằng màu đỏ nổi bật.

---

## IV. BÍ KÍP BẢO VỆ ĐỒ ÁN (GRADUATION DEFENSE Q&A)

Dưới đây là các câu hỏi mà hội đồng phản biện (các thầy cô) thường đặt ra và gợi ý trả lời chuyên nghiệp giúp bạn ghi điểm tuyệt đối:

#### Q1: Tại sao hệ thống lại sử dụng Database dạng các file JSON cục bộ thay vì SQL (MySQL/PostgreSQL) hay NoSQL (MongoDB)?
* **Trả lời**: 
  1. *Về mục tiêu dự án*: Đây là một hệ thống hướng đến việc tích hợp sâu với Trí tuệ nhân tạo (AI RAG). Dữ liệu dạng tài liệu (Document-based) như JSON cực kỳ tương thích với các cấu trúc dữ liệu mà mô hình ngôn ngữ lớn LLM làm việc (định dạng JSON thô dễ dàng đọc, ghi và nhúng vào ngữ cảnh prompt).
  2. *Về hiệu suất*: Đọc ghi trực tiếp file JSON thông qua module `fs` của Node.js giúp hệ thống chạy với tốc độ cực nhanh mà không gặp độ trễ kết nối mạng đến máy chủ cơ sở dữ liệu ngoài (Network Latency).
  3. *Dễ dàng triển khai*: Rút ngắn thời gian cấu hình, dễ dàng di chuyển (portable) và sao lưu toàn bộ dự án chỉ trong một thư mục duy nhất.

#### Q2: Cơ chế RAG hoạt động ra sao để giải quyết vấn đề "ảo giác" (Hallucination) của AI?
* **Trả lời**: 
  * "Ảo giác" xảy ra khi mô hình AI trả lời tự do dựa trên tri thức cũ hoặc tự suy đoán thông tin sai lệch. 
  * Để khắc phục, hệ thống triển khai RAG (Retrieval-Augmented Generation): Khi thí sinh đặt câu hỏi, hệ thống không gửi trực tiếp câu hỏi đó đến Gemini. Thay vào đó, Backend tìm kiếm các đoạn văn bản chính thống liên quan trong file `documents.json` (được trích xuất từ văn bản chính thức của trường).
  * Sau đó, hệ thống gộp các thông tin này làm **ngữ cảnh (Context/Grounding Data)** và yêu cầu Gemini chỉ được phép trả lời dựa trên những thông tin này. Nếu thông tin không có trong ngữ cảnh, AI bắt buộc phải trả lời là không biết, tuyệt đối không được tự suy diễn điểm chuẩn hoặc học phí.

#### Q3: WebSocket (Socket.io) giải quyết bài toán gì và hoạt động như thế nào trong module Live Chat?
* **Trả lời**:
  * Các yêu cầu HTTP truyền thống (REST API) hoạt động theo cơ chế Client-Request / Server-Response, không hỗ trợ giao tiếp hai chiều thời gian thực (real-time) hiệu quả vì Client phải liên tục gửi yêu cầu (polling) để kiểm tra xem có tin nhắn mới hay không, gây lãng phí băng thông.
  * Hệ thống sử dụng **WebSocket (Socket.io)** để thiết lập kết nối TCP song phương liên tục (persistent connection). Khi thí sinh gửi tin nhắn, Server sẽ nhận và chuyển tiếp (broadcast/emit) ngay lập tức đến cán bộ tuyển sinh đang trực tuyến thông qua sự kiện (event) với độ trễ dưới 200ms, giúp trải nghiệm nhắn tin mượt mà như Messenger hay Zalo.

#### Q4: Cơ chế đăng nhập bằng Google OAuth hoạt động như thế nào?
* **Trả lời**:
  * Ứng dụng tích hợp thư viện `@react-oauth/google` ở Frontend. Khi người dùng click đăng nhập, Google hiển thị pop-up yêu cầu xác thực.
  * Sau khi đăng nhập thành công, Google trả về một **Id Token** (JWT - JSON Web Token) cho Frontend.
  * Frontend gửi Id Token này về API Backend `/api/auth/google`. Backend giải mã Token này thông qua API của Google để lấy thông tin tài khoản (Email, Họ tên, Ảnh đại diện), kiểm tra và phân quyền tương ứng (`student`, `staff`, `admin`) rồi lưu vào cơ sở dữ liệu `users.json`.

#### Q5: Hãy giải thích thuật toán phân tích trắc nghiệm tính cách Holland RIASEC trong mã nguồn.
* **Trả lời**:
  * Trắc nghiệm Holland đo lường 6 nhóm sở thích nghề nghiệp: **R**ealistic (Kỹ thuật), **I**nvestigative (Nghiên cứu), **A**rtistic (Nghệ thuật), **S**ocial (Xã hội), **E**nterprising (Quản lý), **C**onventional (Nghiệp vụ).
  * Bộ câu hỏi gồm 18 câu (mỗi nhóm RIASEC tương ứng với 3 câu hỏi đặc trưng). Thí sinh lựa chọn mức độ phù hợp.
  * Frontend tính tổng điểm cho từng nhóm tính cách trong số 6 nhóm, chuyển đổi thang điểm thành phần trăm và hiển thị biểu đồ Radar trực quan (Radar Chart của thư viện Recharts).
  * Điểm số của 6 nhóm này được gửi lên Gemini AI cùng với prompt hướng dẫn nghiệp vụ để AI phân tích chuyên sâu về sự kết hợp giữa các nhóm điểm cao nhất, chỉ ra điểm mạnh cá nhân và gợi ý chính xác các ngành đào tạo tương ứng tại Đại học Vinh.

#### Q6: Làm thế nào hệ thống trích xuất văn bản thô từ tài liệu PDF/DOCX để đưa vào cơ sở dữ liệu RAG?
* **Trả lời**:
  * Đối với file văn bản thô `.txt`: Backend đọc trực tiếp dưới dạng chuỗi UTF-8.
  * Đối với file `.pdf`: Backend sử dụng thư viện `pdf-parse` để duyệt qua từng trang tài liệu, đọc cấu trúc cây thư mục nhị phân của PDF và trích xuất chuỗi chữ thô.
  * Đối với file `.docx`: Sử dụng thư viện `mammoth`. Thư viện này phân tích cấu trúc XML (WordprocessingML) bên trong file zip DOCX, chuyển đổi các thẻ văn bản paragraph (`<w:p>`) thành chuỗi chữ sạch, bỏ qua các thẻ định dạng phức tạp để giữ lại nội dung văn bản thuần túy chuẩn xác nhất.

---

## V. HƯỚNG DẪN CÀI ĐẶT & CHẠY DỰ ÁN NHANH (QUICKSTART)

Để chạy dự án demo hoặc cài đặt trên máy chấm điểm của Hội đồng:

1. **Cài đặt thư viện phụ thuộc**:
   ```bash
   npm install
   ```
2. **Cấu hình file môi trường `.env.local`**:
   Tạo file `.env.local` ở thư mục gốc và điền thông tin sau:
   ```env
   GEMINI_API_KEY="AIzaSy..." # Khóa API lấy từ Google AI Studio
   
   # Cấu hình Email gửi thông báo cho Cán bộ khi có chat mới (tùy chọn)
   SMTP_HOST="smtp.gmail.com"
   SMTP_PORT=587
   SMTP_USER="your-email@gmail.com"
   SMTP_PASS="your-app-password" # Mật khẩu ứng dụng Gmail
   ```
3. **Khởi chạy Server ở chế độ Phát triển (Dev Mode)**:
   ```bash
   npm run dev
   ```
   *Ứng dụng sẽ chạy tại địa chỉ: `http://localhost:3000`*

4. **Đóng gói sản phẩm (Build Production)**:
   ```bash
   npm run build
   ```
   *Bản build Frontend sẽ nằm trong thư mục `dist/`, còn Backend chạy file `dist/server.cjs`.*

5. **Chia sẻ dự án ra mạng Internet công cộng (Sử dụng Ngrok)**:
   Để người ngoài hoặc các thầy cô phản biện có thể thử nghiệm trực tiếp từ xa mà không cần cài đặt code trên máy họ, bạn có thể sử dụng `ngrok` để tạo một đường dẫn HTTP công khai trỏ về cổng `3000` đang chạy cục bộ:
   * **Bước 5.1**: Tải ngrok từ trang chủ `https://ngrok.com` và cài đặt.
   * **Bước 5.2**: Chạy câu lệnh sau trong CMD/PowerShell:
     ```bash
     ngrok http 3000
     ```
   * **Bước 5.3**: Copy đường link công khai dạng `https://xxxx-xxx.ngrok-free.app` được hiển thị trên màn hình ngrok và gửi cho người dùng trải nghiệm trực tiếp.
