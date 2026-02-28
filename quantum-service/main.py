"""
Quantum Tavla - FastAPI Dice Service
Runs on port 8000
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Literal
import os
from dotenv import load_dotenv

load_dotenv()

from quantum_dice import roll_dice

app = FastAPI(title="Quantum Tavla Dice Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class RollRequest(BaseModel):
    mode: Literal["simulator", "quantum"] = "simulator"


class RollResponse(BaseModel):
    die1: int
    die2: int
    circuit_info: str
    backend: str
    source: str
    mode: str


@app.get("/health")
def health():
    return {"status": "ok", "service": "quantum-dice"}


@app.get("/ibm-status")
def ibm_status():
    token = os.getenv("IBM_QUANTUM_TOKEN", "")
    return {
        "has_token": bool(token),
        "quantum_available": bool(token),
    }


@app.post("/roll-dice", response_model=RollResponse)
def roll(req: RollRequest):
    try:
        result = roll_dice(mode=req.mode)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
