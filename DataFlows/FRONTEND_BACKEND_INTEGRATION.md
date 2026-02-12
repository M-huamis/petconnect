# Frontend-Backend Integration Flow - PetConnect

## Overview
This document explains how the frontend (React) and backend (Node.js/Express) communicate, including API calls, real-time updates, authentication flow, and data synchronization.

---

## Communication Architecture

### 1. **HTTP/REST API Communication**
- **Protocol**: HTTP/HTTPS
- **Format**: JSON
- **Base URL**: Configured in `frontend/src/utils/axiosSetup.js`
- **Default**: `http://localhost:5001/api` (development)

### 2. **WebSocket Communication**
- **Protocol**: WebSocket (via Socket.io)
- **Purpose**: Real-time updates, notifications, chat
- **Connection**: Established in `frontend/src/contexts/SocketContext.js`
- **Server**: `backend/server.js` (Socket.io server)

---

## Authentication Flow

### Login Process:

```
┌─────────────┐                    ┌─────────────┐                    ┌─────────────┐
│   Frontend  │                    │   Backend   │                    │  Database   │
│  (Login.js) │                    │ (auth.js)   │                    │  (MongoDB)  │
└──────┬──────┘                    └──────┬──────┘                    └──────┬──────┘
       │                                   │                                   │
       │ 1. POST /api/auth/login          │                                   │
       │    { email, password }           │                                   │
       ├─────────────────────────────────>│                                   │
       │                                   │                                   │
       │                                   │ 2. Find user by email            │
       │                                   ├──────────────────────────────────>│
       │                                   │                                   │
       │                                   │ 3. Verify password (bcrypt)      │
       │                                   │<──────────────────────────────────┤
       │                                   │                                   │
       │                                   │ 4. Generate JWT token            │
       │                                   │                                   │
       │ 5. Response: { token, user }      │                                   │
       │<─────────────────────────────────┤                                   │
       │                                   │                                   │
       │ 6. Store token in localStorage   │                                   │
       │    Store user data                │                                   │
       │                                   │                                   │
       │ 7. Redirect to dashboard          │                                   │
       │                                   │                                   │
```

### Token Usage:

**Frontend** (`axiosSetup.js`):
```javascript
// Request interceptor adds token to headers
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

**Backend** (`middleware/auth.js`):
```javascript
// Extracts and validates token
const token = req.header('Authorization')?.replace('Bearer ', '');
const decoded = jwt.verify(token, process.env.JWT_SECRET);
req.user = decoded; // Attach user to request
```

---

## API Request Flow

### Standard API Request:

```
┌─────────────┐                    ┌─────────────┐                    ┌─────────────┐
│   Frontend  │                    │   Backend   │                    │  Database   │
│  Component  │                    │  Controller │                    │  (MongoDB)  │
└──────┬──────┘                    └──────┬──────┘                    └──────┬──────┘
       │                                   │                                   │
       │ 1. User Action                    │                                   │
       │    (e.g., click "Add to Cart")    │                                   │
       │                                   │                                   │
       │ 2. Component calls API            │                                   │
       │    axios.post('/api/orders', data)│                                   │
       │                                   │                                   │
       │ 3. Axios interceptor adds token   │                                   │
       │    Authorization: Bearer <token>  │                                   │
       │                                   │                                   │
       │ 4. HTTP Request                   │                                   │
       ├─────────────────────────────────>│                                   │
       │                                   │                                   │
       │                                   │ 5. Route handler                  │
       │                                   │    routes/order.js                │
       │                                   │                                   │
       │                                   │ 6. Auth middleware                │
       │                                   │    middleware/auth.js             │
       │                                   │    - Verify token                 │
       │                                   │    - Attach user to req           │
       │                                   │                                   │
       │                                   │ 7. Role middleware (if needed)   │
       │                                   │    middleware/auth.js (role)      │
       │                                   │                                   │
       │                                   │ 8. Controller function            │
       │                                   │    orderController.createOrder()  │
       │                                   │                                   │
       │                                   │ 9. Database operation             │
       │                                   │    Order.create(data)            │
       │                                   ├──────────────────────────────────>│
       │                                   │                                   │
       │                                   │ 10. Database response             │
       │                                   │<──────────────────────────────────┤
       │                                   │                                   │
       │                                   │ 11. Business logic                │
       │                                   │    - Create notification          │
       │                                   │    - Emit socket event            │
       │                                   │                                   │
       │ 12. HTTP Response                 │                                   │
       │     { success: true, data: {...} }│                                   │
       │<─────────────────────────────────┤                                   │
       │                                   │                                   │
       │ 13. Update component state       │                                   │
       │     Show success message          │                                   │
       │                                   │                                   │
```

---

## Real-time Communication Flow

### Socket.io Connection:

```
┌─────────────┐                    ┌─────────────┐
│   Frontend  │                    │   Backend   │
│SocketContext│                    │ server.js   │
└──────┬──────┘                    └──────┬──────┘
       │                                   │
       │ 1. Initialize Socket.io client   │
       │    io('http://localhost:5001')    │
       │                                   │
       │ 2. Connection request             │
       ├─────────────────────────────────>│
       │                                   │
       │                                   │ 3. Accept connection
       │                                   │    socket.on('connection')
       │                                   │
       │ 4. Connection established        │
       │<─────────────────────────────────┤
       │                                   │
       │ 5. Emit 'user-join' with userId   │
       │    socket.emit('user-join', userId)│
       ├─────────────────────────────────>│
       │                                   │
       │                                   │ 6. Store user in activeUsers Map
       │                                   │
```

### Real-time Notification Flow:

```
┌─────────────┐                    ┌─────────────┐                    ┌─────────────┐
│   Frontend  │                    │   Backend   │                    │  Database   │
│SocketContext│                    │ Controller  │                    │  (MongoDB)  │
└──────┬──────┘                    └──────┬──────┘                    └──────┬──────┘
       │                                   │                                   │
       │                                   │ 1. Order created                  │
       │                                   │    orderController.createOrder()  │
       │                                   │                                   │
       │                                   │ 2. Create notification             │
       │                                   │    Notification.create({...})     │
       │                                   │                                   │
       │                                   │ 3. Save to database               │
       │                                   ├──────────────────────────────────>│
       │                                   │                                   │
       │                                   │ 4. Notification saved             │
       │                                   │<──────────────────────────────────┤
       │                                   │                                   │
       │                                   │ 5. Emit socket event              │
       │                                   │    io.to(`user-${userId}`)        │
       │                                   │      .emit('new-notification')    │
       │                                   │                                   │
       │ 6. Receive notification           │                                   │
       │    socket.on('new-notification')  │                                   │
       │<─────────────────────────────────┤                                   │
       │                                   │                                   │
       │ 7. Update notifications state    │                                   │
       │    setNotifications([...])       │                                   │
       │                                   │                                   │
       │ 8. Show notification badge        │                                   │
       │    Update UI                      │                                   │
       │                                   │                                   │
```

---

## Data Flow Examples

### Example 1: Product Purchase

**Frontend Flow**:
1. User browses products → `Store.js` → `GET /api/products`
2. User clicks product → `ProductDetail.js` → `GET /api/products/:id`
3. User adds to cart → `CartContext.addToCart()` → LocalStorage
4. User clicks checkout → `Cart.js` → Navigate to `/delivery-details`
5. User fills form → `DeliveryDetailsForm.js` → `POST /api/orders`
6. Order success → `ThankYou.js` → Remove from cart

**Backend Flow**:
1. `routes/product.js` → `productController.getProducts()`
2. `routes/product.js` → `productController.getProductById()`
3. `routes/order.js` → `orderController.createOrder()`
4. `Order.create()` → Save to MongoDB
5. `Notification.create()` → Create notification
6. `io.emit()` → Send real-time notification

**Database Operations**:
- `Product.find()` → Get products
- `Order.create()` → Create order
- `Notification.create()` → Create notification

---

### Example 2: Pet Adoption

**Frontend Flow**:
1. User browses pets → `PetList.js` → `GET /api/pets`
2. User clicks pet → `PetDetail.js` → `GET /api/pets/:id`
3. User adds to cart → `CartContext.addToCart()`
4. User clicks checkout → Navigate to `/delivery-details`
5. User fills form → `POST /api/pet-inquiries`
6. Inquiry created → Remove from cart → `ThankYou.js`

**Backend Flow**:
1. `routes/pet.js` → `petController.getPets()`
2. `routes/pet.js` → `petController.getPetById()`
3. `routes/inquiry.js` → `inquiryController.createInquiry()`
4. `PetInquiry.create()` → Save to MongoDB
5. `Notification.create()` → Notify seller
6. `io.emit()` → Real-time update

**Database Operations**:
- `Pet.find()` → Get pets
- `PetInquiry.create()` → Create inquiry
- `Notification.create()` → Create notification

---

### Example 3: Appointment Booking

**Frontend Flow**:
1. User browses vets → `VetDirectory.js` → `GET /api/vets`
2. User clicks vet → `VetProfile.js` → `GET /api/vets/:id`
3. User books appointment → `POST /api/appointments`
4. Appointment created → `MyAppointments.js` → Real-time update

**Backend Flow**:
1. `routes/vet.js` → `vetController.getVets()`
2. `routes/vet.js` → `vetController.getVetById()`
3. `routes/appointment.js` → `appointmentController.createAppointment()`
4. `Appointment.create()` → Save to MongoDB
5. `Notification.create()` → Notify vet and user
6. `io.emit('appointment-update')` → Real-time update

**Database Operations**:
- `Vet.find()` → Get vets
- `Appointment.create()` → Create appointment
- `Notification.create()` → Create notifications

---

## Error Handling Flow

### Frontend Error Handling:

```javascript
// axiosSetup.js - Response interceptor
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - redirect to login
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

### Backend Error Handling:

```javascript
// Controller error handling
try {
  const order = await Order.create(data);
  res.json({ success: true, data: order });
} catch (error) {
  res.status(400).json({ 
    success: false, 
    message: error.message 
  });
}
```

---

## State Synchronization

### Cart State:
- **Storage**: LocalStorage + React Context
- **Sync**: Real-time via Socket.io (optional)
- **Persistence**: Automatic save to LocalStorage

### Notification State:
- **Storage**: React Context + Backend Database
- **Sync**: Real-time via Socket.io
- **Persistence**: Fetched from API on mount

### User State:
- **Storage**: JWT Token (decoded) + API calls
- **Sync**: On login/logout
- **Persistence**: Token in LocalStorage

---

## API Endpoint Mapping

### Frontend → Backend Mapping:

| Frontend Component | API Endpoint | Method | Controller |
|-------------------|--------------|--------|------------|
| `Login.js` | `/api/auth/login` | POST | `authController.login()` |
| `Register.js` | `/api/auth/register` | POST | `authController.register()` |
| `Store.js` | `/api/products` | GET | `productController.getProducts()` |
| `ProductDetail.js` | `/api/products/:id` | GET | `productController.getProductById()` |
| `PetList.js` | `/api/pets` | GET | `petController.getPets()` |
| `PetDetail.js` | `/api/pets/:id` | GET | `petController.getPetById()` |
| `Cart.js` | `/api/orders` | POST | `orderController.createOrder()` |
| `DeliveryDetailsForm.js` | `/api/pet-inquiries` | POST | `inquiryController.createInquiry()` |
| `VetDirectory.js` | `/api/vets` | GET | `vetController.getVets()` |
| `MyAppointments.js` | `/api/appointments` | GET | `appointmentController.getAppointments()` |
| `BuyerDashboard.js` | `/api/analytics/dashboard` | GET | `analyticsController.getDashboardAnalytics()` |

---

## Socket.io Events Mapping

### Frontend → Backend Events:

| Frontend Event | Backend Handler | Purpose |
|---------------|----------------|---------|
| `socket.emit('user-join', userId)` | `socket.on('user-join')` | User connects |
| `socket.emit('join-room', room)` | `socket.on('join-room')` | Join specific room |
| `socket.emit('send-message', data)` | `socket.on('send-message')` | Send chat message |
| `socket.emit('typing', data)` | `socket.on('typing')` | Typing indicator |

### Backend → Frontend Events:

| Backend Event | Frontend Listener | Purpose |
|--------------|------------------|---------|
| `io.emit('new-notification')` | `socket.on('new-notification')` | New notification |
| `io.emit('appointment-status-changed')` | `socket.on('appointment-status-changed')` | Appointment update |
| `io.emit('receive-message')` | `socket.on('receive-message')` | Chat message |
| `io.emit('location-update')` | `socket.on('location-update')` | Location update |

---

## CORS Configuration

### Backend CORS Setup:
```javascript
// server.js
app.use(cors({
  origin: ["http://localhost:3000", "http://localhost:5173"],
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
}));
```

### Socket.io CORS:
```javascript
const io = socketIo(server, {
  cors: {
    origin: ["http://localhost:3000", "http://localhost:5173"],
    methods: ["GET", "POST"],
    credentials: true
  }
});
```

---

## Security Considerations

### 1. **Authentication**:
- JWT tokens in Authorization header
- Token validation on every protected route
- Automatic token refresh (if implemented)

### 2. **Authorization**:
- Role-based access control (RBAC)
- Middleware checks user role
- Frontend route protection

### 3. **Data Validation**:
- Frontend form validation
- Backend schema validation (Mongoose)
- Input sanitization

### 4. **CORS**:
- Restricted origins
- Credentials support
- Method restrictions

---

## Performance Optimizations

### 1. **API Calls**:
- Request debouncing
- Response caching (where applicable)
- Pagination for large datasets

### 2. **Socket.io**:
- Room-based messaging (not broadcast)
- Connection pooling
- Event throttling

### 3. **Database**:
- Indexed queries
- Population optimization
- Lean queries for read-only operations

---

## Testing Integration Points

### Key Integration Points to Test:

1. **Authentication Flow**:
   - Login → Token storage → API calls with token
   - Logout → Token removal → Redirect

2. **API Calls**:
   - Request format → Backend validation → Response format
   - Error handling → User feedback

3. **Real-time Updates**:
   - Socket connection → Event emission → State update
   - Disconnection handling → Reconnection

4. **State Management**:
   - LocalStorage sync → Context updates → UI updates

---

## Troubleshooting Common Issues

### Issue 1: CORS Error
**Solution**: Check backend CORS configuration matches frontend origin

### Issue 2: 401 Unauthorized
**Solution**: Verify token is being sent in Authorization header

### Issue 3: Socket Connection Failed
**Solution**: Check Socket.io server is running and CORS is configured

### Issue 4: State Not Updating
**Solution**: Verify Socket events are being emitted and received correctly

---

## Summary

The frontend and backend communicate through:
1. **HTTP/REST API** for standard CRUD operations
2. **WebSocket (Socket.io)** for real-time updates
3. **JWT tokens** for authentication
4. **JSON** for data format
5. **CORS** for cross-origin support

The integration ensures:
- Secure authentication and authorization
- Real-time updates for better UX
- Efficient data synchronization
- Error handling and user feedback

