from sqlalchemy import Boolean, Column, Integer, String, Float, Text, DateTime
from datetime import datetime
from .database import Base

class Major(Base):
    __tablename__ = "majors"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    faculty = Column(String)
    code = Column(String)
    category = Column(String)
    admission_groups = Column(String)
    score_2023 = Column(Float, nullable=True)
    score_2024 = Column(Float, nullable=True)
    quota = Column(Integer, nullable=True)
    tuition_per_year = Column(Float, nullable=True)
    duration_years = Column(Integer, nullable=True)
    description = Column(Text, nullable=True)
    career_prospects = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True)

class FAQ(Base):
    __tablename__ = "faqs"

    id = Column(Integer, primary_key=True, index=True)
    question = Column(String, index=True)
    answer = Column(Text)
    category = Column(String)
    order = Column(Integer, nullable=True)
    is_active = Column(Boolean, default=True)

class AdmissionInfo(Base):
    __tablename__ = "admission_info"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    category = Column(String)
    content = Column(Text)
    year = Column(Integer, nullable=True)
    order = Column(Integer, nullable=True)
    is_active = Column(Boolean, default=True)

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    google_id = Column(String, unique=True, index=True)
    email = Column(String, unique=True, index=True)
    name = Column(String)
    picture = Column(String, nullable=True)
    role = Column(String, default="user")  # "user" | "staff" | "admin"
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String)
    original_name = Column(String)
    chunk_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
