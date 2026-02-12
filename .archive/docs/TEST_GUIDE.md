# PetConnect - Complete Testing Guide

## Prerequisites
- Backend running on `http://localhost:5001`
- Frontend running on `http://localhost:5173` or `http://localhost:3000`
- MongoDB running locally
- Two browser windows or tabs (for testing buyer/seller/vet interactions)

---

## Test Scenario 1: Seller Pet Listing with Notifications

### Setup
1. Open browser window 1 and login as **Seller**
   - Email: `seller@example.com` (or any seller account)
   - Password: `password123`

2. Open browser window 2 and login as **Buyer**
   - Email: `buyer@example.com` (or any buyer account)
   - Password: `password123`

### Test Steps

**Window 1 (Seller):**
1. Navigate to `/seller/pets`
2. Click "Add New Pet" button
3. Fill in the form:
   - Pet Name: "Golden Retriever Puppy"
   - Species: "Dog"
   - Breed: "Golden Retriever"
   - Age: "3 months"
   - Gender: "Male"
   - Type: "For Sale"
   - Price: "500"
   - Description: "Beautiful golden retriever puppy, vaccinated and healthy"
   - Vaccination Status: "Fully Vaccinated"
   - Upload an image (optional)
4. Click "Create Listing"

**Expected Results:**
- ✅ Pet listing appears in seller's pet list
- ✅ Notification appears in seller's navbar (bell icon)
- ✅ Notification shows: "Pet Listing Created - Your sale listing for Golden Retriever Puppy has been created successfully."

**Window 2 (Buyer):**
1. Navigate to `/pets`
2. Look for the newly created pet listing

**Expected Results:**
- ✅ Pet appears in the public pet listing
- ✅ Pet shows correct details (name, breed, price, etc.)

---

## Test Scenario 2: Appointment Booking with Notifications

### Setup
1. Window 1: Login as **Buyer**
2. Window 2: Login as **Vet**

### Test Steps

**Window 1 (Buyer):**
1. Navigate to `/vets`
2. Select a vet from the directory
3. Click "Book Appointment"
4. Fill in the form:
   - Pet Name: "Fluffy"
   - Date: Select a future date
   - Contact: Your phone number
   - Notes: "Regular checkup"
5. Click "Book Appointment"

**Expected Results:**
- ✅ Appointment confirmation message appears
- ✅ Notification appears in buyer's navbar
- ✅ Notification shows: "Appointment Booked - Your appointment with [vet name] has been booked for [date]."

**Window 2 (Vet):**
1. Check navbar for new notification
2. Click notification bell icon

**Expected Results:**
- ✅ Notification appears in vet's navbar
- ✅ Notification shows: "New Appointment Request - [Buyer name] has booked an appointment for Fluffy on [date]."
- ✅ Notification appears in real-time (within 1-2 seconds)

---

## Test Scenario 3: Product Order with Notifications

### Setup
1. Window 1: Login as **Buyer**
2. Window 2: Login as **Seller**

### Test Steps

**Window 1 (Buyer):**
1. Navigate to `/store`
2. Select a category (e.g., "Dogs")
3. Click "Add to Cart" on a product
4. Click cart icon (top right)
5. Click "Checkout"

**Expected Results:**
- ✅ Order confirmation message appears
- ✅ Notification appears in buyer's navbar
- ✅ Notification shows: "Order Placed - Your order ([order id]) was placed successfully."
- ✅ Cart is cleared

**Window 2 (Seller):**
1. Check navbar for new notification
2. Click notification bell icon

**Expected Results:**
- ✅ Notification appears in seller's navbar
- ✅ Notification shows: "New Order Received - [Buyer name] placed an order ([order id]) including [count] item(s)."
- ✅ Notification appears in real-time

---

## Test Scenario 4: Notification Management

### Setup
1. Login as any user with notifications

### Test Steps

1. Click notification bell icon in navbar
2. Observe the notification popover:
   - Title and message are displayed
   - Timestamp is shown
   - Unread count badge is visible

3. Click "Mark all as read"

**Expected Results:**
- ✅ Unread count badge disappears
- ✅ All notifications marked as read
- ✅ Notifications persist after page refresh

4. Refresh the page (F5)

**Expected Results:**
- ✅ Notifications still appear in the list
- ✅ Read status is preserved

---

## Test Scenario 5: Multiple Notifications

### Setup
1. Login as a seller
2. Have multiple buyers ready

### Test Steps

1. Create 3 different pet listings
2. Have 2 buyers place orders
3. Have 1 vet book an appointment

**Expected Results:**
- ✅ All notifications appear in navbar
- ✅ Unread count shows correct number (e.g., "5")
- ✅ Notifications are listed in reverse chronological order (newest first)
- ✅ Each notification shows correct icon based on type:
  - 📅 Appointment notifications
  - 🐾 Pet notifications
  - 📦 Order notifications

---

## Test Scenario 6: Real-time Notification Delivery

### Setup
1. Window 1: Login as **Seller**
2. Window 2: Login as **Buyer**
3. Both windows visible side-by-side

### Test Steps

**Window 2 (Buyer):**
1. Navigate to `/store`
2. Add a product to cart
3. Click checkout

**Window 1 (Seller):**
1. Watch the notification bell icon

**Expected Results:**
- ✅ Notification appears in seller's navbar within 1-2 seconds
- ✅ Unread count badge updates immediately
- ✅ No page refresh needed

---

## Test Scenario 7: Notification Persistence

### Setup
1. Login as any user
2. Create some notifications (pet listing, appointment, order)

### Test Steps

1. Click notification bell to open popover
2. Note the number of notifications
3. Close the popover (click elsewhere)
4. Refresh the page (F5)
5. Click notification bell again

**Expected Results:**
- ✅ Same notifications appear after refresh
- ✅ Read/unread status is preserved
- ✅ Notification count is accurate

---

## Test Scenario 8: Cross-Browser Testing

### Setup
1. Open Chrome and Firefox (or any two browsers)
2. Login as same user in both browsers

### Test Steps

1. In Chrome: Create a pet listing
2. In Firefox: Check for notification

**Expected Results:**
- ✅ Notification appears in Firefox within 1-2 seconds
- ✅ Both browsers show same notification data

---

## Troubleshooting

### Issue: Notifications not appearing
**Solution:**
1. Check browser console (F12) for errors
2. Verify socket.io connection: Look for "Backend ping successful" message
3. Check MongoDB is running: `mongod`
4. Verify backend is running: `npm run dev` in `/backend`

### Issue: Notification bell icon not visible
**Solution:**
1. Check if user is logged in
2. Verify navbar is rendering correctly
3. Check browser console for React errors

### Issue: Notifications not persisting
**Solution:**
1. Check MongoDB connection
2. Verify Notification model is correct
3. Check database has notifications collection

### Issue: Real-time notifications delayed
**Solution:**
1. Check network latency
2. Verify socket.io connection is stable
3. Check backend logs for errors

---

## Performance Testing

### Test: Load with Many Notifications
1. Create 50+ notifications
2. Open notification popover
3. Scroll through list

**Expected Results:**
- ✅ Popover loads within 2 seconds
- ✅ Scrolling is smooth
- ✅ No UI freezing

---

## Browser Compatibility

Test on:
- ✅ Chrome (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Edge (latest)

---

## Mobile Testing

### Setup
1. Run frontend on mobile device or use device emulation (F12 → Device Toolbar)

### Test Steps
1. Login on mobile
2. Create notifications
3. Check notification display

**Expected Results:**
- ✅ Notification bell visible
- ✅ Popover displays correctly on small screens
- ✅ Touch interactions work smoothly

---

## API Testing (Using Postman or cURL)

### Test: Get Notifications
```bash
curl -X GET http://localhost:5001/api/notifications \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Expected Response:**
```json
[
  {
    "_id": "...",
    "recipient": "...",
    "title": "Pet Listing Created",
    "message": "Your sale listing for Golden Retriever Puppy has been created successfully.",
    "type": "pet",
    "read": false,
    "createdAt": "2024-01-15T10:30:00Z"
  }
]
```

### Test: Mark as Read
```bash
curl -X PUT http://localhost:5001/api/notifications/mark-all-read \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json"
```

**Expected Response:**
```json
{
  "success": true
}
```

---

## Checklist for Complete Testing

- [ ] Seller can create pet listings
- [ ] Pet listings appear in public listing
- [ ] Seller receives pet listing notification
- [ ] Buyer can book appointments
- [ ] Both buyer and vet receive appointment notifications
- [ ] Buyer can place orders
- [ ] Buyer and seller receive order notifications
- [ ] Notifications appear in navbar
- [ ] Notification bell shows unread count
- [ ] Notifications can be marked as read
- [ ] Notifications persist after refresh
- [ ] Real-time notifications work (no refresh needed)
- [ ] Multiple notifications display correctly
- [ ] Notification icons are correct
- [ ] Notification timestamps are accurate
- [ ] Popover displays correctly
- [ ] Mobile view works
- [ ] Cross-browser compatibility verified
- [ ] No console errors
- [ ] Socket.io connection is stable

---

## Success Criteria

All tests pass when:
1. ✅ All notifications are created and persisted
2. ✅ All notifications are delivered in real-time
3. ✅ All notifications display correctly in navbar
4. ✅ Users can manage notifications (mark as read)
5. ✅ No errors in browser console
6. ✅ No errors in backend logs
7. ✅ Socket.io connection is stable
8. ✅ Database operations are successful

---

**Test Date:** _______________
**Tester Name:** _______________
**Status:** ✅ PASS / ❌ FAIL

---

## Notes

Use this space to document any issues found during testing:

_________________________________________________________________

_________________________________________________________________

_________________________________________________________________

