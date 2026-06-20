from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from .. import models
from ..database import get_db
from ..core.security import require_role
from ..schemas.faq import FAQCreate, FAQOut

router = APIRouter(prefix="/api/faqs", tags=["faqs"])

@router.get("", response_model=List[FAQOut])
def read_faqs(skip: int = 0, limit: int = 100, is_active: Optional[bool] = None, db: Session = Depends(get_db)):
    query = db.query(models.FAQ)
    if is_active is not None:
        query = query.filter(models.FAQ.is_active == is_active)
    return query.order_by(models.FAQ.order).offset(skip).limit(limit).all()

@router.post("", response_model=FAQOut)
def create_faq(faq: FAQCreate, db: Session = Depends(get_db), _: models.User = Depends(require_role("staff", "admin"))):
    db_faq = models.FAQ(**faq.model_dump())
    db.add(db_faq)
    db.commit()
    db.refresh(db_faq)
    return db_faq

@router.put("/{faq_id}", response_model=FAQOut)
def update_faq(faq_id: int, faq: FAQCreate, db: Session = Depends(get_db), _: models.User = Depends(require_role("staff", "admin"))):
    db_faq = db.query(models.FAQ).filter(models.FAQ.id == faq_id).first()
    if not db_faq:
        raise HTTPException(status_code=404, detail="FAQ not found")
    for key, value in faq.model_dump().items():
        setattr(db_faq, key, value)
    db.commit()
    db.refresh(db_faq)
    return db_faq

@router.delete("/{faq_id}")
def delete_faq(faq_id: int, db: Session = Depends(get_db), _: models.User = Depends(require_role("admin"))):
    db_faq = db.query(models.FAQ).filter(models.FAQ.id == faq_id).first()
    if not db_faq:
        raise HTTPException(status_code=404, detail="FAQ not found")
    db.delete(db_faq)
    db.commit()
    return {"ok": True}
