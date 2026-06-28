import smtplib
import os

from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from dotenv import load_dotenv

load_dotenv()


SMTP_SERVER = os.getenv("SMTP_SERVER")
SMTP_PORT = int(os.getenv("SMTP_PORT"))

SMTP_EMAIL = os.getenv("SMTP_EMAIL")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD")


def send_otp_email(receiver_email: str, otp: str):

    message = MIMEMultipart()

    message["From"] = SMTP_EMAIL
    message["To"] = receiver_email
    message["Subject"] = "Jayasree ERP AI - Login OTP"

    body = f"""
Hello,

Your One Time Password (OTP) is:

{otp}

This OTP is valid for 5 minutes.

If you didn't request this OTP, please ignore this email.

Regards,
Jayasree ERP AI
"""

    message.attach(MIMEText(body, "plain"))
    try:
        server = smtplib.SMTP(SMTP_SERVER, SMTP_PORT)
        server.starttls()

        server.login(SMTP_EMAIL, SMTP_PASSWORD)

        server.sendmail(
            SMTP_EMAIL,
            receiver_email,
            message.as_string()
        )

        server.quit()

        print("✅ Email sent successfully")

    except Exception as e:
        print("❌ Email Error:")
        print(e)