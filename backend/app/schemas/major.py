from pydantic import BaseModel
from typing import Optional

class MajorBase(BaseModel):
    name: str
    faculty: str
    code: str
    category: str
    admission_groups: str
    score_2023: Optional[float] = None
    score_2024: Optional[float] = None
    quota: Optional[int] = None
    tuition_per_year: Optional[float] = None
    duration_years: Optional[int] = None
    description: Optional[str] = None
    career_prospects: Optional[str] = None
    is_active: bool = True

class MajorCreate(MajorBase):
    pass

class MajorOut(MajorBase):
    id: int
    class Config:
        from_attributes = True
