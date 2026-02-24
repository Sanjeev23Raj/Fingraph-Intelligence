import pandas as pd
from sqlalchemy.orm import Session
from ..models.models import Transaction, User
from .risk_service import evaluate_transaction_risk
import asyncio

async def ingest_csv_data(db: Session, file_path: str):
    df = pd.read_csv(file_path)
    
    # Expected columns: sender_id, receiver_id, amount, sender_ip
    # We'll map them or create dummy users if they don't exist
    for _, row in df.iterrows():
        # Ensure users exist (for demo purposes)
        sender_id = int(row.get('sender_id', 1))
        receiver_id = int(row.get('receiver_id', 2))
        
        # Check if users exist, else create
        for uid in [sender_id, receiver_id]:
            user = db.query(User).filter(User.id == uid).first()
            if not user:
                new_user = User(id=uid, username=f"user_{uid}", email=f"user_{uid}@auto.com")
                db.add(new_user)
        
        db.commit()

        tx = Transaction(
            sender_id=sender_id,
            receiver_id=receiver_id,
            amount=float(row.get('amount', 0)),
            sender_ip=str(row.get('sender_ip', '0.0.0.0')),
            device_id="csv-ingested"
        )
        db.add(tx)
        db.commit()
        db.refresh(tx)
        
        await evaluate_transaction_risk(db, tx)
    
    return {"status": "success", "rows_processed": len(df)}
