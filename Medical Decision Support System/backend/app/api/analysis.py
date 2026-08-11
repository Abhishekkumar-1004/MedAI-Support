from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from typing import Optional, List
import pandas as pd
import matplotlib.pyplot as plt
import io
from fastapi.responses import StreamingResponse
from app.database import get_db
from app.models import models
from app.schemas import schemas
from app.services.analysis_service import AnalysisService

router = APIRouter(prefix="/analysis", tags=["analysis"])

@router.post("/run/{report_id}", response_model=schemas.AIAnalysis)
async def run_analysis(
    report_id: int, 
    db: Session = Depends(get_db)
):
    analysis = await AnalysisService.process_report(report_id, db)
    if not analysis:
        raise HTTPException(status_code=500, detail="Analysis failed to complete")
    return analysis

@router.get("/{report_id}", response_model=schemas.AIAnalysis)
def get_analysis(report_id: int, db: Session = Depends(get_db)):
    analysis = db.query(models.AIAnalysis).filter(models.AIAnalysis.report_id == report_id).first()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return analysis

@router.get("/parameters/{report_id}")
def get_report_parameters(report_id: int, db: Session = Depends(get_db)):
    return db.query(models.ReportParameter).filter(models.ReportParameter.report_id == report_id).all()

@router.get("/trends/{patient_id}")
def get_patient_trends(patient_id: int, parameter_name: Optional[str] = None, db: Session = Depends(get_db)):
    """
    Returns time-series data using Pandas for robust grouping.
    """
    query = db.query(
        models.ReportParameter.parameter_name,
        models.ReportParameter.value,
        models.MedicalReport.upload_date
    ).join(models.MedicalReport).filter(models.MedicalReport.patient_id == patient_id)
    
    if parameter_name:
        query = query.filter(models.ReportParameter.parameter_name == parameter_name)
    
    results = query.all()
    if not results:
        return {}

    # Use Pandas for easy formatting
    df = pd.DataFrame(results, columns=['parameter', 'value', 'date'])
    df['date'] = pd.to_datetime(df['date']).dt.strftime('%Y-%m-%d')
    
    formatted_data = {}
    for param in df['parameter'].unique():
        param_df = df[df['parameter'] == param].sort_values('date')
        formatted_data[param] = param_df[['date', 'value']].to_dict(orient='records')
    
    return formatted_data

@router.get("/trends/report/{patient_id}")
def get_trends_report(patient_id: int, db: Session = Depends(get_db)):
    """
    Generates a static Matplotlib chart for clinical records.
    """
    query = db.query(
        models.ReportParameter.parameter_name,
        models.ReportParameter.value,
        models.MedicalReport.upload_date
    ).join(models.MedicalReport).filter(models.MedicalReport.patient_id == patient_id)
    
    results = query.all()
    if not results:
        raise HTTPException(status_code=404, detail="No data for report")

    df = pd.DataFrame(results, columns=['parameter', 'value', 'date'])
    df['date'] = pd.to_datetime(df['date'])
    
    plt.figure(figsize=(10, 6))
    for param in df['parameter'].unique():
        param_df = df[df['parameter'] == param].sort_values('date')
        plt.plot(param_df['date'], param_df['value'], marker='o', label=param)
    
    plt.title(f"Clinical Parameter Trends - Patient #{patient_id}")
    plt.xlabel("Date")
    plt.ylabel("Value")
    plt.legend()
    plt.grid(True, linestyle='--', alpha=0.6)
    plt.xticks(rotation=45)
    plt.tight_layout()
    
    buf = io.BytesIO()
    plt.savefig(buf, format='png')
    buf.seek(0)
    plt.close()
    
    return StreamingResponse(buf, media_type="image/png")

@router.get("/health-score/{patient_id}")
def get_health_score(patient_id: int, db: Session = Depends(get_db)):
    score_data = AnalysisService.generate_health_score(patient_id, db)
    if score_data.get("score") == 0 and score_data.get("details"):
        raise HTTPException(status_code=404, detail="Patient not found")
    return score_data
