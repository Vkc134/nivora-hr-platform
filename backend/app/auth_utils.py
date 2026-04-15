import bcrypt
from datetime import datetime, timedelta
from typing import Optional
from fastapi import Depends, HTTPException, status, Request
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from dotenv import load_dotenv
import os
from uuid import UUID

# Import Beanie models
from app.models import User, AppRole

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key")
ALGORITHM = os.getenv("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440"))

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/auth/login")
# Same scheme but does NOT raise 401 — for public endpoints that optionally personalise
oauth2_scheme_optional = OAuth2PasswordBearer(tokenUrl="api/auth/login", auto_error=False)

def verify_password(plain_password, hashed_password):
    try:
        password_byte_enc = plain_password.encode('utf-8')
        hashed_password_byte_enc = hashed_password.encode('utf-8')
        return bcrypt.checkpw(password_byte_enc, hashed_password_byte_enc)
    except Exception:
        return False

def hash_password(password):
    pwd_bytes = password.encode('utf-8')
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(pwd_bytes, salt)
    return hashed.decode('utf-8')

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    # Beanie find is async
    try:
        user_uuid = UUID(user_id)
        user = await User.find_one(User.id == user_uuid)
    except ValueError:
        raise credentials_exception

    if user is None:
        raise credentials_exception
    return user

async def get_current_user_from_query(token: Optional[str] = None):
    """Fallback for when headers are blocked (e.g. by IDM/extensions)"""
    if not token:
        # Try to get from header manually if Depends(oauth2_scheme) wasn't used
        return None 
    return await get_current_user(token)

def require_role(*roles: AppRole):
    async def role_checker(user: User = Depends(get_current_user)):
        if user.role not in roles and user.role != AppRole.admin:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Operation not permitted"
            )
        return user
    return role_checker

def get_user_role(user: User, db=None) -> AppRole:
    # Logic simplified: Role is now on User model directly
    return user.role


async def get_optional_user(token: Optional[str] = Depends(oauth2_scheme_optional)) -> Optional[User]:
    """
    Like get_current_user but returns None instead of raising 401.
    Use on public endpoints that optionally personalise when user is logged in.
    """
    try:
        if not token:
            return None
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            return None
        user_uuid = UUID(user_id)
        return await User.find_one(User.id == user_uuid)
    except Exception:
        return None


# Rate limiting (Simple Memory Based)
from collections import defaultdict
import time

class MemoryRateLimiter:
    def __init__(self, limit: int, window: int):
        self.limit = limit
        self.window = window
        self.hits = defaultdict(list)

    def is_allowed(self, key: str) -> bool:
        now = time.time()
        # Clean old hits
        self.hits[key] = [t for t in self.hits[key] if t > now - self.window]
        if len(self.hits[key]) >= self.limit:
            return False
        self.hits[key].append(now)
        return True

# 5 requests per minute
login_limiter = MemoryRateLimiter(limit=5, window=60)

async def rate_limit_auth(request: Request):
    client_ip = request.client.host
    if not login_limiter.is_allowed(client_ip):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many authentication attempts. Please try again in 1 minute."
        )
