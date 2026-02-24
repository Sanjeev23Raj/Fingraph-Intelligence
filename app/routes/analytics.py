from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import models
from ..graph_engine.analyzer import GraphEngine
from sqlalchemy import func

router = APIRouter()

@router.get("/summary")
def get_summary(db: Session = Depends(get_db)):
    total = db.query(models.Transaction).count()
    flagged = db.query(models.Transaction).filter(models.Transaction.status == "FLAGGED").count()
    avg_risk = db.query(func.avg(models.Transaction.risk_score)).scalar() or 0.0
    
    # Risk Distribution
    low = db.query(models.Transaction).filter(models.Transaction.risk_score <= 30).count()
    med = db.query(models.Transaction).filter((models.Transaction.risk_score > 30) & (models.Transaction.risk_score <= 70)).count()
    high = db.query(models.Transaction).filter(models.Transaction.risk_score > 70).count()
    
    return {
        "total_transactions": total,
        "flagged_count": flagged,
        "average_risk": round(avg_risk, 2),
        "risk_distribution": {"Low": low, "Medium": med, "High": high}
    }

@router.get("/graph")
def get_graph(db: Session = Depends(get_db)):
    engine = GraphEngine(db)
    return engine.get_graph_data()

@router.get("/trends")
def get_trends(db: Session = Depends(get_db)):
    results = db.query(
        func.date(models.Transaction.timestamp).label('date'),
        func.count(models.Transaction.id).label('count')
    ).group_by('date').all()
    
    return [{"date": r.date, "count": r.count} for r in results]

@router.get("/recent-alerts")
def get_recent_alerts(db: Session = Depends(get_db)):
    txs = db.query(models.Transaction)\
        .order_by(models.Transaction.timestamp.desc())\
        .limit(10).all()
    
    return [
        {
            "id": t.id,
            "sender_id": t.sender_id,
            "receiver_id": t.receiver_id,
            "amount": t.amount,
            "risk_score": t.risk_score,
            "rule_score": t.rule_score,
            "ml_score": t.ml_score,
            "graph_score": t.graph_score,
            "status": t.status,
            "timestamp": t.timestamp.isoformat()
        } for t in txs
    ]

@router.get("/top-risky-nodes")
def get_top_risky_nodes(db: Session = Depends(get_db)):
    # Simple logic: users who are receivers of high-risk transactions
    top_mules = db.query(
        models.Transaction.receiver_id,
        func.avg(models.Transaction.risk_score).label('avg_risk'),
        func.count(models.Transaction.id).label('tx_count')
    ).group_by(models.Transaction.receiver_id)\
     .order_by(func.avg(models.Transaction.risk_score).desc())\
     .limit(5).all()
    
    return [
        {
            "user_id": r.receiver_id,
            "avg_risk": round(r.avg_risk, 1),
            "tx_count": r.tx_count
        } for r in top_mules
    ]

from fastapi import UploadFile, File
from ..services.ingestion_service import ingest_csv_data
import os

@router.post("/ingest-csv")
async def upload_csv(file: UploadFile = File(...), db: Session = Depends(get_db)):
    # Save temp file
    file_path = f"temp_{file.filename}"
    with open(file_path, "wb") as f:
        f.write(await file.read())
    
    try:
        result = await ingest_csv_data(db, file_path)
        return result
    finally:
        if os.path.exists(file_path):
            os.remove(file_path)
