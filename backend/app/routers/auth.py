import os
import httpx
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from .. import models
from ..database import get_db
from ..core.security import create_access_token, get_current_user, require_role
from ..schemas.auth import GoogleAuthRequest, TokenResponse, UserOut, RoleUpdate

GOOGLE_CLIENT_ID = os.environ.get("GOOGLE_CLIENT_ID", "")

router = APIRouter(prefix="/api/auth", tags=["auth"])
users_router = APIRouter(prefix="/api/users", tags=["users"])

async def _verify_google_token(id_token: str) -> dict:
    async with httpx.AsyncClient() as client:
        r = await client.get(
            "https://www.googleapis.com/oauth2/v3/userinfo",
            headers={"Authorization": f"Bearer {id_token}"},
        )
    if r.status_code != 200:
        raise HTTPException(status_code=400, detail="Access token không hợp lệ")
    return r.json()

@router.post("/google", response_model=TokenResponse)
async def auth_google(body: GoogleAuthRequest, db: Session = Depends(get_db)):
    info = await _verify_google_token(body.id_token)

    google_id = info["sub"]
    email = info.get("email", "")
    name = info.get("name", email)
    picture = info.get("picture")

    user = db.query(models.User).filter(models.User.google_id == google_id).first()
    if not user:
        user = models.User(google_id=google_id, email=email, name=name, picture=picture)
        db.add(user)
        db.commit()
        db.refresh(user)

    token = create_access_token({"sub": str(user.id), "role": user.role})
    return {
        "access_token": token,
        "user": {"id": user.id, "email": user.email, "name": user.name, "picture": user.picture, "role": user.role},
    }

@router.post("/admin-login", response_model=TokenResponse)
async def auth_admin_login(body: GoogleAuthRequest, db: Session = Depends(get_db)):
    info = await _verify_google_token(body.id_token)

    google_id = info["sub"]
    email = info.get("email", "")
    name = info.get("name", email)
    picture = info.get("picture")

    user = db.query(models.User).filter(models.User.google_id == google_id).first()
    if not user:
        # Tạo user mới nhưng chưa có role → chặn ngay
        user = models.User(google_id=google_id, email=email, name=name, picture=picture, role="user")
        db.add(user)
        db.commit()
        db.refresh(user)

    if user.role not in ("staff", "admin"):
        raise HTTPException(status_code=403, detail="Tài khoản chưa được cấp quyền truy cập hệ thống quản trị")

    token = create_access_token({"sub": str(user.id), "role": user.role})
    return {
        "access_token": token,
        "user": {"id": user.id, "email": user.email, "name": user.name, "picture": user.picture, "role": user.role},
    }

@router.get("/me", response_model=UserOut)
def auth_me(current_user: models.User = Depends(get_current_user)):
    return current_user

@users_router.get("", response_model=List[UserOut])
def list_users(db: Session = Depends(get_db), _: models.User = Depends(require_role("admin"))):
    return db.query(models.User).order_by(models.User.created_at.desc()).all()

@users_router.put("/{user_id}/role")
def update_user_role(user_id: int, body: RoleUpdate, db: Session = Depends(get_db), _: models.User = Depends(require_role("admin"))):
    if body.role not in ("user", "staff", "admin"):
        raise HTTPException(status_code=400, detail="Role không hợp lệ")
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.role = body.role
    db.commit()
    return {"ok": True, "role": user.role}
