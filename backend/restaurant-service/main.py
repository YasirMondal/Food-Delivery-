import os
from fastapi import FastAPI
from pydantic import BaseModel
from supabase import create_client

# -------------------------------------------------
# App & Supabase setup
# -------------------------------------------------

app = FastAPI(title="Restaurant Service")

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY")

supabase = create_client(SUPABASE_URL, SUPABASE_ANON_KEY)

# -------------------------------------------------
# Models
# -------------------------------------------------

class CreateRestaurantRequest(BaseModel):
    vendor_id: str
    name: str


class CreateMenuItemRequest(BaseModel):
    restaurant_id: str
    name: str
    price: float


# -------------------------------------------------
# Health
# -------------------------------------------------

@app.get("/health")
def health_check():
    return {"status": "restaurant-service running"}

# -------------------------------------------------
# Restaurants
# -------------------------------------------------

@app.post("/restaurants")
def create_restaurant(payload: CreateRestaurantRequest):
    response = (
        supabase
        .table("restaurants")
        .insert({
            "vendor_id": payload.vendor_id,
            "name": payload.name,
            "is_active": True
        })
        .execute()
    )
    return response.data[0]


@app.get("/restaurants")
def list_restaurants():
    response = (
        supabase
        .table("restaurants")
        .select("*")
        .eq("is_active", True)
        .execute()
    )
    return response.data


@app.get("/vendors/{vendor_id}/restaurants")
def list_vendor_restaurants(vendor_id: str):
    response = (
        supabase
        .table("restaurants")
        .select("*")
        .eq("vendor_id", vendor_id)
        .execute()
    )
    return response.data

# -------------------------------------------------
# Menu Items
# -------------------------------------------------

@app.post("/menu-items")
def create_menu_item(payload: CreateMenuItemRequest):
    response = (
        supabase
        .table("menu_items")
        .insert({
            "restaurant_id": payload.restaurant_id,
            "name": payload.name,
            "price": payload.price
        })
        .execute()
    )
    return response.data[0]


@app.get("/restaurants/{restaurant_id}/menu")
def get_menu_items(restaurant_id: str):
    response = (
        supabase
        .table("menu_items")
        .select("*")
        .eq("restaurant_id", restaurant_id)
        .execute()
    )
    return response.data

# -------------------------------------------------
# Vendor Order View (READ-ONLY, FIXED)
# -------------------------------------------------

@app.get("/restaurants/{restaurant_id}/orders")
def get_restaurant_orders(restaurant_id: str):
    response = (
        supabase
        .table("orders")
        .select("""
            id,
            status,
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
        .eq("restaurant_id", restaurant_id)
        .execute()
    )

    return response.data
