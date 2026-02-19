from fastapi import FastAPI, HTTPException, Depends, status, Form
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional
import os
from dotenv import load_dotenv
from pydantic import BaseModel, EmailStr
from passlib.context import CryptContext
import jwt
from datetime import datetime, timedelta

from models import Base, Goal, Action, User, engine, get_db
from services.action_engine import ActionEngine

load_dotenv()

# Pydantic schemas
class UserCreate(BaseModel):
    email: EmailStr
    username: str
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    user_id: int

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# JWT settings
SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(user_id: int, expires_delta: Optional[timedelta] = None):
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode = {"sub": str(user_id), "exp": expire}
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def get_current_user(token: str = None) -> Optional[int]:
    if not token:
        return None
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: int = int(payload.get("sub"))
        return user_id
    except:
        return None

app = FastAPI(title="Unstuck API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

action_engine = ActionEngine(api_key=os.getenv("GEMINI_API_KEY"))


@app.get("/")
async def root():
    return {"message": "Welcome to Unstuck API"}


@app.post("/auth/signup", response_model=Token)
async def signup(user_data: UserCreate, db: Session = Depends(get_db)):
    # Check if email already exists
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Check if username already exists
    existing_username = db.query(User).filter(User.username == user_data.username).first()
    if existing_username:
        raise HTTPException(status_code=400, detail="Username already taken")
    
    # Create new user
    hashed_password = hash_password(user_data.password)
    user = User(
        email=user_data.email,
        username=user_data.username,
        hashed_password=hashed_password
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    
    # Create access token
    access_token = create_access_token(user.id)
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user_id": user.id
    }


@app.post("/auth/login", response_model=Token)
async def login(user_data: UserLogin, db: Session = Depends(get_db)):
    # Find user by email
    user = db.query(User).filter(User.email == user_data.email).first()
    
    if not user or not verify_password(user_data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    # Create access token
    access_token = create_access_token(user.id)
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user_id": user.id
    }


@app.get("/auth/verify")
async def verify_token(token: str, db: Session = Depends(get_db)):
    user_id = get_current_user(token)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {"user_id": user.id, "username": user.username, "email": user.email}


@app.post("/goals")
async def create_goal(
    goal_text: str = Form(...),
    time_available: int = Form(...),
    token: str = None,
    db: Session = Depends(get_db)
):
    user_id = get_current_user(token)
    if not user_id:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    goal = Goal(goal_text=goal_text, time_available=time_available, user_id=user_id)
    db.add(goal)
    db.commit()
    db.refresh(goal)
    
    return {
        "id": goal.id,
        "goal_text": goal.goal_text,
        "time_available": goal.time_available,
        "user_id": goal.user_id,
        "created_at": goal.created_at.isoformat()
    }


@app.get("/goals")
async def get_goals(token: str = None, db: Session = Depends(get_db)):
    user_id = get_current_user(token)
    if not user_id:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    goals = db.query(Goal).filter(Goal.user_id == user_id).all()
    return [
        {
            "id": g.id,
            "goal_text": g.goal_text,
            "time_available": g.time_available,
            "user_id": g.user_id,
            "created_at": g.created_at.isoformat()
        }
        for g in goals
    ]


@app.get("/goals/{goal_id}")
async def get_goal(goal_id: int, token: str = None, db: Session = Depends(get_db)):
    user_id = get_current_user(token)
    if not user_id:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    goal = db.query(Goal).filter(Goal.id == goal_id, Goal.user_id == user_id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    
    return {
        "id": goal.id,
        "goal_text": goal.goal_text,
        "time_available": goal.time_available,
        "user_id": goal.user_id,
        "created_at": goal.created_at.isoformat()
    }


@app.post("/actions")
async def get_next_action(
    goal_text: str = Form(...),
    time_available: int = Form(...),
    token: str = None,
    db: Session = Depends(get_db)
):
    try:
        # Validate user
        user_id = get_current_user(token)
        if not user_id:
            raise HTTPException(status_code=401, detail="Not authenticated")

        steps = await action_engine.generate_steps(goal_text, time_available)

        goal = Goal(goal_text=goal_text, time_available=time_available, user_id=user_id)
        db.add(goal)
        db.commit()
        db.refresh(goal)

        # Save each step as a separate Action row
        saved_actions = []
        for step_text in steps:
            action = Action(
                goal_id=goal.id,
                action_text=step_text,
                time_estimate=time_available // len(steps)
            )
            db.add(action)
            db.commit()
            db.refresh(action)
            saved_actions.append({
                "id": action.id,
                "goal_id": action.goal_id,
                "action_text": action.action_text,
                "time_estimate": action.time_estimate,
                "completed": action.completed,
                "created_at": action.created_at.isoformat()
            })

        return {
            "goal": {
                "id": goal.id,
                "goal_text": goal.goal_text,
                "time_available": goal.time_available,
                "user_id": goal.user_id,
                "created_at": goal.created_at.isoformat()
            },
            "steps": steps,
            "actions": saved_actions,
            "next_action": steps[0] if steps else ""
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/actions")
async def get_actions(token: str = None, db: Session = Depends(get_db)):
    user_id = get_current_user(token)
    if not user_id:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    # Get user's goals first
    user_goals = db.query(Goal.id).filter(Goal.user_id == user_id).all()
    goal_ids = [g[0] for g in user_goals]
    
    # Get actions for those goals
    actions = db.query(Action).filter(Action.goal_id.in_(goal_ids)).all() if goal_ids else []
    return [
        {
            "id": a.id,
            "goal_id": a.goal_id,
            "action_text": a.action_text,
            "time_estimate": a.time_estimate,
            "completed": a.completed,
            "created_at": a.created_at.isoformat()
        }
        for a in actions
    ]


@app.get("/actions/{action_id}")
async def get_action(action_id: int, token: str = None, db: Session = Depends(get_db)):
    user_id = get_current_user(token)
    if not user_id:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    # Verify the action belongs to user's goals
    action = db.query(Action).filter(Action.id == action_id).first()
    if not action:
        raise HTTPException(status_code=404, detail="Action not found")
    
    goal = db.query(Goal).filter(Goal.id == action.goal_id, Goal.user_id == user_id).first()
    if not goal:
        raise HTTPException(status_code=403, detail="Unauthorized")
    
    return {
        "id": action.id,
        "goal_id": action.goal_id,
        "action_text": action.action_text,
        "time_estimate": action.time_estimate,
        "completed": action.completed,
        "created_at": action.created_at.isoformat()
    }
