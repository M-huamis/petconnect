# PetConnect - Architecture Diagram

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         PETCONNECT SYSTEM                               │
└─────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────────┐
│                          FRONTEND (React + Vite)                         │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                        NAVBAR COMPONENT                         │   │
│  │  ┌──────────────────────────────────────────────────────────┐  │   │
│  │  │  🔔 Notification Bell                                   │  │   │
│  │  │  ├─ Badge: Unread Count                                │  │   │
│  │  │  ├─ Popover: Notification List                         │  │   │
│  │  │  └─ Actions: Mark as Read                              │  │   │
│  │  └──────────────────────────────────────────────────────────┘  │   │
│  └──────────────��──────────────────────────────────────────────────┘   │
│                                                                          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    SOCKET CONTEXT                              │   │
│  │  ├─ Socket Connection                                         │   │
│  │  ├─ Notifications State                                       │   │
│  │  ├─ Unread Count                                              │   │
│  │  └─ Room Management                                           │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    PAGES & COMPONENTS                          │   │
│  │  ├─ SellerPetAdmin (Add/Manage Pets)                          │   │
│  │  ├─ Store (Browse Products)                                   │   │
│  │  ├─ Vets (Book Appointments)                                  │   │
│  │  └─ PetList (View Pets)                                       │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                          │
└──────────────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┼───────────────┐
                    │               │               │
                    ▼               ▼               ▼
            ┌──────────────┐ ┌──────────────┐ ┌───��──────────┐
            │   HTTP API   │ │  Socket.io   │ │   Axios      │
            │  (REST)      │ │  (Real-time) │ │  (HTTP)      │
            └──────────────┘ └──────────────┘ └──────────────┘
                    │               │               │
                    └───────────────┼───────────────┘
                                    │
                                    ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                    BACKEND (Node.js + Express)                           │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌────────────────────────────────────────────��────────────────────┐   │
│  │                      API ROUTES                                │   │
│  │  ├─ /api/pets (GET, POST, PUT, DELETE)                        │   │
│  │  ├─ /api/pets/seller/my-pets (GET)                            │   │
│  │  ├─ /api/appointments (POST, GET)                             │   │
│  │  ├─ /api/orders (POST, GET)                                   │   │
│  │  ├─ /api/notifications (GET, PUT)                             │   │
│  │  └─ /api/products (GET, POST, PUT, DELETE)                    │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    CONTROLLERS                                 │   │
│  │  ├─ petController                                              │   │
│  │  │  └─ createPet() → Create Notification                      │   │
│  │  ├─ appointmentController                                      │   │
│  │  │  └─ bookAppointment() → Create Notifications (2)           │   │
│  │  ├─ orderController                                            │   │
│  │  │  └─ createOrder() → Create Notifications (2+)              │   │
│  │  └─ notificationController                                     │   │
│  │     ├─ getNotifications()                                      │   │
│  │     └─ markAsRead()                                            │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    SOCKET.IO SERVER                            │   │
│  │  ├─ Connection Handling                                        │   │
│  │  ├─ Room Management                                            │   │
│  │  │  ├─ user-${userId}                                         │   │
│  │  │  ├─ seller-${sellerId}                                     │   │
│  │  │  └─ vet-${vetId}                                           │   │
│  │  └─ Event Broadcasting                                         │   │
│  │     ├─ new-notification                                        │   │
│  │     ├─ pet-created                                             │   │
│  │     ├─ appointment-confirmed                                   │   │
│  │     └─ new-appointment                                         │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    MIDDLEWARE                                  │   │
│  │  ├─ Authentication (JWT)                                       │   │
│  │  ├─ Authorization (Role-based)                                 │   │
│  │  └─ Error Handling                                             │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                          │
└──────────────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┼───────────────┐
                    │               │               │
                    ▼               ▼               ▼
            ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
            │  MongoDB     │ │  File System │ │  JWT Secret  │
            │  (Database)  │ │  (Uploads)   │ │  (Config)    │
            ��──────────────┘ └──────────────┘ └──────────────┘
```

---

## Data Flow: Pet Listing Creation

```
SELLER ACTION
    │
    ▼
┌─────────────────────────────────────────┐
│ SellerPetAdmin.js                       │
│ - Form submission                       │
│ - POST /api/pets                        │
└─────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────┐
│ petController.createPet()               │
│ - Validate input                        │
│ - Save to MongoDB                       │
│ - Create Notification record            │
│ - Emit socket.io events                 │
└─────────────────────────────────────────┘
    │
    ├─────────────────────────────────────┐
    │                                     │
    ▼                                     ▼
┌──────────────────────┐      ┌──────────────────────┐
│ MongoDB              │      │ Socket.io Server     │
│ - Save Pet           ��      │ - Emit to user room  │
│ - Save Notification  │      │ - Broadcast update   │
└──────────────────────┘      └──────────────────────┘
    │                                     │
    │                                     ▼
    │                         ┌──────────────────────┐
    │                         │ Frontend Socket      │
    │                         │ - Receive event      │
    │                         │ - Update state       │
    │                         │ - Render notification│
    │                         └──────────────────────┘
    │                                     │
    └─────────────────────────────────────┘
                    │
                    ▼
        ┌──────────────────────────┐
        │ Navbar                   │
        │ - Show notification bell │
        │ - Update badge count     │
        │ - Display in popover     │
        └──────────────────────────┘
```

---

## Data Flow: Appointment Booking

```
BUYER ACTION
    │
    ▼
┌─────────────────────────────────────────┐
│ Vets.js / VetProfile.js                 │
│ - Book Appointment Form                 │
│ - POST /api/appointments                │
└─────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────┐
│ appointmentController.bookAppointment() │
│ - Validate input                        │
│ - Save Appointment                      │
│ - Create 2 Notifications                │
│ - Emit socket.io events                 │
└─────────────────────────────────────────┘
    │
    ├─────────────────────────────────────┐
    │                                     │
    ▼                                     ▼
┌──────────────────────┐      ┌─────────���────────────┐
│ MongoDB              │      │ Socket.io Server     │
│ - Save Appointment   │      │ - Emit to user room  │
│ - Save 2 Notif.      │      │ - Emit to vet room   │
└──────────────────────┘      └──────────────────────┘
    │                                     │
    │                    ┌────────────────┼────────────────┐
    │                    │                │                │
    │                    ▼                ▼                ▼
    │            ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
    │            │ Buyer Socket │  │ Vet Socket   │  │ Broadcast    │
    │            │ - Receive    │  │ - Receive    │  │ - Update     │
    │            │ - Update     │  │ - Update     │  │ - Refresh    │
    │            └──────────────┘  └──────────────┘  └──────────────┘
    │                    │                │
    └────────────────────┼────────────────┘
                         │
                         ▼
        ┌──────────────────────────────────┐
        │ Both Users' Navbars              │
        │ - Show notification bell         │
        │ - Update badge count             │
        │ - Display in popover             │
        └──────────────────────────────────┘
```

---

## Data Flow: Product Order

```
BUYER ACTION
    │
    ▼
┌─────────────────────────────────────────┐
│ StoreSection.js                         │
│ - Add to Cart                           │
│ - Checkout                              │
│ - POST /api/orders                      │
└─────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────┐
│ orderController.createOrder()           │
│ - Validate items                        │
│ - Check stock                           │
│ - Save Order                            │
│ - Create Notifications (1 + N)          │
│ - Emit socket.io events                 │
└─────────────────────────────────────────┘
    │
    ├─────────────────────────────────────┐
    │                                     │
    ▼                                     ▼
┌──────────────────────┐      ┌──────────────────────┐
│ MongoDB              │      │ Socket.io Server     │
│ - Save Order         │      │ - Emit to buyer room │
│ - Save Notif. (1+N)  │      │ - Emit to seller(s)  │
│ - Update Stock       │      │ - Broadcast update   │
└──────────────────────┘      └──────────────────────┘
    │                                     │
    │                    ┌────────────────┼────────────────┐
    │                    │                │                │
    │                    ▼                ▼                ▼
    │            ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
    │            │ Buyer Socket │  │ Seller(s)    │  │ Broadcast    │
    │            │ - Receive    │  │ Socket       │  │ - Update     │
    │            │ - Update     │  │ - Receive    │  │ - Refresh    │
    │            └──────────────┘  │ - Update     │  └──────────────┘
    │                    │          └──────────────┘
    │                    │                │
    └────────────────────┼────────────────┘
                         │
                         ▼
        ┌──────────────────────────────────┐
        │ All Users' Navbars               │
        │ - Show notification bell         │
        │ - Update badge count             │
        │ - Display in popover             │
        └──────────────────────────────────┘
```

---

## Notification State Management

```
┌─────────────────────────────────────────────────────────────┐
│                  SOCKET CONTEXT STATE                       │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  notifications: [                                           │
│    {                                                        │
│      id: "...",                                             │
│      title: "Pet Listing Created",                          │
│      message: "Your sale listing for...",                   │
│      type: "pet",                                           │
│      data: { petId, petName, petType },                     │
│      timestamp: "2024-01-15T10:30:00Z",                     │
│      read: false                                            │
│    },                                                       │
│    ...                                                      │
│  ]                                                          │
│                                                             │
│  unreadCount: 3                                             │
│                                                             │
│  Functions:                                                 │
│  - addNotification(notification)                            │
│  - markAsRead(id)                                           │
│  - markAsRead() // all                                      │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## Database Schema

```
┌─────────────────────────────────────────────────────────────┐
│                    NOTIFICATION COLLECTION                  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  {                                                          │
│    _id: ObjectId,                                           │
│    recipient: ObjectId (User),                              │
│    sender: ObjectId (User),                                 │
│    title: String,                                           │
│    message: String,                                         │
│    type: String (pet|appointment|order),                    │
│    data: {                                                  │
│      petId: ObjectId,                                       │
│      appointmentId: ObjectId,                               │
│      orderId: ObjectId,                                     │
│      ...                                                    │
│    },                                                       │
│    read: Boolean,                                           │
│    createdAt: Date,                                         │
│    updatedAt: Date                                          │
│  }                                                          │
│                                                             │
│  Indexes:                                                   │
│  - recipient (for querying user notifications)              │
│  - createdAt (for sorting)                                  │
│  - read (for filtering unread)                              │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## Socket.io Room Structure

```
┌─────────────────────────────────────────────────────────────┐
│                    SOCKET.IO ROOMS                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  user-${userId}                                             │
│  ├─ Purpose: Personal notifications                         │
│  ├─ Members: Single user                                    │
│  └─ Events: new-notification, appointment-confirmed         │
│                                                             │
│  seller-${sellerId}                                         │
│  ├─ Purpose: Seller-specific notifications                  │
│  ├─ Members: Single seller                                  │
│  └─ Events: new-order, product-updated                      │
│                                                             │
│  vet-${vetId}                                               │
│  ├─ Purpose: Vet-specific notifications                     │
│  ├─ Members: Single vet                                     │
│  └─ Events: new-appointment, appointment-cancelled          │
│                                                             │
│  Global Broadcast                                           │
│  ├─ Purpose: System-wide updates                            │
│  ├─ Members: All connected users                            │
│  └─ Events: pet-created, products-updated                   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## Component Hierarchy

```
App
├─ SocketProvider
│  ���─ Router
│     ├─ MainLayout
│     │  ├─ Navbar
│     │  │  └─ RealtimeNotifications
│     │  │     ├─ IconButton (bell)
│     │  │     ├─ Badge (count)
│     │  │     └─ Popover
│     │  │        └─ NotificationList
│     │  │           └─ NotificationItem (x N)
│     │  │
│     │  └─ Sidebar
│     │
│     └─ Routes
│        ├─ SellerPetAdmin
│        ├─ Store
│        ├─ Vets
│        ├─ PetList
│        └─ ...
```

---

## API Request/Response Flow

```
REQUEST
┌─────────────────────────────────────────┐
│ POST /api/pets                          │
│ Authorization: Bearer {token}           │
│ Content-Type: application/json          │
│                                         │
│ {                                       │
│   name: "Golden Retriever",             │
│   species: "Dog",                       │
│   breed: "Golden Retriever",            │
│   age: "3 months",                      │
│   gender: "Male",                       │
│   type: "sale",                         │
│   price: 500,                           │
│   description: "...",                   │
│   images: ["url1", "url2"]              │
│ }                                       │
└─────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────┐
│ Backend Processing                      │
│ - Validate input                        │
│ - Save to MongoDB                       │
│ - Create notification                   │
│ - Emit socket.io event                  │
└─────────────────────────────────────────┘
         │
         ▼
RESPONSE
┌─────────────────────────────────────────┐
│ 201 Created                             │
│ Content-Type: application/json          │
│                                         │
│ {                                       │
│   _id: "507f1f77bcf86cd799439011",      │
│   name: "Golden Retriever",             │
│   species: "Dog",                       │
│   breed: "Golden Retriever",            │
│   age: "3 months",                      │
│   gender: "Male",                       │
│   type: "sale",                         │
│   price: 500,                           │
│   description: "...",                   │
│   images: ["url1", "url2"],             │
│   listedBy: "507f1f77bcf86cd799439012", │
│   status: "available",                  │
│   createdAt: "2024-01-15T10:30:00Z",    │
│   updatedAt: "2024-01-15T10:30:00Z"     │
│ }                                       │
└─────────────────────────────────────────┘
```

---

## Error Handling Flow

```
ERROR OCCURS
    │
    ▼
┌─────────────────────────────────────────┐
│ Backend Error Handler                   │
│ - Log error                             │
│ - Generate error response               │
│ - Send HTTP status code                 │
└─────────────────────────────────────────┘
    │
    ▼
┌──────────────────────────────────��──────┐
│ Frontend Error Handler                  │
│ - Catch error                           │
│ - Display user message                  │
│ - Log to console                        │
└─────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────┐
│ User Notification                       │
│ - Alert dialog                          │
│ - Error message                         │
│ - Retry option                          │
└─────────────────────────────────────────┘
```

---

## Performance Optimization

```
┌─────────────────────────────────────────────────────────────┐
│                  OPTIMIZATION STRATEGIES                    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Frontend:                                                  │
│  ├─ Lazy load notification popover                          │
│  ├─ Virtualize long notification lists                      │
│  ├─ Debounce socket.io events                               │
│  └─ Cache notification data                                 │
│                                                             │
│  Backend:                                                   │
│  ├─ Index MongoDB queries                                   │
│  ├─ Batch notification creation                             │
│  ├─ Limit notification history (200 per user)               │
│  └─ Archive old notifications                               │
│                                                             │
│  Network:                                                   │
│  ├─ Compress socket.io payloads                             │
│  ├─ Use binary protocol for large data                      │
│  └─ Implement request throttling                            │
│                                                             │
└──────────────────────────────────────────────���──────────────┘
```

---

**Architecture Version:** 1.0
**Last Updated:** 2024
**Status:** Production Ready

