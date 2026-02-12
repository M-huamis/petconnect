# Database Flow Documentation - PetConnect

## Overview
PetConnect uses **MongoDB** as the NoSQL database with **Mongoose** as the ODM (Object Document Mapper). The database stores all application data including users, pets, products, orders, appointments, and more.

---

## Database Connection

### Connection Configuration
- **File**: `backend/config/db.js`
- **Connection String**: `process.env.MONGO_URI` or default `mongodb://127.0.0.1:27017/petconnect`
- **Database Name**: `petconnect`
- **Connection Method**: Mongoose connection with error handling

### Connection Flow:
```
Application Start → connectDB() → mongoose.connect() → MongoDB Server
```

---

## Database Schema & Models

### Core Models

#### 1. **User Model** (`User.js`)
**Purpose**: Stores all user accounts (buyers, sellers, vets, admins)

**Schema Fields**:
```javascript
{
  name: String (required),
  email: String (required, unique per role),
  password: String (required, hashed),
  role: Enum ['buyer', 'seller', 'vet', 'admin'] (required),
  profile: Mixed (role-specific data),
  vetProfileId: ObjectId (ref: 'Vet'),
  isActive: Boolean (default: true),
  isShadowBanned: Boolean (default: false),
  timestamps: { createdAt, updatedAt }
}
```

**Indexes**:
- Compound unique index on `(email, role)` - allows same email with different roles

**Relationships**:
- `vetProfileId` → Vet (one-to-one, optional)
- Referenced by: Pet, Product, Order, Appointment, PetInquiry, Service, Booking, Notification

**Key Features**:
- One email can have multiple roles (same person as buyer and seller)
- Profile field stores role-specific data
- Shadow banning for moderation

---

#### 2. **Pet Model** (`Pet.js`)
**Purpose**: Stores pet listings for sale/adoption

**Schema Fields**:
```javascript
{
  name: String (required),
  species: String,
  breed: String,
  age: String,
  gender: Enum ['male', 'female'] (lowercase),
  color: String,
  microchip: String,
  vaccinationStatus: String,
  vaccinationDate: String,
  medicalHistory: String,
  temperament: String,
  trainedFor: String,
  specialNeeds: String,
  images: [String],
  description: String,
  ownerName: String,
  contact: String,
  location: String,
  sellerEmail: String,
  type: Enum ['sale', 'adoption'] (required, lowercase),
  price: Number,
  listedBy: ObjectId (ref: 'User', required),
  status: Enum ['available', 'sold', 'adopted'] (default: 'available'),
  isAppointmentPet: Boolean (default: false),
  timestamps: { createdAt, updatedAt }
}
```

**Pre-save Middleware**:
- Normalizes `gender` and `type` to lowercase

**Relationships**:
- `listedBy` → User (many-to-one, seller)
- Referenced by: PetInquiry

**Key Features**:
- Supports both sale and adoption
- Tracks vaccination and medical history
- `isAppointmentPet` flag to exclude from listings

---

#### 3. **Product Model** (`Product.js`)
**Purpose**: Stores product listings

**Schema Fields**:
```javascript
{
  name: String (required),
  category: String (required),
  subcategory: String,
  brand: String,
  description: String,
  images: [String],
  petType: Enum ['Dogs', 'Cats', 'Birds', 'Fish', 'Small Pets', 'Reptiles', 'Other'],
  species: String,
  targetAge: String,
  material: String,
  tags: [String],
  price: Number (required),
  salePrice: Number,
  currency: String (default: 'USD'),
  stock: Number (default: 0),
  expiry: String,
  sku: String,
  barcode: String,
  weightKg: Number,
  dimensionsCm: { length, width, height },
  badge: String,
  featured: Boolean (default: false),
  status: Enum ['active', 'draft', 'archived'] (default: 'active'),
  seo: { title, description, keywords },
  seller: ObjectId (ref: 'User', required),
  timestamps: { createdAt, updatedAt }
}
```

**Relationships**:
- `seller` → User (many-to-one, seller)
- Referenced by: Order.items[].product

**Key Features**:
- Comprehensive product metadata
- SEO fields for optimization
- Inventory management (stock)
- Multi-pet type support

---

#### 4. **Order Model** (`Order.js`)
**Purpose**: Stores product purchase orders

**Schema Fields**:
```javascript
{
  buyer: ObjectId (ref: 'User', required),
  items: [{
    product: ObjectId (ref: 'Product', required),
    quantity: Number (default: 1),
    price: Number (required),
    seller: ObjectId (ref: 'User', required)
  }],
  total: Number (required),
  status: Enum ['pending', 'paid', 'shipped', 'delivered', 'cancelled'] (default: 'pending'),
  timestamps: { createdAt, updatedAt }
}
```

**Relationships**:
- `buyer` → User (many-to-one, buyer)
- `items[].product` → Product (many-to-one)
- `items[].seller` → User (many-to-one, seller)

**Key Features**:
- Supports multiple products per order
- Tracks order status lifecycle
- Stores price at time of purchase

---

#### 5. **PetInquiry Model** (`PetInquiry.js`)
**Purpose**: Stores inquiries for pets/products/services

**Schema Fields**:
```javascript
{
  buyer: ObjectId (ref: 'User', required),
  pet: ObjectId (required),
  seller: ObjectId (ref: 'User', required),
  orderType: Enum ['pet', 'product', 'service', 'adoption', 'lostfound'] (default: 'pet'),
  contactNumber: String (required),
  preferredTime: String,
  message: String,
  deliveryAddress: String,
  city: String,
  postalCode: String,
  country: String (default: 'Pakistan'),
  deliveryInstructions: String,
  deliveryType: Enum ['delivery', 'takeaway'] (default: 'delivery'),
  status: Enum ['pending', 'contacted', 'completed', 'cancelled'] (default: 'pending'),
  cancelledBy: Enum ['seller', 'buyer'],
  quantity: Number (default: 1),
  timestamps: { createdAt, updatedAt }
}
```

**Relationships**:
- `buyer` → User (many-to-one, buyer)
- `seller` → User (many-to-one, seller/vet)
- `pet` → Pet (reference, not populated)

**Key Features**:
- Handles multiple order types
- Tracks cancellation source
- Delivery information storage

---

#### 6. **Appointment Model** (`Appointment.js`)
**Purpose**: Stores vet appointments

**Schema Fields**:
```javascript
{
  vet: ObjectId (ref: 'Vet', required),
  user: ObjectId (ref: 'User', required),
  petName: String,
  petType: String,
  petCategory: String,
  date: Date,
  status: String (default: 'pending'),
  contact: String,
  notes: String,
  fee: Number (default: 0),
  cancelledBy: Enum ['vet', 'buyer'],
  timestamps: { createdAt, updatedAt }
}
```

**Relationships**:
- `vet` → Vet (many-to-one)
- `user` → User (many-to-one, buyer)

**Key Features**:
- Tracks cancellation source
- Stores appointment fee
- Flexible pet information

---

#### 7. **Vet Model** (`Vet.js`)
**Purpose**: Stores veterinarian profiles

**Schema Fields**:
```javascript
{
  user: ObjectId (ref: 'User', required),
  specialty: String,
  location: String,
  timings: String,
  profile: Mixed,
  fullName: String,
  gender: String,
  contactNumber: String,
  email: String,
  nationalId: String,
  licenseNumber: String,
  specialization: [String],
  experienceYears: Number (default: 0),
  consultationFee: Number (default: 0),
  clinicName: String,
  clinicAddress: String,
  clinicContact: String,
  clinicMapLink: String,
  workingDays: [String],
  workingHours: String,
  profilePhoto: String,
  maxBookingsPerDay: Number (default: 0),
  emergencyBooking: Boolean (default: false),
  consultationTypes: [String],
  services: [String],
  availableSlots: [Date],
  bookedSlots: [Date],
  verificationDocuments: {
    degreeCertificate: String,
    registrationCertificate: String,
    nationalIdDoc: String
  },
  stats: {
    totalConsultations: Number (default: 0),
    monthlyEarnings: Number (default: 0),
    lifetimeEarnings: Number (default: 0),
    averageRating: Number (default: 0),
    reviewCount: Number (default: 0)
  },
  timestamps: { createdAt, updatedAt }
}
```

**Relationships**:
- `user` → User (one-to-one, required)
- Referenced by: Appointment, User.vetProfileId

**Key Features**:
- Comprehensive vet profile
- Slot management (available/booked)
- Statistics tracking
- Verification documents

---

#### 8. **Service Model** (`Service.js`)
**Purpose**: Stores service listings

**Schema Fields**:
```javascript
{
  name: String (required),
  description: String,
  provider: ObjectId (ref: 'User', required),
  price: Number (required),
  location: String,
  availableSlots: [Date],
  bookedSlots: [Date],
  images: [String],
  timestamps: { createdAt, updatedAt }
}
```

**Relationships**:
- `provider` → User (many-to-one, seller/vet)
- Referenced by: Booking

**Key Features**:
- Slot-based availability
- Image support

---

#### 9. **Booking Model** (`Booking.js`)
**Purpose**: Stores service bookings

**Schema Fields**:
```javascript
{
  user: ObjectId (ref: 'User', required),
  provider: ObjectId (ref: 'User', required),
  service: ObjectId (ref: 'Service', required),
  serviceType: String (required),
  date: Date (required),
  status: Enum ['pending', 'confirmed', 'completed', 'cancelled'] (default: 'pending'),
  notes: String,
  timestamps: { createdAt, updatedAt }
}
```

**Relationships**:
- `user` → User (many-to-one, buyer)
- `provider` → User (many-to-one, seller/vet)
- `service` → Service (many-to-one)

---

#### 10. **Notification Model** (`Notification.js`)
**Purpose**: Stores user notifications

**Schema Fields**:
```javascript
{
  recipient: ObjectId (ref: 'User', required),
  sender: ObjectId (ref: 'User'),
  title: String (required),
  message: String,
  type: String,
  data: Mixed,
  read: Boolean (default: false),
  timestamps: { createdAt, updatedAt }
}
```

**Relationships**:
- `recipient` → User (many-to-one)
- `sender` → User (many-to-one, optional)

**Key Features**:
- Read/unread tracking
- Flexible data field for additional info

---

### Supporting Models

#### **AdoptionPet.js**
- Extended pet data for adoption listings
- Additional adoption-specific fields

#### **LostFound.js**
- Lost and found pet listings
- Location and contact information

#### **PetHealthRecord.js**
- Pet health records from vet visits
- Medical history tracking

#### **Prescription.js**
- Vet prescriptions
- Medication and treatment records

#### **VetReview.js**
- Vet reviews and ratings
- Rating calculation for vet stats

#### **DashboardRecord.js**
- Analytics and dashboard data
- Aggregated records for reporting

#### **ChatbotQuery.js**
- Chatbot conversation history
- Query tracking

#### **UserQuery.js**
- User support queries
- Admin response tracking

#### **ShadowBan.js**
- Shadow ban records
- Moderation tracking

#### **VetChatSession.js**
- Vet chat sessions
- Conversation management

---

## Database Relationships Diagram

### One-to-Many Relationships:
```
User (1) ──→ (Many) Pet (listedBy)
User (1) ──→ (Many) Product (seller)
User (1) ──→ (Many) Order (buyer)
User (1) ──→ (Many) PetInquiry (buyer, seller)
User (1) ──→ (Many) Appointment (user)
User (1) ──→ (Many) Booking (user, provider)
User (1) ──→ (Many) Notification (recipient, sender)
User (1) ──→ (Many) Service (provider)

Vet (1) ──→ (Many) Appointment (vet)
Product (1) ──→ (Many) Order.items[].product
Service (1) ──→ (Many) Booking (service)
```

### One-to-One Relationships:
```
User (1) ──→ (1) Vet (user)
User (1) ──→ (1) Vet (vetProfileId)
```

---

## Database Operations Flow

### 1. **Create Operation**:
```
Controller → Model.create(data) → Mongoose Validation → MongoDB Insert → Document Saved
```

### 2. **Read Operation**:
```
Controller → Model.find(query) → MongoDB Query → Results → Populate References → Return Data
```

### 3. **Update Operation**:
```
Controller → Model.findByIdAndUpdate(id, data) → Mongoose Validation → MongoDB Update → Updated Document
```

### 4. **Delete Operation**:
```
Controller → Model.findByIdAndDelete(id) → MongoDB Delete → Document Removed
```

### 5. **Populate Operation**:
```
Model.find().populate('field') → MongoDB Join → Related Documents Loaded
```

---

## Indexes & Performance

### Automatic Indexes:
- `_id`: Primary key (automatic)
- `createdAt`, `updatedAt`: Timestamp indexes (if used in queries)

### Custom Indexes:

#### **User Model**:
- Compound index: `{ email: 1, role: 1 }` (unique)

#### **DashboardRecord Model**:
- `{ userId: 1, role: 1, recordType: 1, recordDate: -1 }`
- `{ userId: 1, recordDate: -1 }`

### Query Optimization:
- Use indexes for frequently queried fields
- Limit results with pagination
- Use `select()` to limit fields returned
- Use `lean()` for read-only queries

---

## Data Validation

### Mongoose Validation:
- **Required Fields**: Enforced at schema level
- **Type Validation**: Automatic type checking
- **Enum Validation**: Restricted to allowed values
- **Custom Validators**: Custom validation functions

### Example Validation:
```javascript
email: {
  type: String,
  required: true,
  unique: true,  // Index-based
  validate: {
    validator: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
    message: 'Invalid email format'
  }
}
```

---

## Database Transactions

### Use Cases:
- Order creation with inventory update
- Payment processing
- Multi-step operations

### Implementation:
```javascript
const session = await mongoose.startSession();
session.startTransaction();
try {
  // Operations
  await session.commitTransaction();
} catch (error) {
  await session.abortTransaction();
} finally {
  session.endSession();
}
```

---

## Backup & Maintenance

### Backup Strategy:
- Regular MongoDB backups
- Export collections as JSON
- Use MongoDB Atlas for cloud backups

### Maintenance Tasks:
- Clean up old records
- Optimize indexes
- Monitor query performance
- Archive old data

---

## Environment Configuration

### MongoDB Connection:
```env
MONGO_URI=mongodb://127.0.0.1:27017/petconnect
```

### Production Considerations:
- Use connection pooling
- Enable authentication
- Use replica sets for high availability
- Monitor database performance

---

## Common Queries

### Find User's Orders:
```javascript
Order.find({ buyer: userId }).populate('items.product')
```

### Find Seller's Products:
```javascript
Product.find({ seller: userId })
```

### Find Available Pets:
```javascript
Pet.find({ status: 'available', type: 'sale' })
```

### Find User's Appointments:
```javascript
Appointment.find({ user: userId }).populate('vet')
```

### Find Pending Inquiries:
```javascript
PetInquiry.find({ seller: userId, status: 'pending' }).populate('buyer')
```

---

## Data Flow Summary

```
User Action → Controller → Model Query → MongoDB → Results → Populate → Response
```

### Example: Product Purchase
```
1. User clicks "Buy"
2. OrderController.createOrder()
3. Order.create({ buyer, items, total })
4. MongoDB saves order
5. Order.populate('items.product')
6. Return order with product details
```

