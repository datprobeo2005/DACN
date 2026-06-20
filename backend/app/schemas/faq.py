from pydantic import BaseModel
from typing import Optional

class FAQBase(BaseModel):
    question: str
    answer: str
    category: str
    order: Optional[int] = None
    is_active: bool = True

class FAQCreate(FAQBase):
    pass

class FAQOut(FAQBase):
    id: int
    class Config:
        from_attributes = True
