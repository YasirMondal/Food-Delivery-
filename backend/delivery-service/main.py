import os
from fastapi import FastAPI
from supabase import create_client

# -------------------------------------------------
# App & Supabase setup
# -------------------------------------------------

app = FastAPI(title="Delivery Service")

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY")

supabase = create_client(SUPABASE_URL, SUPABASE_ANON_KEY)

# -------------------------------------------------
# Health
# -------------------------------------------------

@app.get("/health")
def health_check():
    return {"status": "delivery-service running"}

# -------------------------------------------------
# Get Orders Available for Delivery
# -------------------------------------------------
# Only orders that vendor marked READY_FOR_DELIVERY
# -------------------------------------------------

@app.get("/orders/available")
def get_available_orders():
    response = (
        supabase
        .table("orders")
        .select("*")
        .eq("status", "READY_FOR_DELIVERY")
        .execute()
    )

    return {
        "count": len(response.data),
        "orders": response.data
    }

# -------------------------------------------------
# Accept Order for Delivery
# First-come-first-serve
# -------------------------------------------------

@app.post("/orders/{order_id}/accept")
def accept_delivery(order_id: str, delivery_id: str):
    # 1. Fetch order
    response = (
        supabase
        .table("orders")
        .select("*")
        .eq("id", order_id)
        .execute()
    )

    if not response.data:
        return {"error": "Order not found"}

    order = response.data[0]

    # 2. Ensure order is still available
    if order["status"] != "READY_FOR_DELIVERY":
        return {
            "error": f"Order not available (status: {order['status']})"
        }

    # 3. Assign delivery partner
    supabase.table("orders").update({
        "status": "ACCEPTED_BY_DELIVERY",
        "delivery_id": delivery_id
    }).eq("id", order_id).execute()

    return {
        "order_id": order_id,
        "status": "ACCEPTED_BY_DELIVERY",
        "delivery_id": delivery_id
    }

# -------------------------------------------------
# Mark Order Picked Up
# -------------------------------------------------

@app.post("/orders/{order_id}/pickup")
def mark_picked_up(order_id: str):
    response = (
        supabase
        .table("orders")
        .select("*")
        .eq("id", order_id)
        .execute()
    )

    if not response.data:
        return {"error": "Order not found"}

    order = response.data[0]

    if order["status"] != "ACCEPTED_BY_DELIVERY":
        return {
            "error": f"Cannot pick up order in status {order['status']}"
        }

    supabase.table("orders").update({
        "status": "PICKED_UP"
    }).eq("id", order_id).execute()

    return {
        "order_id": order_id,
        "status": "PICKED_UP"
    }

# -------------------------------------------------
# Mark Order Delivered
# -------------------------------------------------

@app.post("/orders/{order_id}/deliver")
def mark_delivered(order_id: str):
    response = (
        supabase
        .table("orders")
        .select("*")
        .eq("id", order_id)
        .execute()
    )

    if not response.data:
        return {"error": "Order not found"}

    order = response.data[0]

    if order["status"] != "PICKED_UP":
        return {
            "error": f"Cannot deliver order in status {order['status']}"
        }

    supabase.table("orders").update({
        "status": "DELIVERED"
    }).eq("id", order_id).execute()

    return {
        "order_id": order_id,
        "status": "DELIVERED"
    }
