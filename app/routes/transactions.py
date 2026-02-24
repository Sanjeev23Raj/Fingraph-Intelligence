from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import models
from ..schemas import schemas
from ..services.risk_service import evaluate_transaction_risk
from .auth import oauth2_scheme
from jose import jwt
from ..config import settings

router = APIRouter()

def get_current_user(db: Session = Depends(get_db), token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise HTTPException(status_code=401, detail="Invalid token")
    except:
        raise HTTPException(status_code=401, detail="Invalid token")
        
    user = db.query(models.User).filter(models.User.username == username).first()
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return user

@router.post("/", response_model=schemas.TransactionResponse)
async def create_transaction(
    tx: schemas.TransactionCreate, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    # Basic validation
    if tx.receiver_id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot send money to yourself")
    
    new_tx = models.Transaction(
        sender_id=current_user.id,
        receiver_id=tx.receiver_id,
        amount=tx.amount,
        sender_ip=tx.sender_ip,
        device_id=tx.device_id
    )
    db.add(new_tx)
    db.commit()
    db.refresh(new_tx)
    
    # Run hybrid risk engine
    await evaluate_transaction_risk(db, new_tx)
    
    return new_tx

@router.get("/my-transactions", response_model=list[schemas.TransactionResponse])
def get_my_transactions(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return db.query(models.Transaction).filter(
        (models.Transaction.sender_id == current_user.id) | 
        (models.Transaction.receiver_id == current_user.id)
    ).all()
