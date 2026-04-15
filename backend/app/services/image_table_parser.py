# # image_table_parser.py
# import re
# from typing import List, Dict, Any

# async def parse_image_table_text(text: str) -> List[Dict[str, Any]]:
#     """
#     Bulletproof tabular parser.
#     Splits by Serial Numbers (1-50) first, then extracts by column position.
#     """
#     # 1. Pre-cleaning
#     # Remove header noise that confuses the parser
#     text = re.sub(r'(?i)s\.no\s*role\s*experience\s*location', '', text)
#     normalized = " ".join(text.split())
    
#     # Fuzzy corrections for common OCR hallucinations
#     corrections = {
#         "angatore": "Bangalore",
#         "senglore": "Bangalore",
#         "pane": "Pune",
#         "hyd": "Hyderabad",
#         "chn": "Chennai",
#         "lanianow": "ServiceNow",
#         "secoge": "SecOps",
#         "integrtion": "Integration",
#         "wondey": "Workday",
#         "eveeshiuerted": "DBA",
#     }
    
#     for wrong, right in corrections.items():
#         normalized = re.sub(rf'\b{wrong}\b', right, normalized, flags=re.IGNORECASE)

#     # 2. Split by Serial Numbers OR Experience Markers (Hybrid Split)
#     segments = []
    
#     # Pre-process: fix common serial number misreads
#     # e.g. "1S" -> "15", "IS" -> "15", "I " -> "1 "
#     hack_text = normalized
#     hack_text = re.sub(r'\b1[S|s|5]\b', '15', hack_text)
#     hack_text = re.sub(r'\b[I|i|l]5\b', '15', hack_text)
#     hack_text = re.sub(r'\b[I|i|l]\b', '1', hack_text)
    
#     # Try permissive splitting by digit(s)
#     parts = re.split(r'\b(\d{1,2})[.\s|:)}\]]+', hack_text)
#     if len(parts) > 6: # Found at least 3 segments
#         for i in range(1, len(parts), 2):
#             segments.append(parts[i+1].strip())
#     else:
#         # Fallback: Capture and split by experience column
#         # Look for things like "8-10 yrs", "5+ years"
#         segments = re.split(r'\b(?=\d{1,2}\s*[-+to—:|]*\s*\d*\s*(?:years?|yrs?|yr|y|xp))', hack_text, flags=re.IGNORECASE)

#     # 3. Reference data
#     cities_map = {
#         "bangalore": "Bangalore",
#         "bengaluru": "Bangalore",
#         "blr": "Bangalore",
#         "chennai": "Chennai",
#         "chn": "Chennai",
#         "hyderabad": "Hyderabad",
#         "hyd": "Hyderabad",
#         "kolkata": "Kolkata",
#         "pune": "Pune",
#         "kochi": "Kochi",
#         "mumbai": "Mumbai",
#         "delhi": "Delhi",
#         "noida": "Noida",
#         "gurgaon": "Gurgaon",
#         "remote": "Remote"
#     }
    
#     # Lenient experience pattern
#     exp_pattern = re.compile(r'(\b\d{1,2}\s*[-+to—:|]*\s*\d*\s*(?:years?|yrs?|yr|y|xp)?\b)', re.IGNORECASE)

#     final_rows = []

#     for seg in segments:
#         if len(seg) < 10: continue
        
#         # Step A: Find Experience
#         exp_match = exp_pattern.search(seg)
        
#         if exp_match:
#             role_part = seg[:exp_match.start()].strip()
#             exp_text = exp_match.group(1).strip()
#             loc_part = seg[exp_match.end():].strip()
#         else:
#             role_part = seg
#             exp_text = "5-10 years"
#             loc_part = ""

#         # Step B: Clean Role
#         title = re.sub(r'^(?i)(role|s\.no|job|years|xp)\s+', '', role_part).strip()
#         title = re.sub(r'^\d+\s+', '', title).strip()
        
#         # AGGRESSIVE CLEANING
#         # 1. Remove recognized cities from title
#         for city_key in cities_map.keys():
#             title = re.sub(rf'\b{city_key}\b', '', title, flags=re.IGNORECASE).strip()
        
#         # 2. Remove "TCS", "ICS", "years", "hrs" from title
#         title = re.sub(r'\b(TCS|ICS|years?|yrs?|yr|y|xp|hrs|sn)\b', '', title, flags=re.IGNORECASE).strip()
        
#         # 3. Clean symbols
#         title = re.sub(r'[|:_\-\[\]\+\(\)\s/]+', ' ', title).strip()
#         title = title.strip(':|-_,.[] ')

#         # --- HEALING ENGINE ---
#         clean_t = title.lower()
        
#         # Workday Mapping
#         if any(x in clean_t for x in ["workday", "wondey", "wovwep", "javawovwep", "fenketon"]):
#             if "hcm" in clean_t: title = "Workday HCM Consultant"
#             elif "studio" in clean_t: title = "Workday Studio"
#             elif "integrat" in clean_t or "fertn" in clean_t or "fenketon" in clean_t: title = "Workday Integration"
#             else: title = "Workday Consultant"
            
#         # ServiceNow Mapping
#         elif any(x in clean_t for x in ["servicenow", "service now", "lanianow", "fenienow"]):
#             if "spm" in clean_t: title = "ServiceNow-SPM"
#             elif "hrsd" in clean_t or "secops" in clean_t or "secoge" in clean_t: title = "ServiceNow HRSD, SecOps"
#             elif "irm" in clean_t: title = "EAS: ServiceNow IRM"
#             elif "testing" in clean_t: title = "ServiceNow Testing (SPM, ITOM)"
#             elif "architect" in clean_t: title = "ServiceNow Architect"
#             else: title = "ServiceNow Specialist"
            
#         # SAP Mapping
#         elif "sap" in clean_t:
#             if "btp" in clean_t: title = "SAP-BTP Developer"
#             elif "fi" in clean_t: title = "SAP FI"
#             elif "advanc" in clean_t or "application" in clean_t: title = "SAP ABAP Developer"
#             else: title = "SAP Consultant"
            
#         # Oracle Mapping
#         elif any(x in clean_t for x in ["oracle", "racle", "eveesh", "dba"]):
#             title = "Oracle Apps DBA"
            
#         # Salesforce Mapping
#         elif "salesforce" in clean_t:
#             title = "Salesforce Developer"
        
#         # Final clean to strip any leftover location/junk
#         title = re.sub(r'\b(years?|yrs?|tcs|ics|hyd|blr|chn|pune|mumbai)\b', '', title, flags=re.IGNORECASE).strip()
#         title = title.strip(':|-_,.[]+ ')

#         # Step C: Clean Location & Company
#         extracted_cities = []
#         loc_company_source = (loc_part + " " + role_part).lower()
        
#         company = "TCS" if "tcs" in loc_company_source or "ics" in loc_company_source else "Our Company"
        
#         for key, val in cities_map.items():
#             if re.search(rf'\b{key}\b', loc_company_source):
#                 extracted_cities.append(val)
        
#         location = ", ".join(list(dict.fromkeys(extracted_cities))) or "Remote"

#         # Step D: Final Polish
#         if len(title) > 3:
#             # Ensure "years" is in exp_text
#             if not any(y in exp_text.lower() for y in ["year", "yr", "y"]):
#                 exp_text += " years"
            
#             final_rows.append({
#                 "title": title,
#                 "experience": exp_text,
#                 "location": location,
#                 "company": company,
#                 "description": f"Internal Job Posting\nRole: {title}\nExperience: {exp_text}\nLocation: {location}\nCompany: {company}"
#             })

#     return final_rows
import re
from typing import List, Dict, Any

async def parse_image_table_text(text: str) -> List[Dict[str, Any]]:
    """
    Bulletproof tabular parser.
    Splits by Serial Numbers (1-50) first, then extracts by column position.
    """

    # -------------------------------
    # NEW PREPROCESSING LAYER (SAFE)
    # -------------------------------

    # Remove header artifacts more aggressively
    text = re.sub(r'(?i)s\.?\s*no\s*role\s*experience\s*location', '', text)

    # Ensure each serial number starts a new line
    text = re.sub(r'\s(\d{1,2})\s', r'\n\1 ', text)

    # Normalize line breaks
    text = text.replace("\r", "\n")

    # Fix common OCR serial errors
    text = re.sub(r'\b[I|l]\b', '1', text)       # I -> 1
    text = re.sub(r'\b1O\b', '10', text)         # 1O -> 10
    text = re.sub(r'\bIS\b', '15', text)         # IS -> 15

    # Ensure serial numbers start on new line
    text = re.sub(r'(\s)(\d{1,2})\s', r'\n\2 ', text)

    # -------------------------------
    # ORIGINAL CODE STARTS HERE
    # -------------------------------

    # 1. Pre-cleaning
    normalized = " ".join(text.split())
    
    corrections = {
        "angatore": "Bangalore",
        "senglore": "Bangalore",
        "pane": "Pune",
        "hyd": "Hyderabad",
        "chn": "Chennai",
        "lanianow": "ServiceNow",
        "secoge": "SecOps",
        "integrtion": "Integration",
        "wondey": "Workday",
        "eveeshiuerted": "DBA",
    }
    
    for wrong, right in corrections.items():
        normalized = re.sub(rf'\b{wrong}\b', right, normalized, flags=re.IGNORECASE)

    segments = []
    
    hack_text = normalized
    hack_text = re.sub(r'\b1[S|s|5]\b', '15', hack_text)
    hack_text = re.sub(r'\b[I|i|l]5\b', '15', hack_text)
    hack_text = re.sub(r'\b[I|i|l]\b', '1', hack_text)
    
    parts = re.split(r'\b(\d{1,2})[.\s|:)}\]]+', hack_text)
    if len(parts) > 6:
        for i in range(1, len(parts), 2):
            segments.append(parts[i+1].strip())
    else:
        segments = re.split(
            r'\b(?=\d{1,2}\s*[-+to—:|]*\s*\d*\s*(?:years?|yrs?|yr|y|xp))',
            hack_text,
            flags=re.IGNORECASE
        )

    cities_map = {
        "bangalore": "Bangalore",
        "bengaluru": "Bangalore",
        "blr": "Bangalore",
        "chennai": "Chennai",
        "chn": "Chennai",
        "hyderabad": "Hyderabad",
        "hyd": "Hyderabad",
        "kolkata": "Kolkata",
        "pune": "Pune",
        "kochi": "Kochi",
        "mumbai": "Mumbai",
        "delhi": "Delhi",
        "noida": "Noida",
        "gurgaon": "Gurgaon",
        "remote": "Remote"
    }
    
    exp_pattern = re.compile(
        r'(\b\d{1,2}\s*[-+to—:|]*\s*\d*\s*(?:years?|yrs?|yr|y|xp)?\b)',
        re.IGNORECASE
    )

    final_rows = []

    for seg in segments:
        if len(seg) < 10:
            continue
        
        exp_match = exp_pattern.search(seg)
        
        if exp_match:
            role_part = seg[:exp_match.start()].strip()
            exp_text = exp_match.group(1).strip()
            loc_part = seg[exp_match.end():].strip()
        else:
            role_part = seg
            exp_text = "5-10 years"
            loc_part = ""

        title = re.sub(r'^(?i)(role|s\.no|job|years|xp)\s+', '', role_part).strip()
        title = re.sub(r'^\d+\s+', '', title).strip()
        
        for city_key in cities_map.keys():
            title = re.sub(rf'\b{city_key}\b', '', title, flags=re.IGNORECASE).strip()
        
        title = re.sub(r'\b(TCS|ICS|years?|yrs?|yr|y|xp|hrs|sn)\b', '', title, flags=re.IGNORECASE).strip()
        title = re.sub(r'[|:_\-\[\]\+\(\)\s/]+', ' ', title).strip()
        title = title.strip(':|-_,.[] ')

        clean_t = title.lower()
        
        if any(x in clean_t for x in ["workday", "wondey", "wovwep", "javawovwep", "fenketon"]):
            if "hcm" in clean_t:
                title = "Workday HCM Consultant"
            elif "studio" in clean_t:
                title = "Workday Studio"
            elif "integrat" in clean_t or "fertn" in clean_t or "fenketon" in clean_t:
                title = "Workday Integration"
            else:
                title = "Workday Consultant"
            
        elif any(x in clean_t for x in ["servicenow", "service now", "lanianow", "fenienow"]):
            if "spm" in clean_t:
                title = "ServiceNow-SPM"
            elif "hrsd" in clean_t or "secops" in clean_t or "secoge" in clean_t:
                title = "ServiceNow HRSD, SecOps"
            elif "irm" in clean_t:
                title = "EAS: ServiceNow IRM"
            elif "testing" in clean_t:
                title = "ServiceNow Testing (SPM, ITOM)"
            elif "architect" in clean_t:
                title = "ServiceNow Architect"
            else:
                title = "ServiceNow Specialist"
            
        elif "sap" in clean_t:
            if "btp" in clean_t:
                title = "SAP-BTP Developer"
            elif "fi" in clean_t:
                title = "SAP FI"
            elif "advanc" in clean_t or "application" in clean_t:
                title = "SAP ABAP Developer"
            else:
                title = "SAP Consultant"
            
        elif any(x in clean_t for x in ["oracle", "racle", "eveesh", "dba"]):
            title = "Oracle Apps DBA"
            
        elif "salesforce" in clean_t:
            title = "Salesforce Developer"
        
        title = re.sub(r'\b(years?|yrs?|tcs|ics|hyd|blr|chn|pune|mumbai)\b', '', title, flags=re.IGNORECASE).strip()
        title = title.strip(':|-_,.[]+ ')

        extracted_cities = []
        loc_company_source = (loc_part + " " + role_part).lower()
        
        company = "TCS" if "tcs" in loc_company_source or "ics" in loc_company_source else "Our Company"
        
        for key, val in cities_map.items():
            if re.search(rf'\b{key}\b', loc_company_source):
                extracted_cities.append(val)
        
        location = ", ".join(list(dict.fromkeys(extracted_cities))) or "Remote"

        if len(title) > 3:
            if not any(y in exp_text.lower() for y in ["year", "yr", "y"]):
                exp_text += " years"
            
            final_rows.append({
                "title": title,
                "experience": exp_text,
                "location": location,
                "company": company,
                "description": f"Internal Job Posting\nRole: {title}\nExperience: {exp_text}\nLocation: {location}\nCompany: {company}"
            })

    return final_rows