from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db

from app.models.invoice import Invoice
from app.models.order import SalesOrder
from app.models.customer import Customer

from app.schemas.invoice import (
    InvoiceCreate,
    InvoiceResponse
)

router = APIRouter(
    prefix="/invoices",
    tags=["Invoices"]
)


@router.post("/", response_model=InvoiceResponse)
def create_invoice(
    invoice: InvoiceCreate,
    db: Session = Depends(get_db)
):

    sale = db.query(SalesOrder).filter(
        SalesOrder.id == invoice.sales_order_id
    ).first()

    if not sale:
        raise HTTPException(
            status_code=404,
            detail="Sales order not found"
        )

    customer = db.query(Customer).filter(
        Customer.id == sale.customer_id
    ).first()

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    new_invoice = Invoice(
        sales_order_id=sale.id,
        invoice_number=f"INV{sale.id:05d}",
        customer_name=customer.name,
        total_amount=sale.total_amount,
        payment_status=sale.payment_status,
        invoice_status="Generated"
    )

    db.add(new_invoice)
    db.commit()
    db.refresh(new_invoice)

    return new_invoice


@router.get("/", response_model=list[InvoiceResponse])
def get_invoices(
    db: Session = Depends(get_db)
):
    return db.query(Invoice).all()