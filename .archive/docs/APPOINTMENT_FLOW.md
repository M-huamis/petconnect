# 🔄 Vet Next Appointment → Buyer Inquiry Flow

## 📍 **COMPONENTS INVOLVED:**

### **1. FRONTEND - Vet Side:**
**File:** `frontend/src/pages/VetPetHealthMonitor.js`

**Location:** Line 1036-1046
- Vet fills vaccination form
- Field: **"Next Due Date"** (line 1038-1046)
- When vet enters `nextDueDate`, it triggers the appointment creation

**Form Submission:** Line 588-597
```javascript
// When form is submitted, it sends:
{
  name: formData.vaccinationName,
  date: formData.vaccinationDate,
  nextDueDate: formData.nextDueDate || undefined,  // 👈 This is the key!
  notes: ''
}
```

---

### **2. BACKEND ROUTE:**
**File:** `backend/routes/vetPortal.js`

**Location:** Line 11
```javascript
router.post('/health-records/vaccination', auth, role(['vet']), vetPortalController.addVaccination);
```

**API Endpoint:** `POST /api/vet-portal/health-records/vaccination`

---

### **3. BACKEND CONTROLLER - Main Logic:**
**File:** `backend/controllers/vetPortalController.js`

**Function:** `addVaccination` (Line 315-546)

**Key Section - Appointment Creation:** Line 414-529
```javascript
// If nextDueDate is provided, create an appointment for the buyer
if (nextDueDate) {
  // 1. Check if appointment already exists
  const existingAppointment = await Appointment.findOne({...});
  
  if (!existingAppointment) {
    // 2. Create new Appointment
    const appointment = new Appointment({
      vet: vet._id,
      user: actualOwnerId,  // Buyer's ID
      petName: pet.name,
      date: new Date(nextDueDate),
      status: 'pending',
      notes: `Follow-up appointment for ${name} vaccination. Scheduled by veterinarian.`,
      fee: vet.consultationFee || 0,
    });
    await appointment.save();
    
    // 3. Create Notification for Buyer
    const buyerNotification = new Notification({...});
    
    // 4. Create Notification for Vet
    const vetNotification = new Notification({...});
    
    // 5. Emit Socket Events for Real-time Updates
    io.to(`user-${actualOwnerId}`).emit('new-notification', {...});
    io.to(`user-${actualOwnerId}`).emit('inquiry_update', {
      type: 'appointment',
      appointmentId: appointment._id,
      status: 'pending'
    });
    io.to(`user-${actualOwnerId}`).emit('new-appointment', {...});
  }
}
```

---

### **4. FRONTEND - Buyer Side:**
**File:** `frontend/src/pages/BuyerInquiries.js`

**Location:** 
- Line 1-2089 (Main component)
- Listens for socket events: `inquiry_update`, `new-appointment`, `appointments-updated`
- Displays new appointments in "Pending Activities" section
- Shows appointment cards with status "pending"

**Socket Event Handling:**
- When `inquiry_update` event is received, buyer's inquiries page automatically refreshes
- New appointment appears in buyer's dashboard immediately

---

## 🔄 **COMPLETE FLOW:**

```
1. Vet opens Pet Health Monitor page
   └─> VetPetHealthMonitor.js

2. Vet clicks on a pet card → Card expands

3. Vet fills vaccination form:
   - Vaccination Name: "Rabies"
   - Date: "2025-01-15"
   - Next Due Date: "2026-01-15"  👈 KEY FIELD!

4. Vet clicks "Submit Record"
   └─> Form submits to: POST /api/vet-portal/health-records/vaccination

5. Backend receives request
   └─> vetPortalController.addVaccination()

6. Backend saves vaccination to PetHealthRecord

7. Backend checks if nextDueDate exists
   └─> if (nextDueDate) { ... }

8. Backend creates new Appointment:
   - vet: vet._id
   - user: buyer's ID (pet owner)
   - petName: pet.name
   - date: nextDueDate
   - status: 'pending'

9. Backend creates Notifications:
   - Notification for Buyer
   - Notification for Vet

10. Backend emits Socket Events:
    - 'new-notification' → Buyer receives notification
    - 'inquiry_update' → Buyer's inquiries page refreshes
    - 'new-appointment' → Real-time update

11. Buyer's page automatically updates:
    └─> BuyerInquiries.js receives socket events
    └─> New appointment appears in "Pending Activities"
    └─> Buyer sees new inquiry with status "pending"

12. Buyer can view appointment:
    - In "All Inquiries" view
    - In "Pending Activities" view
    - With progress meter showing "Pending" status
```

---

## 🎯 **KEY POINTS:**

### ✅ **Where It Works:**
1. **Vet Side:** `VetPetHealthMonitor.js` - Form submission (Line 588-597)
2. **Backend:** `vetPortalController.js` - Appointment creation (Line 414-529)
3. **Buyer Side:** `BuyerInquiries.js` - Display and real-time updates

### ✅ **What Happens:**
- When vet fills `nextDueDate` in vaccination form
- Backend automatically creates a new `Appointment` document
- Appointment status is set to `'pending'`
- Buyer receives notification immediately
- Buyer's inquiries page updates in real-time via Socket.io
- New appointment appears in buyer's "Pending Activities" section

### ✅ **Data Flow:**
```
VetPetHealthMonitor.js (Form)
    ↓
POST /api/vet-portal/health-records/vaccination
    ↓
vetPortalController.addVaccination()
    ↓
Create Appointment (if nextDueDate exists)
    ↓
Create Notifications
    ↓
Emit Socket Events
    ↓
BuyerInquiries.js (Real-time Update)
    ↓
Buyer sees new inquiry
```

---

## 🔧 **TECHNICAL DETAILS:**

### **Appointment Model Fields:**
- `vet`: Vet's MongoDB ID
- `user`: Buyer's MongoDB ID (pet owner)
- `petName`: Pet's name
- `date`: Next due date (from vaccination form)
- `status`: 'pending'
- `notes`: "Follow-up appointment for {vaccination name} vaccination. Scheduled by veterinarian."
- `fee`: Vet's consultation fee

### **Socket Events Emitted:**
1. `new-notification` → Buyer receives notification
2. `inquiry_update` → Updates buyer's inquiries list
3. `new-appointment` → Real-time appointment creation
4. `appointments-updated` → Refreshes appointments list

### **Notification Types:**
- **Buyer Notification:**
  - Title: "Upcoming Appointment Scheduled"
  - Message: "Dr. {Vet Name} has scheduled a follow-up appointment for {Pet Name}'s {Vaccination Name} vaccination on {Date}."

- **Vet Notification:**
  - Title: "Appointment Scheduled"
  - Message: "You scheduled a follow-up appointment for {Buyer Name}'s pet {Pet Name} ({Vaccination Name} vaccination) on {Date}."

---

## 📝 **SUMMARY:**

**Main Component:** `VetPetHealthMonitor.js` (Frontend) + `vetPortalController.js` (Backend)

**Key Field:** `nextDueDate` in vaccination form

**Result:** New appointment automatically created for buyer when vet schedules next vaccination date

**Real-time Update:** Buyer's inquiries page updates immediately via Socket.io

