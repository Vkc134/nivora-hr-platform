import os
import re

def split_schemas():
    with open('app/schemas.py', 'r') as f:
        content = f.read()

    os.makedirs('app/schemas_new', exist_ok=True)

    class_to_file = {
        'SignupRequest': 'auth.py',
        'LoginRequest': 'auth.py',
        'TokenResponse': 'auth.py',
        'ForgotPasswordRequest': 'auth.py',
        'ResetPasswordRequest': 'auth.py',
        'GoogleLoginRequest': 'auth.py',
        'EmailOTPSendRequest': 'auth.py',
        'EmailOTPVerifyRequest': 'auth.py',
        'EmailOTPVerifyResponse': 'auth.py',
        
        'UserOut': 'user.py',
        'UserUpdate': 'user.py',
        'UserActivityOut': 'user.py',
        
        'ProfileOut': 'profile.py',
        'ProfileUpdate': 'profile.py',
        
        'CompanyCreate': 'organization.py',
        'CompanyOut': 'organization.py',
        
        'JobCreate': 'job.py',
        'JobUpdate': 'job.py',
        'JobOut': 'job.py',
        'JobPublicView': 'job.py',
        
        'ApplicationCreate': 'application.py',
        'ApplicationUpdate': 'application.py',
        'ApplicationOut': 'application.py',
        
        'WebinarCreate': 'webinar.py',
        'WebinarUpdate': 'webinar.py',
        'WebinarOut': 'webinar.py',
        'WebinarRegistrationOut': 'webinar.py',
        
        'ProjectCreate': 'project.py',
        'ProjectUpdate': 'project.py',
        'ProjectOut': 'project.py',
        'ProjectTaskCreate': 'project.py',
        'ProjectTaskUpdate': 'project.py',
        'ProjectTaskOut': 'project.py',
        'TaskSubmissionCreate': 'project.py',
        'TaskSubmissionUpdate': 'project.py',
        'TaskSubmissionOut': 'project.py',
        
        'MessageCreate': 'communication.py',
        'MessageOut': 'communication.py',
        
        'NotificationOut': 'notification.py',
        'NotificationPreferenceOut': 'notification.py',
        'NotificationPreferenceUpdate': 'notification.py',
        
        'CMSPageCreate': 'cms.py',
        'CMSPageUpdate': 'cms.py',
        'CMSPageOut': 'cms.py',
        'CMSAssetCreate': 'cms.py',
        'CMSAssetOut': 'cms.py',
        
        'LoginAttemptOut': 'security.py',
        'AuditLogOut': 'security.py',
        'SecuritySummary': 'security.py',
        
        'AnalyticsPlatformStats': 'analytics.py',
        'UserDistributionStats': 'analytics.py',
        'MonthlyTrend': 'analytics.py'
    }

    base_imports = """from __future__ import annotations
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from uuid import UUID
from app.models import AppRole

"""
    
    parts = re.split(r'^(?=class )', content, flags=re.MULTILINE)
    
    class_blocks = {}
    for part in parts[1:]:
        match = re.match(r'class (\w+)\s*\(', part)
        if match:
            class_blocks[match.group(1)] = part
            
    file_contents = {}
    for cls_name, filename in class_to_file.items():
        if filename not in file_contents:
            file_contents[filename] = base_imports
            
        if cls_name in class_blocks:
            file_contents[filename] += class_blocks[cls_name] + "\n"
            
    for filename, text in file_contents.items():
        with open(f'app/schemas_new/{filename}', 'w') as out_f:
            out_f.write(text)

    # __init__.py needs to import everything and then run model_rebuilds
    with open('app/schemas_new/__init__.py', 'w') as init_f:
        for filename in sorted(set(class_to_file.values())):
            module_name = filename.replace('.py', '')
            classes_in_file = [c for c, f in class_to_file.items() if f == filename]
            init_f.write(f"from .{module_name} import {', '.join(classes_in_file)}\n")
            
        init_f.write("\n")
        # Ensure rebuilds work where strings were used for types
        init_f.write("UserOut.model_rebuild()\n")
        init_f.write("TokenResponse.model_rebuild()\n")
        init_f.write("TaskSubmissionOut.model_rebuild()\n")
        init_f.write("ApplicationOut.model_rebuild()\n")
        init_f.write("JobOut.model_rebuild()\n")
            
    print("Done splitting schemas.")

if __name__ == "__main__":
    split_schemas()
