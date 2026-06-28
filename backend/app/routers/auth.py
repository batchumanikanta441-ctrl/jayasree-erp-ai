from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.services.email_service import send_otp_email
from app.core.database import get_db
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token
)

from app.models.user import User
from app.models.role import Role
from app.models.customer import Customer

from sqlalchemy import or_

from app.services.auth_service import (
    generate_otp,
    get_otp_expiry,
    verify_otp,
)

from app.schemas.user import (
    SendOTPRequest,
    VerifyOTPRequest,
)
from app.schemas.user import (
    UserCreate,
    UserResponse,
    UserLogin
)

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


@router.post("/register", response_model=UserResponse)
def register(
    user: UserCreate,
    db: Session = Depends(get_db)
):

    existing_user = db.query(User).filter(
        User.email == user.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    role_id = user.role_id

    if role_id is None:
        customer_role = db.query(Role).filter(
            Role.name == "Customer"
        ).first()

        if customer_role:
            role_id = customer_role.id

    hashed = hash_password(user.password)

    new_user = User(
        name=user.name,
        email=user.email,
        phone=user.phone,
        password_hash=hashed,
        role_id=role_id
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    customer = Customer(
        name=new_user.name,
        phone=new_user.phone,
        email=new_user.email,
        gst_number="",
        address="",
        credit_limit=0
    )

    db.add(customer)
    db.commit()

    return new_user

@router.post("/customer/send-otp")
def customer_send_otp(
    request: SendOTPRequest,
    db: Session = Depends(get_db)
):

    user = db.query(User).filter(
        or_(
            User.email == request.login,
            User.phone == request.login
        )
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    otp = generate_otp()

    user.otp = otp
    user.otp_expiry = get_otp_expiry()

    db.commit()

    send_otp_email(
        user.email,
        otp
    )

    return {
        "message": "OTP sent successfully"
    }


@router.post("/customer/verify-otp")
def customer_verify_otp(
    request: VerifyOTPRequest,
    db: Session = Depends(get_db)
):

    user = db.query(User).filter(
        or_(
            User.email == request.login,
            User.phone == request.login
        )
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    if not verify_otp(
        user.otp,
        request.otp,
        user.otp_expiry
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid or Expired OTP"
        )

    user.email_verified = True
    user.phone_verified = True
    user.otp = None
    user.otp_expiry = None

    db.commit()

    token = create_access_token(
        {
            "sub": user.email,
            "role_id": user.role_id
        }
    )

    return {
        "access_token": token,
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "phone": user.phone,
        "role": "customer"
    }

@router.post("/send-otp")
def send_otp(
    request: SendOTPRequest,
    db: Session = Depends(get_db)
):

    # Only Owner can login through this endpoint

    OWNER_EMAIL = "manib143218@gmail.com"
    OWNER_PHONE = "9100277157"

    if request.login not in [OWNER_EMAIL, OWNER_PHONE]:
        raise HTTPException(
        status_code=403,
        detail="Only Owner can login here"
    )

    user = db.query(User).filter(
      User.email == OWNER_EMAIL
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    otp = generate_otp()

    user.otp = otp
    user.otp_expiry = get_otp_expiry()

    db.commit()

    # Temporary (development only)
    send_otp_email(
        user.email,
        otp
    )

    return {
        "message": "OTP sent successfully"
        }

@router.post("/verify-otp")
def verify_login_otp(
    request: VerifyOTPRequest,
    db: Session = Depends(get_db)
):

    OWNER_EMAIL = "manib143218@gmail.com"
    OWNER_PHONE = "9100277157"

    user = db.query(User).filter(
        User.email == OWNER_EMAIL,
        User.phone == OWNER_PHONE
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    if not verify_otp(
        user.otp,
        request.otp,
        user.otp_expiry
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid or Expired OTP"
        )

    user.otp = None
    user.otp_expiry = None

    db.commit()

    token = create_access_token(
        {
            "sub": user.email,
            "role_id": user.role_id
        }
    )

    return {
        "access_token": token,
        "token_type": "bearer",
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "phone": user.phone,
        "role": user.role,
    }

@router.post("/login")
def login(
    user: UserLogin,
    db: Session = Depends(get_db)
):

    db_user = db.query(User).filter(
        User.email == user.email
    ).first()

    if not db_user:
        raise HTTPException(
            status_code=401,
            detail="Invalid Email"
        )
    print("Entered Password:", user.password)
    print("Stored Hash:", db_user.password_hash)
    print("Verify Result:", verify_password(user.password, db_user.password_hash))

    if not verify_password(
        user.password,
        db_user.password_hash
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid Password"
        )

    token = create_access_token(
        {
            "sub": db_user.email,
            "role_id": db_user.role_id
        }
    )

    return {
    "access_token": token,
    "token_type": "bearer",
    "id": db_user.id,
    "name": db_user.name,
    "email": db_user.email,
    "phone": db_user.phone,
    "role": "owner"
}
