class ClinicalRules:
    # Common reference ranges (can be expanded)
    RANGES = {
        "Glucose": {"min": 70, "max": 100, "unit": "mg/dL"},
        "Hemoglobin": {"min": 13, "max": 17, "unit": "g/dL"},
        "WBC": {"min": 4000, "max": 11000, "unit": "cells/mcL"},
        "Cholesterol": {"min": 0, "max": 200, "unit": "mg/dL"},
        "TSH": {"min": 0.4, "max": 4.0, "unit": "mIU/L"},
    }

    @staticmethod
    def validate_parameter(name: str, value: float):
        """
        Validates a parameter against clinical ranges.
        """
        rule = ClinicalRules.RANGES.get(name)
        if not rule:
            return "UNKNOWN"
        
        if float(value) < float(rule["min"]):
            return "LOW"
        elif float(value) > float(rule["max"]):
            return "HIGH"
        else:
            return "NORMAL"

    @staticmethod
    def get_range_string(name: str):
        rule = ClinicalRules.RANGES.get(name)
        if rule:
            return f"{rule['min']} - {rule['max']} {rule['unit']}"
        return "N/A"
