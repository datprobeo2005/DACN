# Heulwen - Website Tư Vấn Tuyển Sinh Đại Học Vinh

Website hỗ trợ tư vấn tuyển sinh trực tuyến, tích hợp chatbot AI (Gemini), đăng nhập Google, và quản trị nội dung.

## Công nghệ sử dụng

| Phần | Công nghệ |
|------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, shadcn/ui |
| Backend | FastAPI, SQLAlchemy, ChromaDB (RAG) |
| AI | Google Gemini API, GROQ |
| Auth | Google OAuth 2.0, JWT |

---

## Yêu cầu cài đặt

- **Python** >= 3.10
- **Node.js** >= 18
- **npm** >= 9

---

## Hướng dẫn cài đặt

### 1. Clone repository

```bash
git clone https://github.com/Curtiamm/DoAnChuyenNganhChungDat.git
cd DoAnChuyenNganhChungDat
```

---

### 2. Cài đặt Backend

```bash
cd backend
```

Tạo và kích hoạt môi trường ảo:

```bash
# Windows
python -m venv venv 
venv\Scripts\activate

# macOS/Linux
python -m venv venv
source venv/bin/activate
```

Cài dependencies:

```bash
pip install -r requirements.txt
```

Tạo file `.env` từ template:

```bash
cp .env.example .env
```

Mở file `backend/.env` và điền thông tin:

```env
GROQ_API_KEY=your_groq_api_key_here
GOOGLE_CLIENT_ID=your_google_client_id_here
JWT_SECRET_KEY=your_secret_key_here
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=10080
```

> Lấy GROQ API key tại: https://console.groq.com  
> Lấy Google Client ID tại: https://console.cloud.google.com

Chạy backend:

```bash
uvicorn app.main:app --reload --port 8000
```

Backend sẽ chạy tại: `http://localhost:8000`  
API docs tại: `http://localhost:8000/docs`

---

### 3. Cài đặt Frontend

Mở terminal mới:

```bash
cd frontend
npm install
```

Tạo file `.env` từ template:

```bash
cp .env.example .env
```

Mở file `frontend/.env` và điền thông tin:

```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
VITE_GOOGLE_CLIENT_ID=your_google_client_id_here
```

> Lấy Gemini API key tại: https://aistudio.google.com

Chạy frontend:

```bash
npm run dev
```

Frontend sẽ chạy tại: `http://localhost:5173`

---

## Cấu trúc thư mục

```
DoAnChuyenNganhChungDat/
├── backend/
│   ├── app/
│   │   ├── core/        # Bảo mật, JWT, seed data
│   │   ├── routers/     # API endpoints
│   │   ├── schemas/     # Pydantic schemas
│   │   ├── rag/         # RAG engine (ChromaDB)
│   │   ├── models.py    # Database models
│   │   ├── database.py  # Kết nối DB
│   │   └── main.py      # Entry point
│   ├── chroma_db/       # Vector database
│   ├── uploads/         # File tài liệu upload
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── api/         # Gọi API backend
    │   ├── components/  # UI components
    │   ├── pages/       # Các trang
    │   ├── hooks/       # Custom hooks
    │   └── lib/         # Auth context, utilities
    ├── package.json
    └── .env.example
```

---

## Tính năng chính

- Chatbot AI tư vấn tuyển sinh (Gemini + RAG)
- Đăng nhập bằng Google OAuth
- Xem thông tin ngành học, học phí, điểm chuẩn
- Hỏi đáp FAQ
- Trang quản trị (Admin): quản lý ngành, FAQ, tài liệu, người dùng

---

## Lưu ý

- Không commit file `.env` lên GitHub — file này chứa API key bí mật
- Các file `.env.example` là template mẫu, không chứa key thật
- Backend phải chạy trước khi dùng frontend
