from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db

from app.models.order import SalesOrder
from app.models.customer import Customer
from app.models.product import Product

from app.schemas.sales import (
    SalesCreate,
    SalesResponse,
)

router = APIRouter(
    prefix="/sales",
    tags=["Sales"]
)


# =====================================================
# CUSTOMER PLACE ORDER
# =====================================================

@router.post("/", response_model=SalesResponse)
def place_order(
    sale: SalesCreate,
    db: Session = Depends(get_db)
):

    customer = db.query(Customer).filter(
        Customer.id == sale.customer_id
    ).first()

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    product = db.query(Product).filter(
        Product.id == sale.product_id
    ).first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    if product.stock < sale.quantity:
        raise HTTPException(
            status_code=400,
            detail="Insufficient Stock"
        )

    total = product.price * sale.quantity

    order = SalesOrder(
        customer_id=sale.customer_id,
        product_id=sale.product_id,
        quantity=sale.quantity,
        unit_price=product.price,
        total_amount=total,
        payment_method=sale.payment_method,

        # Customer has paid
        payment_status="Paid",

        # Waiting for owner approval
        order_status="Pending",

        rejection_reason=None,

        estimated_delivery="2-3 Days"
    )

    db.add(order)

    db.commit()

    db.refresh(order)

    return order


# =====================================================
# CUSTOMER MY ORDERS
# =====================================================

@router.get("/customer/{customer_id}",
response_model=list[SalesResponse])
def customer_orders(
    customer_id: int,
    db: Session = Depends(get_db)
):

    return (
        db.query(SalesOrder)
        .filter(
            SalesOrder.customer_id == customer_id
        )
        .order_by(
            SalesOrder.id.desc()
        )
        .all()
    )


# =====================================================
# OWNER SALES & ORDERS
# =====================================================

@router.get(
    "/owner",
    response_model=list[SalesResponse]
)
def owner_orders(
    db: Session = Depends(get_db)
):

    return (
        db.query(SalesOrder)
        .order_by(
            SalesOrder.id.desc()
        )
        .all()
    )


# =====================================================
# GET SINGLE ORDER
# =====================================================

@router.get(
    "/{order_id}",
    response_model=SalesResponse
)
def get_order(
    order_id: int,
    db: Session = Depends(get_db)
):

    order = (
        db.query(SalesOrder)
        .filter(
            SalesOrder.id == order_id
        )
        .first()
    )

    if not order:

        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    return order
# =====================================================
# OWNER APPROVE ORDER
# =====================================================

@router.put(
    "/approve/{order_id}",
    response_model=SalesResponse
)
def approve_order(
    order_id: int,
    db: Session = Depends(get_db)
):

    order = (
        db.query(SalesOrder)
        .filter(SalesOrder.id == order_id)
        .first()
    )

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    if order.order_status != "Pending":
        raise HTTPException(
            status_code=400,
            detail="Order already processed"
        )

    product = (
        db.query(Product)
        .filter(Product.id == order.product_id)
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    if product.stock < order.quantity:
        raise HTTPException(
            status_code=400,
            detail="Insufficient Stock"
        )

    # Reduce stock ONLY after approval
    product.stock -= order.quantity

    order.order_status = "Approved"

    order.rejection_reason = None

    order.estimated_delivery = "2-3 Days"

    db.commit()

    db.refresh(order)

    return order


# =====================================================
# OWNER REJECT ORDER
# =====================================================

@router.put(
    "/reject/{order_id}"
)
def reject_order(
    order_id: int,
    reason: str = "",
    db: Session = Depends(get_db)
):

    order = (
        db.query(SalesOrder)
        .filter(
            SalesOrder.id == order_id
        )
        .first()
    )

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    order.order_status = "Rejected"

    order.rejection_reason = reason

    db.commit()

    return {
        "message": "Order Rejected"
    }


# =====================================================
# OUT FOR DELIVERY
# =====================================================

@router.put(
    "/dispatch/{order_id}",
    response_model=SalesResponse
)
def dispatch_order(
    order_id: int,
    db: Session = Depends(get_db)
):

    order = (
        db.query(SalesOrder)
        .filter(
            SalesOrder.id == order_id
        )
        .first()
    )

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    order.order_status = "Out for Delivery"

    db.commit()

    db.refresh(order)

    return order


# =====================================================
# DELIVERED
# =====================================================

@router.put(
    "/deliver/{order_id}",
    response_model=SalesResponse
)
def deliver_order(
    order_id: int,
    db: Session = Depends(get_db)
):

    order = (
        db.query(SalesOrder)
        .filter(
            SalesOrder.id == order_id
        )
        .first()
    )

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    order.order_status = "Delivered"

    db.commit()

    db.refresh(order)

    return order


# =====================================================
# DELETE ORDER
# =====================================================

@router.delete("/{order_id}")
def delete_order(
    order_id: int,
    db: Session = Depends(get_db)
):

    order = (
        db.query(SalesOrder)
        .filter(
            SalesOrder.id == order_id
        )
        .first()
    )

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    db.delete(order)

    db.commit()

    return {
        "message": "Order Deleted Successfully"
    }