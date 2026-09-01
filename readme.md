# 🍔 Food Delivery Mobile App (MVP)

A full-stack **Food Delivery MVP** built using **microservices architecture**, supporting **Customer**, **Vendor**, and **Delivery Partner** workflows.

This project focuses on correctness, simplicity, and scalability-ready design.

---

## 🚀 Features

### Customer App
- View restaurants
- View menu items
- Enter name, contact, and delivery address
- Place order
- Track order status (polling-based)

### Vendor App
- Manage restaurant
- Manage menu items
- View incoming orders
- Accept / Reject orders
- Mark orders ready for delivery

### Delivery Partner App
- View available orders
- Accept delivery
- Mark orders as delivered

---

## 🧱 Architecture

### Frontend
- Expo React Native
- Expo Router
- Three role-based apps:
  - Customer
  - Vendor
  - Delivery Partner

### Backend (Microservices)
- **restaurant-service**
  - Restaurants
  - Menu items
  - Vendor order view
- **order-service**
  - Order creation
  - Order lifecycle
  - Vendor actions
  - Delivery actions

### Database
- Supabase (PostgreSQL)
- Row Level Security disabled for MVP

### Infrastructure
- Docker & Docker Compose
- Independent services
- HTTP-based communication

---

## 🔁 Order Lifecycle

PLACED
→ ACCEPTED_BY_VENDOR / REJECTED_BY_VENDOR
→ READY_FOR_DELIVERY
→ OUT_FOR_DELIVERY
→ DELIVERED

yaml
Copy code

State transitions are enforced by the backend.

---

## ✅ MVP Scope (Intentional)
- ❌ No maps
- ❌ No GPS tracking
- ❌ No payments
- ❌ No notifications
- ✅ Polling instead of realtime

---

## 👍 Pros

- Proper microservices separation
- Clear responsibility boundaries
- Deterministic order state machine
- Simple and reliable polling model
- Clean MVP scope (no overengineering)
- Easy to extend and refactor

---

## ⚠️ Cons

- Shared database across services
- No authentication for delivery partners
- Polling is inefficient at large scale
- Order service handles multiple responsibilities

(All acceptable for an MVP)

---

## 📈 Scalability

### Phase 1: MVP (Current)
- Docker Compose
- Single database
- Polling-based updates

### Phase 2: Moderate Scale
- API Gateway (Nginx/Kong)
- Redis for caching
- Polling optimization

### Phase 3: High Scale
- WebSockets / Server-Sent Events
- Separate databases per service
- Event-driven architecture

### Phase 4: Production
- Auth enforcement
- Payments service
- Maps & tracking
- Notifications service

The current design allows scaling **without rewriting the system**.

---

## 🛠 How to Run

```bash
docker compose up --build
Then start Expo apps:

bash
Copy code
npx expo start