from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from .. import models
from ..database import get_db
from ..core.security import require_role
from ..schemas.major import MajorCreate, MajorOut

router = APIRouter(prefix="/api/majors", tags=["majors"])

@router.get("", response_model=List[MajorOut])
def read_majors(skip: int = 0, limit: int = 100, is_active: Optional[bool] = None, db: Session = Depends(get_db)):
    query = db.query(models.Major)
    if is_active is not None:
        query = query.filter(models.Major.is_active == is_active)
    return query.offset(skip).limit(limit).all()

@router.get("/{major_id}", response_model=MajorOut)
def read_major(major_id: int, db: Session = Depends(get_db)):
    major = db.query(models.Major).filter(models.Major.id == major_id).first()
    if not major:
        raise HTTPException(status_code=404, detail="Major not found")
    return major

@router.post("", response_model=MajorOut)
def create_major(major: MajorCreate, db: Session = Depends(get_db), _: models.User = Depends(require_role("staff", "admin"))):
    db_major = models.Major(**major.model_dump())
    db.add(db_major)
    db.commit()
    db.refresh(db_major)
    return db_major

@router.put("/{major_id}", response_model=MajorOut)
def update_major(major_id: int, major: MajorCreate, db: Session = Depends(get_db), _: models.User = Depends(require_role("staff", "admin"))):
    db_major = db.query(models.Major).filter(models.Major.id == major_id).first()
    if not db_major:
        raise HTTPException(status_code=404, detail="Major not found")
    for key, value in major.model_dump().items():
        setattr(db_major, key, value)
    db.commit()
    db.refresh(db_major)
    return db_major

@router.delete("/{major_id}")
def delete_major(major_id: int, db: Session = Depends(get_db), _: models.User = Depends(require_role("admin"))):
    db_major = db.query(models.Major).filter(models.Major.id == major_id).first()
    if not db_major:
        raise HTTPException(status_code=404, detail="Major not found")
    db.delete(db_major)
    db.commit()
    return {"ok": True}
