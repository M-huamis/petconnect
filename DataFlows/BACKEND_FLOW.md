# Backend Flow Documentation - PetConnect

## Overview
PetConnect backend is built using **Node.js** with **Express.js** framework. It uses **MongoDB** with **Mongoose** for database operations, **Socket.io** for real-time communication, and **JWT** for authentication.

---

## Entry Point & Server Initialization

### **server.js** (Main Server File)
- **Location**: `backend/server.js`
- **Purpose**: Application entry point and server configuration
- **Flow**:
  ```
  server.js → Database Connection → Express App → Routes → Controllers → Models
  ```

#### Initialization Steps:

1. **Environment Setup**:
   ```javascript
   require('dotenv').config()  // Load environment variables
   ```

2. **Express App Creation**:
   ```javascript
   const app = express()
   const server = http.createServer(app)
   ```

3. **Socket.io Setup**:
   ```javascript
   const io = socketIo(server, {
     cors: {
       origin: ["http://localhost:3000", "http://localhost:5173"],
       methods: ["GET", "POST"],
       credentials: true
     }
   })
   ```

4. **Middleware Configuration**:
   - CORS: Cross-origin resource sharing
   - JSON Parser: Parse JSON request bodies
   - Static Files: Serve uploads folder

5. **Route Registration**:
   ```javascript
   app.use('/api', routes)  // All routes prefixed with /api
   ```

6. **Database Connection**:
   ```javascript
   connectDB().then(() => {
     server.listen(PORT, () => console.log(`Server running on port ${PORT}`))
   })
   ```

---

## Database Connection

### **config/db.js**
- **Location**: `backend/config/db.js`
- **Purpose**: MongoDB connection configuration
- **Connection String**: `process.env.MONGO_URI` or default `mongodb://127.0.0.1:27017/petconnect`
- **Features**:
  - Automatic reconnection handling
  - Error logging
  - Process exit on connection failure

---

## Routing System

### **routes/index.js** (Main Router)
- **Location**: `backend/routes/index.js`
- **Purpose**: Central route registration point
- **Structure**:
  ```javascript
  /api/auth          → Authentication routes
  /api/pets          → Pet management routes
  /api/products      → Product management routes
  /api/vets          → Vet management routes
  /api/appointments  → Appointment routes
  /api/orders        → Order routes
  /api/services      → Service routes
  /api/pet-inquiries → Inquiry routes
  /api/notifications → Notification routes
  /api/analytics     → Analytics routes
  /api/admin         → Admin routes
  /api/chatbot       → Chatbot routes
  /api/lostfound     → Lost & Found routes
  /api/upload        → File upload routes
  ```

### Individual Route Files:

#### **routes/auth.js**
- **Endpoints**:
  - `POST /api/auth/register` - User registration
  - `POST /api/auth/login` - User login
  - `GET /api/auth/me` - Get current user

#### **routes/pet.js**
- **Endpoints**:
  - `GET /api/pets` - List all pets
  - `GET /api/pets/:id` - Get pet details
  - `POST /api/pets` - Create pet (seller only)
  - `PUT /api/pets/:id` - Update pet (seller only)
  - `DELETE /api/pets/:id` - Delete pet (seller only)
  - `GET /api/pets/seller/my-pets` - Get seller's pets

#### **routes/product.js**
- **Endpoints**:
  - `GET /api/products` - List all products
  - `GET /api/products/:id` - Get product details
  - `POST /api/products` - Create product (seller only)
  - `PUT /api/products/:id` - Update product (seller only)
  - `DELETE /api/products/:id` - Delete product (seller only)

#### **routes/order.js**
- **Endpoints**:
  - `POST /api/orders` - Create order (buyer only)
  - `GET /api/orders` - Get user's orders
  - `GET /api/orders/:id` - Get order details
  - `PUT /api/orders/:id/status` - Update order status

#### **routes/appointment.js**
- **Endpoints**:
  - `POST /api/appointments` - Create appointment
  - `GET /api/appointments` - Get user's appointments
  - `PUT /api/appointments/:id` - Update appointment
  - `DELETE /api/appointments/:id` - Cancel appointment

#### **routes/inquiry.js**
- **Endpoints**:
  - `POST /api/pet-inquiries` - Create inquiry
  - `GET /api/pet-inquiries` - Get inquiries
  - `PUT /api/pet-inquiries/:id/status` - Update inquiry status

#### **routes/vet.js**
- **Endpoints**:
  - `GET /api/vets` - List all vets
  - `GET /api/vets/:id` - Get vet details
  - `POST /api/vets/register` - Vet registration

#### **routes/service.js**
- **Endpoints**:
  - `GET /api/services` - List all services
  - `POST /api/services` - Create service
  - `GET /api/services/:id` - Get service details

#### **routes/analytics.js**
- **Endpoints**:
  - `GET /api/analytics/dashboard` - Dashboard analytics
  - `GET /api/analytics/sales` - Sales analytics
  - `GET /api/analytics/users` - User analytics

#### **routes/admin.js**
- **Endpoints**:
  - `GET /api/admin/users` - Get all users
  - `PUT /api/admin/users/:id` - Update user
  - `DELETE /api/admin/users/:id` - Delete user
  - `GET /api/admin/stats` - Admin statistics

---

## Middleware

### **middleware/auth.js**
- **Location**: `backend/middleware/auth.js`
- **Purpose**: Authentication and authorization middleware

#### **auth()** - Authentication Middleware:
- Validates JWT token from `Authorization` header
- Extracts user info from token
- Attaches `req.user` to request object
- Returns 401 if token is invalid or missing

#### **role(roles)** - Authorization Middleware:
- Checks if user role matches required roles
- Returns 403 if access denied
- Usage: `router.get('/protected', auth, role(['admin']), controller)`

---

## Controllers

### Location: `backend/controllers/`

Controllers handle business logic and interact with models.

#### **authController.js**
- `register()` - User registration
- `login()` - User authentication
- `getMe()` - Get current user

#### **petController.js**
- `getPets()` - List pets with filters
- `getPetById()` - Get single pet
- `createPet()` - Create new pet listing
- `updatePet()` - Update pet details
- `deletePet()` - Delete pet listing
- `getMyPets()` - Get seller's pets

#### **productController.js**
- `getProducts()` - List products with filters
- `getProductById()` - Get single product
- `createProduct()` - Create new product
- `updateProduct()` - Update product
- `deleteProduct()` - Delete product

#### **orderController.js**
- `createOrder()` - Create new order
- `getOrders()` - Get user's orders
- `getOrderById()` - Get order details
- `updateOrderStatus()` - Update order status

#### **appointmentController.js**
- `createAppointment()` - Create appointment
- `getAppointments()` - Get user appointments
- `updateAppointment()` - Update appointment
- `cancelAppointment()` - Cancel appointment

#### **inquiryController.js**
- `createInquiry()` - Create pet/product inquiry
- `getInquiries()` - Get inquiries (buyer/seller)
- `updateInquiryStatus()` - Update inquiry status

#### **vetController.js**
- `getVets()` - List all vets
- `getVetById()` - Get vet details
- `registerVet()` - Vet registration

#### **analyticsController.js**
- `getDashboardAnalytics()` - Dashboard stats
- `getSalesAnalytics()` - Sales data
- `getUserAnalytics()` - User statistics

#### **adminController.js**
- `getAllUsers()` - Get all users
- `updateUser()` - Update user
- `deleteUser()` - Delete user
- `getAdminStats()` - Admin statistics

---

## Models (Database Schema)

### Location: `backend/models/`

Models define database schemas using Mongoose.

#### **User.js**
- **Fields**: name, email, password, role, profile, vetProfileId, isActive, isShadowBanned
- **Relationships**: 
  - `vetProfileId` → Vet
  - One user can have multiple roles (buyer, seller, vet, admin)

#### **Pet.js**
- **Fields**: name, species, breed, age, gender, color, images, description, type, price, status
- **Relationships**: 
  - `listedBy` → User (seller)

#### **Product.js**
- **Fields**: name, category, price, stock, images, description, seller
- **Relationships**: 
  - `seller` → User

#### **Order.js**
- **Fields**: buyer, items[], total, status
- **Relationships**: 
  - `buyer` → User
  - `items[].product` → Product
  - `items[].seller` → User

#### **Appointment.js**
- **Fields**: vet, user, petName, date, status, fee
- **Relationships**: 
  - `vet` → Vet
  - `user` → User

#### **PetInquiry.js**
- **Fields**: buyer, pet, seller, orderType, status, deliveryAddress
- **Relationships**: 
  - `buyer` → User
  - `seller` → User
  - `pet` → Pet (reference)

#### **Vet.js**
- **Fields**: user, specialty, location, timings, consultationFee, stats
- **Relationships**: 
  - `user` → User

#### **Service.js**
- **Fields**: name, description, provider, price, location
- **Relationships**: 
  - `provider` → User

#### **Booking.js**
- **Fields**: user, provider, service, date, status
- **Relationships**: 
  - `user` → User
  - `provider` → User
  - `service` → Service

#### **Notification.js**
- **Fields**: recipient, sender, title, message, type, read
- **Relationships**: 
  - `recipient` → User
  - `sender` → User

#### **Other Models**:
- `AdoptionPet.js` - Adoption-specific pet data
- `LostFound.js` - Lost & found pets
- `PetHealthRecord.js` - Pet health records
- `Prescription.js` - Vet prescriptions
- `VetReview.js` - Vet reviews
- `DashboardRecord.js` - Analytics records
- `ChatbotQuery.js` - Chatbot queries
- `UserQuery.js` - User support queries
- `ShadowBan.js` - Shadow ban records

---

## Socket.io Real-time Features

### Socket Events (server.js):

#### **Connection Events**:
- `connection` - User connects
- `disconnect` - User disconnects
- `user-join` - User joins with ID
- `join-room` - Join specific room
- `leave-room` - Leave room

#### **Chat Events**:
- `send-message` - Send chat message
- `receive-message` - Receive message
- `typing` - Typing indicator

#### **Appointment Events**:
- `appointment-update` - Appointment status change
- `appointment-status-changed` - Status update notification

#### **Notification Events**:
- `send-notification` - Send notification
- `new-notification` - Receive notification

#### **Location Events**:
- `share-location` - Share location
- `location-update` - Location update

---

## File Upload System

### **routes/upload.js**
- **Purpose**: Handle file uploads (images)
- **Technology**: Multer middleware
- **Storage**: `backend/uploads/` directory
- **Endpoints**:
  - `POST /api/upload` - Upload single file
  - `POST /api/upload/multiple` - Upload multiple files
- **File Types**: Images (jpg, jpeg, png, gif)
- **Max Size**: Configurable limit

---

## Request Flow Example

### Product Purchase Flow:

```
1. Frontend: POST /api/orders
   ↓
2. Route: routes/order.js
   ↓
3. Middleware: auth.js (verify token)
   ↓
4. Controller: orderController.createOrder()
   ↓
5. Model: Order.create()
   ↓
6. Database: MongoDB save
   ↓
7. Socket: Emit notification
   ↓
8. Response: Return order data
```

### Real-time Notification Flow:

```
1. Controller: Creates notification
   ↓
2. Model: Notification.save()
   ↓
3. Socket: io.to(`user-${userId}`).emit('new-notification')
   ↓
4. Frontend: SocketContext receives event
   ↓
5. Component: Updates notification state
```

---

## Error Handling

### Standard Error Response:
```javascript
{
  message: "Error description",
  error: "Detailed error info" // Development only
}
```

### Status Codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Server Error

---

## Security Features

1. **JWT Authentication**: Token-based authentication
2. **Password Hashing**: bcrypt for password encryption
3. **Role-Based Access**: Middleware for role checking
4. **CORS**: Configured for specific origins
5. **Input Validation**: Mongoose schema validation
6. **Shadow Banning**: User moderation feature

---

## Environment Variables

Required `.env` variables:
```
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/petconnect
JWT_SECRET=your-secret-key
NODE_ENV=development
```

---

## Development & Production

### Development:
```bash
cd backend
npm run dev  # Uses nodemon for auto-restart
```

### Production:
```bash
npm start  # Runs server.js
```

### Key Dependencies:
- **express**: Web framework
- **mongoose**: MongoDB ODM
- **socket.io**: WebSocket server
- **jsonwebtoken**: JWT handling
- **bcryptjs**: Password hashing
- **multer**: File uploads
- **dotenv**: Environment variables
- **cors**: Cross-origin resource sharing

---

## File Structure Summary

```
backend/
├── config/
│   └── db.js              # Database connection
├── controllers/           # Business logic
├── middleware/
│   └── auth.js            # Authentication middleware
├── models/                # Database schemas
├── routes/                # API route definitions
├── scripts/               # Utility scripts
├── uploads/               # Uploaded files
├── server.js              # Entry point
└── package.json           # Dependencies
```

---

## API Response Patterns

### Success Response:
```javascript
{
  success: true,
  data: { ... }
}
```

### Error Response:
```javascript
{
  success: false,
  message: "Error message"
}
```

### Pagination Response:
```javascript
{
  data: [...],
  pagination: {
    page: 1,
    limit: 10,
    total: 100,
    pages: 10
  }
}
```

