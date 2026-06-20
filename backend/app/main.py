from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from . import models
from .database import engine, get_db
from .core.seed import seed_db
from .routers import auth, majors, faqs, admission, chat, documents

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Heulwen API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(auth.users_router)
app.include_router(majors.router)
app.include_router(faqs.router)
app.include_router(admission.router)
app.include_router(chat.router)
app.include_router(documents.router)

@app.on_event("startup")
def startup_event():
    db = next(get_db())
    try:
        seed_db(db)
    finally:
        db.close()
