import os
import smtplib
import logging

from email.message import EmailMessage


def send_notification(subject, body):

    smtp_host = os.getenv("SMTP_HOST")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_username = os.getenv("SMTP_USERNAME")
    smtp_password = os.getenv("SMTP_PASSWORD")
    recipient = os.getenv("NOTIFICATION_EMAIL")

    if not all([
        smtp_host,
        smtp_username,
        smtp_password,
        recipient
    ]):
        logging.warning("Email notification is not configured.")
        return False, "Email settings are not configured"

    message = EmailMessage()
    message["Subject"] = subject
    message["From"] = smtp_username
    message["To"] = recipient
    message.set_content(body)

    try:
        with smtplib.SMTP(smtp_host, smtp_port, timeout=15) as server:
            server.starttls()
            server.login(smtp_username, smtp_password)
            server.send_message(message)

        return True, "Email notification sent successfully"

    except Exception as error:
        logging.error("Email notification failed: %s", error)
        return False, "Email notification could not be sent"