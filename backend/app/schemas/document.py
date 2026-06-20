from pydantic import BaseModel
from datetime import datetime

class DocumentOut(BaseModel):
    id: int
    filename: str
    original_name: str
    chunk_count: int
    created_at: datetime

    model_config = {"from_attributes": True}
