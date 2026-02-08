from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
import os
from dotenv import load_dotenv

from models import Base, Goal, Action, engine, get_db
from services.action_engine import ActionEngine

load_dotenv()

app = FastAPI(title="Unstuck API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

action_engine = ActionEngine(api_key=os.getenv("OPENAI_API_KEY"))


@app.get("/")
async def root():
    return {"message": "Welcome to Unstuck API"}


@app.post("/goals")
async def create_goal(
    goal_text: str,
    time_available: int,
    db: Session = Depends(get_db)
):
    goal = Goal(goal_text=goal_text, time_available=time_available)
    db.add(goal)
    db.commit()
    db.refresh(goal)
    return goal


@app.get("/goals")
async def get_goals(db: Session = Depends(get_db)):
    goals = db.query(Goal).all()
    return goals


@app.get("/goals/{goal_id}")
async def get_goal(goal_id: int, db: Session = Depends(get_db)):
    goal = db.query(Goal).filter(Goal.id == goal_id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    return goal


@app.post("/actions")
async def get_next_action(
    goal_text: str,
    time_available: int,
    db: Session = Depends(get_db)
):
    try:
        next_action = await action_engine.generate_action(goal_text, time_available)
        
        goal = Goal(goal_text=goal_text, time_available=time_available)
        db.add(goal)
        db.commit()
        db.refresh(goal)
        
        action = Action(
            goal_id=goal.id,
            action_text=next_action,
            time_estimate=time_available
        )
        db.add(action)
        db.commit()
        db.refresh(action)
        
        return {
            "goal": goal,
            "action": action,
            "next_action": next_action
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/actions")
async def get_actions(db: Session = Depends(get_db)):
    actions = db.query(Action).all()
    return actions


@app.get("/actions/{action_id}")
async def get_action(action_id: int, db: Session = Depends(get_db)):
    action = db.query(Action).filter(Action.id == action_id).first()
    if not action:
        raise HTTPException(status_code=404, detail="Action not found")
    return action
