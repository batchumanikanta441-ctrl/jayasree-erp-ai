from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db

from app.models.payment import Payment
from app.models.order import SalesOrder

from app.schemas.payment import (
    PaymentCreate,
    PaymentResponse
)

router = APIRouter(
    prefix="/payments",
    tags=["Payments"]
)


@router.post("/", response_model=PaymentResponse)
def create_payment(
    payment: PaymentCreate,
    db: Session = Depends(get_db)
):

    sale = db.query(SalesOrder).filter(
        SalesOrder.id == payment.sales_order_id
    ).first()

    if not sale:
        raise HTTPException(
            status_code=404,
            detail="Sales order not found"
        )

    new_payment = Payment(
        sales_order_id=sale.id,
        amount=sale.total_amount,
        payment_method=payment.payment_method,
        payment_status="Paid",
        transaction_id=f"TXN{sale.id}001"
    )

    sale.payment_status = "Paid"

    db.add(new_payment)
    db.commit()
    db.refresh(new_payment)

    return new_payment


@router.get("/", response_model=list[PaymentResponse])
def get_payments(
    db: Session = Depends(get_db)
):
    return db.query(Payment).all()