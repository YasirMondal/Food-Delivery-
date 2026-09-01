import os
import uuid
from typing import List
from uuid import UUID

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from supabase import create_client

app = FastAPI(title="Order Service")

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY")

supabase = create_client(SUPABASE_URL, SUPABASE_ANON_KEY)

# -------------------------------------------------
# Models
# -------------------------------------------------

class OrderItem(BaseModel):
    menu_item_id: str
    quantity: int


class CreateOrderRequest(BaseModel):
    restaurant_id: str
    customer_name: str
    customer_contact: str
    delivery_address: str
    items: List[OrderItem]


# -------------------------------------------------
# Utils
# -------------------------------------------------

def validate_uuid(value: str, name: str = "id"):
    try:
        UUID(value)
    except Exception:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid {name}"
        )


# -------------------------------------------------
# Health
# -------------------------------------------------

@app.get("/health")
def health_check():
    return {"status": "order-service running"}


# =================================================
# DELIVERY LIST (STATIC — MUST STAY ABOVE /{order_id})
# =================================================

@app.get("/orders/available")
def list_available_orders():
    res = (
        supabase
        .table("orders")
        .select("""
            id,
            customer_name,
            customer_contact,
            delivery_address,
            order_items (
                quantity,
                menu_items (
                    name
                )
            )
        """)
        .eq("status", "READY_FOR_DELIVERY")
        .execute()
    )

    return res.data


# -------------------------------------------------
# Create Order (Customer)
# -------------------------------------------------

@app.post("/orders")
def create_order(payload: CreateOrderRequest):
    validate_uuid(payload.restaurant_id, "restaurant_id")

    customer_id = str(uuid.uuid4())

    order_res = (
        supabase
        .table("orders")
        .insert({
            "customer_id": customer_id,
            "restaurant_id": payload.restaurant_id,
            "customer_name": payload.customer_name,
            "customer_contact": payload.customer_contact,
            "delivery_address": payload.delivery_address,
            "status": "PLACED"
        })
        .execute()
    )

    if not order_res.data:
        raise HTTPException(status_code=500, detail="Order creation failed")

    order = order_res.data[0]
    order_id = order["id"]

    items_payload = [
        {
            "order_id": order_id,
            "menu_item_id": item.menu_item_id,
            "quantity": item.quantity
        }
        for item in payload.items
    ]

    supabase.table("order_items").insert(items_payload).execute()

    return {
        "order_id": order_id,
        "status": "PLACED"
    }


# -------------------------------------------------
# Get Order (SAFE)
# -------------------------------------------------

@app.get("/orders/{order_id}")
def get_order(order_id: str):
    validate_uuid(order_id, "order_id")

    res = (
        supabase
        .table("orders")
        .select("*")
        .eq("id", order_id)
        .single()
        .execute()
    )

    if not res.data:
        raise HTTPException(status_code=404, detail="Order not found")

    return res.data


# -------------------------------------------------
# Vendor actions
# -------------------------------------------------

@app.post("/orders/{order_id}/accept")
def accept_order(order_id: str):
    validate_uuid(order_id)

    res = (
        supabase
        .table("orders")
        .select("status")
        .eq("id", order_id)
        .single()
        .execute()
    )

    order = res.data
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if order["status"] != "PLACED":
        raise HTTPException(
            status_code=400,
            detail=f"Cannot accept order in status {order['status']}"
        )

    supabase.table("orders").update(
        {"status": "ACCEPTED_BY_VENDOR"}
    ).eq("id", order_id).execute()

    return {"order_id": order_id, "status": "ACCEPTED_BY_VENDOR"}


@app.post("/orders/{order_id}/reject")
def reject_order(order_id: str):
    validate_uuid(order_id)

    supabase.table("orders").update(
        {"status": "REJECTED_BY_VENDOR"}
    ).eq("id", order_id).execute()

    return {"order_id": order_id, "status": "REJECTED_BY_VENDOR"}


@app.post("/orders/{order_id}/ready")
def mark_ready(order_id: str):
    validate_uuid(order_id)

    res = (
        supabase
        .table("orders")
        .select("status")
        .eq("id", order_id)
        .single()
        .execute()
    )

    if res.data["status"] != "ACCEPTED_BY_VENDOR":
        raise HTTPException(
            status_code=400,
            detail="Order must be accepted before marking ready"
        )

    supabase.table("orders").update(
        {"status": "READY_FOR_DELIVERY"}
    ).eq("id", order_id).execute()

    return {"order_id": order_id, "status": "READY_FOR_DELIVERY"}


# -------------------------------------------------
# Delivery actions
# -------------------------------------------------

@app.post("/orders/{order_id}/assign")
def assign_order(order_id: str):
    validate_uuid(order_id)

    res = (
        supabase
        .table("orders")
        .select("status")
        .eq("id", order_id)
        .single()
        .execute()
    )

    if res.data["status"] != "READY_FOR_DELIVERY":
        raise HTTPException(
            status_code=400,
            detail="Order not available for delivery"
        )

    supabase.table("orders").update(
        {"status": "OUT_FOR_DELIVERY"}
    ).eq("id", order_id).execute()

    return {"order_id": order_id, "status": "OUT_FOR_DELIVERY"}


@app.post("/orders/{order_id}/delivered")
def mark_delivered(order_id: str):
    validate_uuid(order_id)

    res = (
        supabase
        .table("orders")
        .select("status")
        .eq("id", order_id)
        .single()
        .execute()
    )

    if res.data["status"] != "OUT_FOR_DELIVERY":
        raise HTTPException(
            status_code=400,
            detail="Order not out for delivery"
        )

    supabase.table("orders").update(
        {"status": "DELIVERED"}
    ).eq("id", order_id).execute()

    return {"order_id": order_id, "status": "DELIVERED"}
