from app.services.pdf_parser import PDFParserService
from app.llm_engine.engine import GeminiEngine
from app.rules_engine.rules import ClinicalRules
from app.models import models
from sqlalchemy.orm import Session
from app.schemas import schemas
import anyio

class AnalysisService:
    @staticmethod
    async def process_report(report_id: int, db: Session):
        # 1. Fetch report
        report = db.query(models.MedicalReport).filter(models.MedicalReport.id == report_id).first()
        if not report:
            return None
        
        # 1.1 Check for existing analysis to prevent redundant LLM calls
        existing_analysis = db.query(models.AIAnalysis).filter(models.AIAnalysis.report_id == report_id).first()
        if existing_analysis:
            print(f"DEBUG: AI Analysis already exists for report {report_id}, skipping regeneration.")
            return existing_analysis
        
        # 2. Extract text from PDF if applicable
        text = ""
        if report.file_path.lower().endswith('.pdf'):
            text = await anyio.to_thread.run_sync(PDFParserService.extract_text, report.file_path)
        
        gemini = GeminiEngine()
        
        # 3. Extract parameters using Gemini
        if text:
            raw_params = await gemini.extract_parameters(text=text)
        else:
            # Fallback to file-based extraction (Image or Scanned PDF)
            print(f"DEBUG: Text extraction empty, falling back to file-based extraction for {report.file_path}")
            raw_params = await gemini.extract_parameters(file_path=report.file_path)

        if not raw_params:
            print("DEBUG: No parameters extracted from report")
            return None
        
        # 4. Validate with Rules Engine & Save
        for param in raw_params:
            try:
                val = float(param["value"])
                status = ClinicalRules.validate_parameter(param["name"], val)
                range_str = ClinicalRules.get_range_string(param["name"])
                
                db_param = models.ReportParameter(
                    report_id=report_id,
                    parameter_name=param["name"],
                    value=val,
                    unit=param["unit"],
                    normal_range=range_str,
                    status=status
                )
                db.add(db_param)
            except Exception as e:
                print(f"Error saving param {param['name']}: {e}")
        
        db.commit()

        # 5. Generate reasoning using Gemini (now with validated statuses and patient context)
        # Fetch patient metadata for context
        patient = db.query(models.Patient).filter(models.Patient.id == report.patient_id).first()
        patient_info = {
            "age": patient.age,
            "gender": patient.gender,
            "medical_history": patient.medical_history
        } if patient else None

        # Re-fetch report parameters to provide to reasoning
        validated_params = db.query(models.ReportParameter).filter(models.ReportParameter.report_id == report_id).all()
        report_summary = {
            "parameters": [
                {
                    "name": p.parameter_name, 
                    "value": p.value, 
                    "unit": p.unit, 
                    "status": p.status, 
                    "range": p.normal_range
                } for p in validated_params
            ]
        }
        
        reasoning = await gemini.generate_reasoning(report_summary, patient_info=patient_info)
        if reasoning:
            # Helper to join list values to string for SQLite and handle None
            to_str = lambda v: "\n".join(v) if isinstance(v, list) else (str(v) if v is not None and v != "None" else "")
            
            # Content fallbacks for robustness
            reasoning_data = {
                "doctor_explanation": to_str(reasoning.get("doctor_explanation")) or "Clinical reasoning pending further data.",
                "patient_explanation": to_str(reasoning.get("patient_explanation")) or "Patient-friendly summary unavailable.",
                "differential_diagnosis": to_str(reasoning.get("differential_diagnosis")) or "Observation ongoing.",
                "recommended_specialty": to_str(reasoning.get("recommended_specialty")) or "General Medicine",
                "lifestyle_playbook": to_str(reasoning.get("lifestyle_playbook")) or "Maintain standard healthy routines.",
                "confidence_score": float(reasoning.get("confidence_score", 0))
            }

            db_analysis = models.AIAnalysis(
                report_id=report_id,
                **reasoning_data
            )
            db.add(db_analysis)
            
            # 6. Update Patient History with Insights (Content-Aware Deduplication)
            if patient:
                from datetime import datetime
                curr_date = datetime.now().strftime('%Y-%m-%d')
                diagnosis_content = reasoning_data["differential_diagnosis"]
                summary = f"Recent AI Analysis ({curr_date}): {diagnosis_content}"
                
                # Check if this specific clinical content already exists (ignoring the date prefix)
                content_already_present = False
                if patient.medical_history:
                    content_already_present = any(diagnosis_content in line for line in patient.medical_history.split('\n') if "Recent AI Analysis" in line)
                
                if not patient.medical_history:
                    patient.medical_history = summary
                elif not content_already_present:
                    patient.medical_history = f"{patient.medical_history}\n{summary}"
            
            db.commit()
            db.refresh(db_analysis)
            return db_analysis
        
        return None

    @staticmethod
    def generate_health_score(patient_id: int, db: Session) -> dict:
        patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
        if not patient:
            return {"score": 0, "details": "Patient not found"}
            
        base_score = 100
        deductions = []
        
        # 1. Age factor
        age = patient.age or 0
        if age > 70:
            deductions.append({"factor": "Age > 70", "impact": -15})
            base_score -= 15
        elif age > 50:
            deductions.append({"factor": "Age > 50", "impact": -5})
            base_score -= 5
            
        # 2. History factor (basic check)
        if patient.medical_history and len(patient.medical_history.strip()) > 5:
            # We assume presence of a medical history is a minor ongoing risk 
            deductions.append({"factor": "Pre-existing medical history noted", "impact": -10})
            base_score -= 10
            
        # 3. Recent Parameters & AI Insights
        recent_report = db.query(models.MedicalReport).filter(models.MedicalReport.patient_id == patient_id).order_by(models.MedicalReport.upload_date.desc()).first()
        clinical_summary = "No recent data available for assessment."
        
        if recent_report:
            recent_params = db.query(models.ReportParameter).filter(models.ReportParameter.report_id == recent_report.id).all()
            abnormal_count = sum(1 for p in recent_params if p.status and p.status.lower() != "normal")
            
            if abnormal_count > 0:
                impact = max(abnormal_count * -5, -30) # Max 30 points deducted for parameters
                deductions.append({"factor": f"{abnormal_count} abnormal biometric markers detected", "impact": impact})
                base_score += impact
            
            # 4. Integrate AI Insights from Analysis
            recent_analysis = db.query(models.AIAnalysis).filter(models.AIAnalysis.report_id == recent_report.id).first()
            if recent_analysis:
                clinical_summary = recent_analysis.patient_explanation[:300] + "..." if recent_analysis.patient_explanation else clinical_summary
                
                # Deduct based on differential diagnosis (AI Insights)
                if recent_analysis.differential_diagnosis and "detected" in recent_analysis.patient_explanation.lower():
                    # If AI detects abnormalities with high confidence, deduct more
                    insight_impact = -15 if recent_analysis.confidence_score > 0.7 else -7
                    deductions.append({"factor": "Clinical indicators of secondary risks noted by AI", "impact": insight_impact})
                    base_score += insight_impact
        else:
            deductions.append({"factor": "No recent medical reports", "impact": 0})
            
        final_score = max(5, min(100, base_score))
        return {
            "score": final_score,
            "deductions": deductions,
            "patient_age": age,
            "clinical_summary": clinical_summary,
            "report_id": recent_report.id if recent_report else None
        }
