from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from .. import models
from ..database import get_db
from ..core.security import require_role
from ..schemas.admission import AdmissionInfoCreate, AdmissionInfoOut

router = APIRouter(prefix="/api/admission", tags=["admission"])

@router.get("", response_model=List[AdmissionInfoOut])
def read_admission(skip: int = 0, limit: int = 100, is_active: Optional[bool] = None, db: Session = Depends(get_db)):
    query = db.query(models.AdmissionInfo)
    if is_active is not None:
        query = query.filter(models.AdmissionInfo.is_active == is_active)
    return query.order_by(models.AdmissionInfo.order).offset(skip).limit(limit).all()

@router.get("/{info_id}", response_model=AdmissionInfoOut)
def read_admission_info(info_id: int, db: Session = Depends(get_db)):
    info = db.query(models.AdmissionInfo).filter(models.AdmissionInfo.id == info_id).first()
    if not info:
        raise HTTPException(status_code=404, detail="AdmissionInfo not found")
    return info

@router.post("", response_model=AdmissionInfoOut)
def create_admission_info(info: AdmissionInfoCreate, db: Session = Depends(get_db), _: models.User = Depends(require_role("staff", "admin"))):
    db_info = models.AdmissionInfo(**info.model_dump())
    db.add(db_info)
    db.commit()
    db.refresh(db_info)
    return db_info

@router.put("/{info_id}", response_model=AdmissionInfoOut)
def update_admission_info(info_id: int, info: AdmissionInfoCreate, db: Session = Depends(get_db), _: models.User = Depends(require_role("staff", "admin"))):
    db_info = db.query(models.AdmissionInfo).filter(models.AdmissionInfo.id == info_id).first()
    if not db_info:
        raise HTTPException(status_code=404, detail="AdmissionInfo not found")
    for key, value in info.model_dump().items():
        setattr(db_info, key, value)
    db.commit()
    db.refresh(db_info)
    return db_info

@router.delete("/{info_id}")
def delete_admission_info(info_id: int, db: Session = Depends(get_db), _: models.User = Depends(require_role("admin"))):
    db_info = db.query(models.AdmissionInfo).filter(models.AdmissionInfo.id == info_id).first()
    if not db_info:
        raise HTTPException(status_code=404, detail="AdmissionInfo not found")
    db.delete(db_info)
    db.commit()
    return {"ok": True}
