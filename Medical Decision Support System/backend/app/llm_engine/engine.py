import os
import google.generativeai as genai
import json
from typing import Optional
from dotenv import load_dotenv
import anyio

load_dotenv()

class GeminiEngine:
    def __init__(self):
        self.api_key = os.getenv("GOOGLE_API_KEY")
        if self.api_key:
            genai.configure(api_key=self.api_key)
            self.model = genai.GenerativeModel('gemini-2.5-flash')
            # Fallback model
            self.fallback_model = genai.GenerativeModel('gemini-2.5-pro')
            print("INFO: Gemini engine initialized successfully.")
        else:
            self.model = None
            self.fallback_model = None
            print("Warning: GOOGLE_API_KEY not found. Gemini engine disabled.")

    async def _generate_with_fallback(self, contents):
        """
        Attempts generation with primary model, falls back to secondary if it fails.
        """
        if not self.model:
            return None
        
        try:
            # Try primary
            print(f"DEBUG: Starting Gemini generation (primary: {self.model.model_name})")
            response = await self.model.generate_content_async(contents)
            print("DEBUG: Gemini primary successful")
            return response.text
        except Exception as primary_err:
            print(f"Primary model failed: {primary_err}")
            try:
                # Try fallback
                if self.fallback_model:
                    print(f"DEBUG: Starting Gemini generation (fallback: {self.fallback_model.model_name})")
                    response = await self.fallback_model.generate_content_async(contents)
                    print("DEBUG: Gemini fallback successful")
                    return response.text
            except Exception as fallback_err:
                print(f"Fallback model failed: {fallback_err}")
        return None

    async def extract_parameters(self, text: Optional[str] = None, file_path: Optional[str] = None):
        """
        Extracts medical parameters from text or from an image/PDF and returns structured JSON.
        """
        prompt = """
        Extract medical parameters from the following medical report.
        Return ONLY a JSON list of objects with the following keys:
        - name: (e.g., Glucose)
        - value: (numeric value only)
        - unit: (e.g., mg/dL)
        """

        contents = [prompt]
        if text:
            contents.append(f"\n\nReport Text:\n{text}")
        elif file_path:
            try:
                if file_path.lower().endswith('.pdf'):
                    # Use Gemini's native PDF support
                    # uploads are synchronous, so we run in thread
                    print(f"DEBUG: Uploading PDF to Gemini: {file_path}")
                    uploaded_file = await anyio.to_thread.run_sync(genai.upload_file, file_path)
                    
                    # Wait for PDF processing
                    while uploaded_file.state.name == "PROCESSING":
                        print("DEBUG: Waiting for PDF processing...")
                        await anyio.sleep(1)
                        uploaded_file = await anyio.to_thread.run_sync(genai.get_file, uploaded_file.name)
                    
                    if uploaded_file.state.name == "FAILED":
                        raise ValueError(f"PDF processing failed in Gemini: {uploaded_file.name}")
                        
                    contents.append(uploaded_file)
                else:
                    import PIL.Image
                    img = PIL.Image.open(file_path)
                    contents.append(img)
            except Exception as e:
                print(f"Failed to load file for Gemini: {e}")
                return []

        raw_response = await self._generate_with_fallback(contents)
        if not raw_response:
            return []

        try:
            cleaned_response = raw_response.strip().replace("```json", "").replace("```", "")
            return json.loads(cleaned_response)
        except Exception as e:
            print(f"JSON Parsing Error: {e}")
            return []

    async def generate_reasoning(self, report_data: dict, patient_info: Optional[dict] = None):
        """
        Generates clinical reasoning for doctors and patients.
        """
        patient_context = ""
        if patient_info:
            patient_context = f"Patient Context: {patient_info.get('age')}-year-old {patient_info.get('gender')}, History: {patient_info.get('medical_history') or 'None reported'}"

        prompt = f"""
        You are a Clinical Diagnostic Specialist AI. 
        Analyze the following clinical data and patient context to provide a multi-layered reasoning.
        
        {patient_context}

        Clinical Data:
        {json.dumps(report_data, indent=2)}

        Return a JSON object with EXACTLY these fields:
        - doctor_explanation: (Draft for Doctor: Detailed clinical analysis, referencing specific biomarkers and physiological implications.)
        - patient_explanation: (Draft for Patient: Empathetic, clear language explaining what the results mean. CRITICAL: If any disease is diagnosed or abnormalities are found, you MUST explicitly state, "I have detected some abnormalities. Please use the Specialist Consultation feature below to review these results with a doctor.")
        - differential_diagnosis: (List potential conditions or areas for further investigation based on abnormalities.)
        - recommended_specialty: (MUST be exactly ONE of the following 5 strings, based on the primary system affected: "General Physician", "Cardiologist", "Dermatologist", "Neurologist", "Pediatrician". If none fit perfectly, default to "General Physician".)
        - lifestyle_playbook: (Specific, actionable advice on diet, exercise, or habits to improve these specific metrics.)
        - confidence_score: (Float 0.1 to 1.0 based on data clarity.)
        """

        raw_response = await self._generate_with_fallback(prompt)
        if not raw_response:
            return None

        try:
            cleaned_response = raw_response.strip().replace("```json", "").replace("```", "")
            return json.loads(cleaned_response)
        except Exception as e:
            print(f"Reasoning Parsing Error: {e}")
            return None
