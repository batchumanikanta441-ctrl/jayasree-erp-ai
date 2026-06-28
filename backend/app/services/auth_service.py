import random
from datetime import datetime, timedelta


def generate_otp():
    return str(random.randint(100000, 999999))


def get_otp_expiry():
    return datetime.utcnow() + timedelta(minutes=5)


def verify_otp(saved_otp, entered_otp, expiry):
    if saved_otp != entered_otp:
        return False

    if expiry is None:
        return False

    if datetime.utcnow() > expiry:
        return False

    return True