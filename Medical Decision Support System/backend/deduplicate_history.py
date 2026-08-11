import sqlite3
import re

def deduplicate_history():
    conn = sqlite3.connect('medical_system_v2.db')
    cursor = conn.cursor()
    
    cursor.execute("SELECT id, medical_history FROM patients WHERE medical_history IS NOT NULL")
    patients = cursor.fetchall()
    
    for pat_id, history in patients:
        if not history:
            continue
            
        lines = history.split('\n')
        unique_lines = []
        seen_analyses = set()
        
        for line in lines:
            line = line.strip()
            if not line:
                continue
                
            # Check if it's an AI Analysis line
            # Format: "Recent AI Analysis (YYYY-MM-DD): Content"
            match = re.match(r"Recent AI Analysis \(\d{4}-\d{2}-\d{2}\): (.+)", line)
            if match:
                content = match.group(1).strip()
                if content not in seen_analyses:
                    unique_lines.append(line)
                    seen_analyses.add(content)
                else:
                    print(f"Deduplicating Patient {pat_id}: Found duplicate content '{content[:30]}...'")
            else:
                # Keep non-AI analysis lines as they are
                unique_lines.append(line)
        
        new_history = "\n".join(unique_lines)
        if new_history != history:
            cursor.execute("UPDATE patients SET medical_history = ? WHERE id = ?", (new_history, pat_id))
            print(f"Updated Patient {pat_id} history.")

    conn.commit()
    conn.close()
    print("Deduplication complete.")

if __name__ == "__main__":
    deduplicate_history()
