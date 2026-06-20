from pydantic import BaseModel
from typing import Optional

class AdmissionInfoBase(BaseModel):
    title: str
    category: str
    content: str
    year: Optional[int] = None
    order: Optional[int] = None
    is_active: bool = True

class AdmissionInfoCreate(AdmissionInfoBase):
    pass

class AdmissionInfoOut(AdmissionInfoBase):
    id: int
    class Config:
        from_attributes = True
