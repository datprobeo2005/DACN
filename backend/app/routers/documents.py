import uuid
from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from .. import models
from ..database import get_db
from ..core.security import require_role
from ..schemas.document import DocumentOut
from ..rag.engine import index_document, delete_document_chunks

UPLOAD_DIR = Path(__file__).parent.parent.parent / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)
ALLOWED_SUFFIXES = {".pdf", ".docx", ".txt"}

router = APIRouter(prefix="/api/documents", tags=["documents"])


@router.post("", response_model=DocumentOut)
def upload_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role("staff", "admin")),
):
    suffix = Path(file.filename).suffix.lower()
    if suffix not in ALLOWED_SUFFIXES:
        raise HTTPException(status_code=400, detail=f"Định dạng không hỗ trợ: {suffix}. Chỉ chấp nhận .pdf, .docx, .txt")

    stored_name = f"{uuid.uuid4().hex}{suffix}"
    file_path = UPLOAD_DIR / stored_name
    file_path.write_bytes(file.file.read())

    doc = models.Document(
        filename=stored_name,
        original_name=file.filename,
        chunk_count=0,
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    try:
        chunk_count = index_document(doc.id, file_path, suffix)
        doc.chunk_count = chunk_count
        db.commit()
        db.refresh(doc)
    except Exception as e:
        db.delete(doc)
        db.commit()
        file_path.unlink(missing_ok=True)
        raise HTTPException(status_code=500, detail=f"Lỗi xử lý tài liệu: {str(e)}")

    return doc


@router.get("", response_model=list[DocumentOut])
def list_documents(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role("staff", "admin")),
):
    return db.query(models.Document).order_by(models.Document.created_at.desc()).all()


@router.delete("/{doc_id}")
def delete_document(
    doc_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role("admin")),
):
    doc = db.query(models.Document).filter(models.Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Tài liệu không tồn tại")

    delete_document_chunks(doc_id)

    file_path = UPLOAD_DIR / doc.filename
    if file_path.exists():
        file_path.unlink()

    db.delete(doc)
    db.commit()
    return {"ok": True}
