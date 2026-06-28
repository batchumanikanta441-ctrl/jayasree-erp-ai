from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db

from app.models.supplier_ledger import SupplierLedger
from app.models.supplier import Supplier
from app.models.purchase import PurchaseOrder

from app.schemas.supplier_ledger import (
    SupplierLedgerCreate,
    SupplierLedgerResponse
)

router = APIRouter(
    prefix="/supplier-ledger",
    tags=["Supplier Ledger"]
)


@router.post("/", response_model=SupplierLedgerResponse)
def create_supplier_ledger(
    ledger: SupplierLedgerCreate,
    db: Session = Depends(get_db)
):

    supplier = db.query(Supplier).filter(
        Supplier.id == ledger.supplier_id
    ).first()

    if not supplier:
        raise HTTPException(
            status_code=404,
            detail="Supplier not found"
        )

    purchase = db.query(PurchaseOrder).filter(
        PurchaseOrder.id == ledger.purchase_order_id
    ).first()

    if not purchase:
        raise HTTPException(
            status_code=404,
            detail="Purchase order not found"
        )

    previous_balance = (
        db.query(SupplierLedger)
        .filter(
            SupplierLedger.supplier_id == ledger.supplier_id
        )
        .order_by(SupplierLedger.id.desc())
        .first()
    )

    balance = (
        previous_balance.balance
        if previous_balance
        else 0
    )

    balance = balance + ledger.debit - ledger.credit

    new_entry = SupplierLedger(
        supplier_id=ledger.supplier_id,
        purchase_order_id=ledger.purchase_order_id,
        debit=ledger.debit,
        credit=ledger.credit,
        balance=balance,
        remarks=ledger.remarks
    )

    db.add(new_entry)
    db.commit()
    db.refresh(new_entry)

    return new_entry


@router.get("/", response_model=list[SupplierLedgerResponse])
def get_supplier_ledger(
    db: Session = Depends(get_db)
):
    return db.query(SupplierLedger).all()


@router.get("/{supplier_id}")
def get_supplier_history(
    supplier_id: int,
    db: Session = Depends(get_db)
):
    return db.query(SupplierLedger).filter(
        SupplierLedger.supplier_id == supplier_id
    ).all()