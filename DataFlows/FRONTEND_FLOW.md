# Frontend Flow Documentation - PetConnect

## Overview
PetConnect frontend is built using **React.js** with **Vite** as the build tool. The application follows a component-based architecture with context API for state management, React Router for navigation, and Socket.io for real-time communication.

---

## Entry Point & Initialization

### 1. **main.tsx** (Application Entry Point)
- **Location**: `frontend/main.tsx`
- **Purpose**: Initial React application bootstrap
- **Flow**:
  ```
  main.tsx → App.js → AppRoutes.js → Pages/Components
  ```
- **Key Responsibilities**:
  - Creates React root
  - Wraps app in StrictMode
  - Imports global styles (index.css, modern-animations.css)

### 2. **App.js** (Root Component)
- **Location**: `frontend/src/App.js`
- **Purpose**: Main application wrapper with providers
- **Structure**:
  ```jsx
  <SocketProvider>      // Real-time communication
    <CartProvider>      // Shopping cart state
      <Router>          // React Router
        <AppRoutes />   // Route definitions
      </Router>
    </CartProvider>
  </SocketProvider>
  ```
- **Key Features**:
  - Sets up global context providers
  - Configures React Router
  - Imports axios setup for API calls

---

## Routing System

### **AppRoutes.js** (Route Configuration)
- **Location**: `frontend/src/routes/AppRoutes.js`
- **Purpose**: Defines all application routes with lazy loading

#### Route Categories:

**1. Public Routes** (No authentication required):
- `/` → Redirects to `/landing`
- `/landing` → `EcommerceLanding` (Landing page)
- `/login` → `Login` (User login)
- `/register` → `Register` (User registration)
- `/faq` → `FAQ` (Frequently asked questions)
- `/contact` → `Contact` (Contact page)

**2. Protected Routes** (Wrapped in MainLayout):
- **Dashboard Routes**:
  - `/dashboard` → Role-based redirect
  - `/buyer-dashboard` → `BuyerDashboard` (Buyer only)
  - `/seller-dashboard` → `SellerDashboard` (Seller only)
  - `/vet-dashboard` → `VetDashboard` (Vet only)
  - `/admin-dashboard` → `AdminDashboard` (Admin only)

- **Product & Pet Routes**:
  - `/store` → `Store` (Product listings)
  - `/products/:id` → `ProductDetail` (Product details)
  - `/pets` → `PetList` (Pet listings)
  - `/pets/:id` → `PetDetail` (Pet details)
  - `/adoption` → `Adoption` (Adoption pets)

- **Service Routes**:
  - `/services` → `Services` (Service listings)
  - `/vets` → `Vets` (Vet directory)
  - `/vets-directory` → `VetDirectory` (Detailed vet directory)
  - `/vet/:id` → `VetProfile` (Individual vet profile)
  - `/vet/register` → `VetRegistrationForm` (Vet registration)

- **Vet Portal Routes** (Vet only):
  - `/vet/appointments` → `VetAppointmentsManagement`
  - `/vet/clients` → `VetClientsList`
  - `/vet/pet-health` → `VetPetHealthMonitor`
  - `/vet/profile-settings` → `VetProfileSettings`

- **Seller Portal Routes** (Seller only):
  - `/seller/products` → `SellerProductAdmin`
  - `/seller/pets` → `SellerPetAdmin`
  - `/seller/inquiries` → `SellerInquiries`

- **Buyer Routes** (Buyer only):
  - `/buyer/inquiries` → `BuyerInquiries`

- **Admin Routes** (Admin only):
  - `/admin/vets` → `AdminVets`
  - `/admin/sellers` → `AdminSellers`
  - `/admin/buyers` → `AdminBuyers`
  - `/admin/queries` → `AdminQueries`

- **Other Routes**:
  - `/cart` → `Cart` (Shopping cart)
  - `/delivery-details` → `DeliveryDetailsForm` (Checkout form)
  - `/thank-you` → `ThankYou` (Order confirmation)
  - `/lostfound` → `LostFound` (Lost & Found pets)
  - `/my-appointments` → `MyAppointments` (User appointments)
  - `/chatbot` → `Chatbot` (AI chatbot)

#### Route Protection:
- **ProtectedRoute**: Requires authentication
- **BuyerRoute**: Requires buyer role
- **SellerRoute**: Requires seller role
- **VetRoute**: Requires vet role
- **AdminRoute**: Requires admin role

---

## Context Providers (State Management)

### 1. **SocketContext** (Real-time Communication)
- **Location**: `frontend/src/contexts/SocketContext.js`
- **Purpose**: Manages WebSocket connection for real-time features
- **Key Features**:
  - Socket.io client connection
  - Real-time notifications
  - Appointment status updates
  - Chat functionality
  - Connection status tracking
- **Usage**: `const { socket, isConnected, notifications } = useSocket()`

### 2. **CartContext** (Shopping Cart)
- **Location**: `frontend/src/contexts/CartContext.js`
- **Purpose**: Manages shopping cart state
- **Key Features**:
  - Add/remove items from cart
  - Update quantities
  - LocalStorage persistence
  - Checkout functionality
  - Real-time cart updates via Socket
- **Usage**: `const { cart, addToCart, removeFromCart, checkout } = useCart()`

---

## Component Architecture

### Layout Components

#### **MainLayout.js**
- **Location**: `frontend/src/components/MainLayout.js`
- **Purpose**: Main application layout wrapper
- **Structure**:
  ```
  MainLayout
    ├── Sidebar (Navigation)
    ├── Navbar (Top navigation)
    └── Page Content (Children)
  ```

#### **Sidebar.js**
- **Location**: `frontend/src/components/Sidebar.js`
- **Purpose**: Side navigation menu
- **Features**:
  - Role-based menu items
  - Responsive design (mobile/desktop)
  - Active route highlighting
  - User profile section

#### **Navbar.js**
- **Location**: `frontend/src/components/Navbar.js`
- **Purpose**: Top navigation bar
- **Features**:
  - Search functionality
  - Cart icon with count
  - Notifications
  - User menu
  - Logout

### Page Components

#### **Landing Page** (`EcommerceLanding.js`)
- **Components Used**:
  - `HeroCarousel` - Image carousel
  - `FeaturedProducts` - Featured products section
  - `FeaturedPets` - Featured pets section
  - `ServicesSection` - Services showcase
  - `Footer` - Footer component

#### **Dashboard Pages**
- **BuyerDashboard**: Purchase analytics, orders, appointments
- **SellerDashboard**: Sales analytics, product/pet management
- **VetDashboard**: Appointment management, client list, health records
- **AdminDashboard**: System-wide analytics and user management

### Feature Components

#### **Product Components**:
- `ProductCard.js` - Product display card
- `ProductCardRefactor.js` - Optimized product card
- `StoreSection.js` - Product listing section

#### **Pet Components**:
- `PetCard.js` - Pet display card
- `PetCardRefactor.js` - Optimized pet card
- `PetInfoCard.js` - Detailed pet information

#### **Vet Components**:
- `VetCard.js` - Vet profile card
- `VetCardRefactor.js` - Optimized vet card
- `VetProfileSheet.js` - Vet profile details

#### **Inquiry Components**:
- `InquiryCard.js` - Inquiry display card
- `InquiryList.js` - List of inquiries
- `StatusBadge.js` - Status indicator
- `ProgressMeter.js` - Progress visualization

---

## Hooks (Custom React Hooks)

### Location: `frontend/src/hooks/`

#### **Feature-Specific Hooks**:
- `useDeliveryDetailsForm.js` - Delivery form logic
- `useAdoptionPets.js` - Adoption pets data fetching
- `useRealtimePets.js` - Real-time pet updates
- `useRealtimeProducts.js` - Real-time product updates
- `useRealtimeVets.js` - Real-time vet updates
- `useRealtimeAppointments.js` - Real-time appointment updates

#### **Dashboard Hooks**:
- `useBuyerDashboard.js` - Buyer dashboard data
- `useSellerDashboard.js` - Seller dashboard data
- `useVetDashboard.js` - Vet dashboard data
- `useAdminDashboard.js` - Admin dashboard data

---

## Utilities

### Location: `frontend/src/utils/`

#### **API Setup**:
- `axiosSetup.js` - Axios configuration with interceptors
  - Request interceptor: Adds JWT token
  - Response interceptor: Handles errors, redirects on 401

#### **Form Validation**:
- `formValidation.js` - Common validation functions

#### **Feature-Specific Utils**:
- `delivery/` - Delivery form helpers
- `inquiries/` - Inquiry management utilities
- `pets/` - Pet-related utilities
- `services/` - Service-related utilities
- `store/` - Store/product utilities
- `vet/` - Vet-related utilities

---

## Data Flow

### 1. **User Authentication Flow**:
```
Login Page → API Call (/api/auth/login) → Store Token → Redirect to Dashboard
```

### 2. **Product Purchase Flow**:
```
Store → ProductDetail → Add to Cart → Cart → DeliveryDetailsForm → API Order → ThankYou
```

### 3. **Pet Adoption Flow**:
```
PetList → PetDetail → Add to Cart → Cart → DeliveryDetailsForm → PetInquiry API → ThankYou
```

### 4. **Appointment Booking Flow**:
```
VetProfile → Appointment Form → API (/api/appointments) → Notification → MyAppointments
```

### 5. **Real-time Updates Flow**:
```
Socket Connection → Server Events → SocketContext → Component Updates
```

---

## Key Connections

### 1. **Frontend ↔ Backend API**:
- **Base URL**: Configured in `axiosSetup.js`
- **Authentication**: JWT token in Authorization header
- **Endpoints**: All API calls prefixed with `/api`

### 2. **Frontend ↔ Socket.io**:
- **Connection**: Established in `SocketContext.js`
- **Events**: 
  - `user-join` - User connects
  - `join-room` - Join specific room
  - `send-message` - Chat messages
  - `appointment-update` - Appointment status changes
  - `send-notification` - New notifications

### 3. **Frontend ↔ LocalStorage**:
- **Cart Data**: Stored in `localStorage.getItem('cart')`
- **Auth Token**: Stored in `localStorage.getItem('token')`
- **User Data**: Retrieved from token or API

---

## Build & Development

### Development:
```bash
cd frontend
npm run dev  # Starts Vite dev server (usually port 5173)
```

### Production Build:
```bash
npm run build  # Creates optimized build in dist/
```

### Key Technologies:
- **React 18+**: UI library
- **React Router DOM**: Routing
- **Vite**: Build tool
- **Tailwind CSS**: Styling
- **Socket.io-client**: WebSocket client
- **Axios**: HTTP client
- **React Toastify**: Notifications

---

## File Structure Summary

```
frontend/
├── src/
│   ├── components/      # Reusable UI components
│   ├── contexts/        # React Context providers
│   ├── hooks/           # Custom React hooks
│   ├── pages/           # Page components
│   ├── routes/          # Route configuration
│   ├── utils/           # Utility functions
│   ├── App.js           # Root component
│   └── index.css        # Global styles
├── public/              # Static assets
├── main.tsx             # Entry point
└── package.json         # Dependencies
```

---

## Performance Optimizations

1. **Lazy Loading**: All routes use `React.lazy()` for code splitting
2. **Image Optimization**: Lazy loading with `loading="lazy"`
3. **Context Optimization**: Memoized callbacks in contexts
4. **Component Memoization**: `React.memo()` for expensive components
5. **Socket Optimization**: Reduced broadcasts to minimize CPU usage

---

## Security Features

1. **JWT Authentication**: Token-based auth
2. **Route Protection**: Role-based access control
3. **Token Refresh**: Automatic token validation
4. **XSS Protection**: React's built-in escaping
5. **CORS**: Configured in backend

