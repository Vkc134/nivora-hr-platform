import json
import os
import re

def split_models():
    with open('app/models.py', 'r') as f:
        content = f.read()

    # Create the target directory if it doesn't exist
    os.makedirs('app/models_new', exist_ok=True)

    # Dictionary pointing which class goes into which file
    class_to_file = {
        'AppRole': 'auth.py',
        
        'User': 'user.py',
        'LoginAttempt': 'user.py',
        'ApiKey': 'user.py',
        
        'Profile': 'profile.py',
        
        'Company': 'organization.py',
        
        'Job': 'job.py',
        'Promotion': 'job.py',
        
        'Application': 'application.py',
        'ApplicationNote': 'application.py',
        
        'Interview': 'interview.py',
        
        'Webinar': 'webinar.py',
        'WebinarRegistration': 'webinar.py',
        
        'Project': 'project.py',
        'ProjectTask': 'project.py',
        'TaskSubmission': 'project.py',
        
        'CMSPage': 'cms.py',
        'CMSAsset': 'cms.py',
        
        'NotificationType': 'notification.py',
        'Notification': 'notification.py',
        'NotificationPreference': 'notification.py',
        'NotificationLog': 'notification.py',
        
        'AuditLog': 'audit.py',
        
        'DirectMessage': 'communication.py',
        'EmailLog': 'communication.py',
        'EmailOTP': 'communication.py',
        'VerifiedEmail': 'communication.py',
        'OTPRequestLog': 'communication.py'
    }

    base_imports = """from datetime import datetime
from typing import Optional, List
from uuid import UUID, uuid4
from beanie import Document, Link, PydanticObjectId
from pydantic import Field, EmailStr
from enum import Enum
import enum

"""
    
    # regex to find class blocks
    parts = re.split(r'^(?=class )', content, flags=re.MULTILINE)
    
    class_blocks = {}
    for part in parts[1:]:
        match = re.match(r'class (\w+)\s*\(', part)
        if match:
            class_blocks[match.group(1)] = part
            
    # Group by file
    file_contents = {}
    for cls_name, filename in class_to_file.items():
        if filename not in file_contents:
            file_contents[filename] = base_imports
            
        if cls_name == 'User':
            file_contents[filename] += "from .auth import AppRole\n\n"
        
        if cls_name in class_blocks:
            file_contents[filename] += class_blocks[cls_name] + "\n"
            
    # Write files
    for filename, text in file_contents.items():
        with open(f'app/models_new/{filename}', 'w') as out_f:
            out_f.write(text)

    # Create __init__.py so 'from app.models import User' keeps working seamlessly
    with open('app/models_new/__init__.py', 'w') as init_f:
        # Group classes by file for cleaner imports
        for filename in sorted(set(class_to_file.values())):
            module_name = filename.replace('.py', '')
            classes_in_file = [c for c, f in class_to_file.items() if f == filename]
            init_f.write(f"from .{module_name} import {', '.join(classes_in_file)}\n")
            
    print("Done splitting models.")

if __name__ == "__main__":
    split_models()
