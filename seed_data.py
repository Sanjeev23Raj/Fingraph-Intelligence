import random
import time
from sqlalchemy.orm import Session
from app.database import SessionLocal, engine
from app.models.models import Base, User, Transaction
from app.utils.auth import get_password_hash
from app.services.risk_service import evaluate_transaction_risk
import asyncio

# Initialize DB
Base.metadata.create_all(bind=engine)

def seed_data():
    db = SessionLocal()
    
    # Create Users
    users = []
    print("Creating synthetic users...")
    for i in range(10):
        user = User(
            username=f"user_{i}",
            email=f"user_{i}@example.com",
            hashed_password=get_password_hash("password123"),
            is_admin=(i == 0)
        )
        db.add(user)
        users.append(user)
    db.commit()

    # Create Transactions
    print("Creating synthetic transactions and running risk engine...")
    ips = ["192.168.1.1", "10.0.0.5", "172.16.0.2", "45.33.22.11"]
    
    async def create_txs():
        for _ in range(50):
            sender = random.choice(users)
            receiver = random.choice([u for u in users if u.id != sender.id])
            
            amount = random.uniform(10, 5000)
            if random.random() < 0.1: # 10% chance of high amount
                amount = random.uniform(10000, 50000)

            tx = Transaction(
                sender_id=sender.id,
                receiver_id=receiver.id,
                amount=amount,
                sender_ip=random.choice(ips),
                device_id=f"device_{random.randint(1,5)}"
            )
            db.add(tx)
            db.commit()
            db.refresh(tx)
            
            # Evaluate risk
            await evaluate_transaction_risk(db, tx)
            
    asyncio.run(create_txs())
    print("Data seeding completed.")
    db.close()

if __name__ == "__main__":
    seed_data()
