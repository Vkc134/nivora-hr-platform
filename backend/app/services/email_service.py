import smtplib
import os
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime
from typing import Optional
from uuid import UUID
from app.models import EmailLog

async def send_email(
    to_email: str, 
    subject: str, 
    body: str, 
    user_id: Optional[UUID] = None, 
    template_name: str = "general_notification"
):
    """
    Sends an email using SMTP and logs the result in MongoDB.
    This function is designed to be run as a BackgroundTask.
    """
    smtp_host = os.getenv("SMTP_HOST")
    smtp_port = int(os.getenv("SMTP_PORT", 587))
    smtp_user = os.getenv("SMTP_USER")
    smtp_password = os.getenv("SMTP_PASSWORD")
    email_from = os.getenv("EMAIL_FROM")

    sent_status = "sent"
    
    try:
        # Create message
        msg = MIMEMultipart()
        msg["From"] = email_from
        msg["To"] = to_email
        msg["Subject"] = subject
        msg.attach(MIMEText(body, "plain"))

        # Connect and send
        server = smtplib.SMTP(smtp_host, smtp_port)
        server.starttls()
        server.login(smtp_user, smtp_password)
        server.send_message(msg)
        server.quit()
        
    except Exception as e:
        print(f"SMTP Error: {e}")
        sent_status = f"failed: {str(e)}"

    # Audit Logging in EmailLog collection
    try:
        log_entry = EmailLog(
            user_id=user_id if user_id else UUID("00000000-0000-0000-0000-000000000000"),
            template_name=template_name,
            sent_status=sent_status,
            timestamp=datetime.utcnow()
        )
        await log_entry.insert()
    except Exception as log_err:
        print(f"Failed to log email: {log_err}")

    return sent_status == "sent"
