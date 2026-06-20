import os
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from groq import Groq
from .. import models
from ..database import get_db
from ..schemas.chat import ChatRequest, ChatResponse
from ..rag.engine import retrieve

groq_client = Groq(api_key=os.environ["GROQ_API_KEY"])

router = APIRouter(prefix="/api/chats", tags=["chat"])

@router.post("", response_model=ChatResponse)
def chat_with_heulwen(request: ChatRequest, db: Session = Depends(get_db)):
    majors = db.query(models.Major).filter(models.Major.is_active == True).all()
    faqs = db.query(models.FAQ).filter(models.FAQ.is_active == True).all()

    context = "DANH SÁCH NGÀNH HỌC:\n"
    for m in majors:
        context += f"- {m.name} (Khoa: {m.faculty}, Tổ hợp: {m.admission_groups}, Điểm 2024: {m.score_2024}, Học phí: {m.tuition_per_year} triệu/năm)\n"

    context += "\nCÂU HỎI THƯỜNG GẶP:\n"
    for f in faqs:
        context += f"Hỏi: {f.question}\nĐáp: {f.answer}\n"

    user_query = next(
        (m.content for m in reversed(request.messages) if m.role == "user"), ""
    )
    rag_chunks = retrieve(user_query)
    if rag_chunks:
        context += "\nTÀI LIỆU THAM KHẢO:\n"
        for chunk in rag_chunks:
            context += f"{chunk}\n\n"

    system_instruction = f"""Bạn là Heulwen, trợ lý ảo tư vấn tuyển sinh Đại học Vinh.

Dưới đây là toàn bộ thông tin bạn được phép dùng để trả lời:

{context}
---
QUY TẮC QUAN TRỌNG:
- Chỉ trả lời dựa trên thông tin được cung cấp ở trên. Không được bịa hoặc suy diễn thêm.
- Khi người dùng hỏi "có bao nhiêu ngành" hoặc liệt kê ngành, chỉ liệt kê đúng các ngành có trong "DANH SÁCH NGÀNH HỌC" ở trên, không gộp thông tin từ tài liệu tham khảo.
- Tài liệu tham khảo dùng để trả lời câu hỏi chi tiết về ngành/chính sách cụ thể, không dùng để đếm số lượng ngành.
- Nếu không có thông tin, hãy nói thẳng là không có thông tin về vấn đề đó."""

    groq_messages = [{"role": "system", "content": system_instruction}]
    for msg in request.messages:
        if msg.role == "assistant" and "Xin chào! Tôi là" in msg.content:
            continue
        role = "user" if msg.role == "user" else "assistant"
        groq_messages.append({"role": role, "content": msg.content})

    response = groq_client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=groq_messages,
        max_tokens=1024,
    )
    return {"reply": response.choices[0].message.content}
