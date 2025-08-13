# Calendar Feature Testing Checklist

## 🧪 Testing Plan for M2 Calendar Features

### Pre-Testing Setup
- [ ] Development server running (`npm run dev`)
- [ ] Database connection working
- [ ] User logged in
- [ ] At least one course exists in database

---

## 📅 Calendar Display Tests

### Basic Calendar Rendering
- [ ] Calendar loads without errors
- [ ] Month view displays correctly
- [ ] Week view displays correctly  
- [ ] Day view displays correctly
- [ ] List view displays correctly
- [ ] Navigation buttons work (Previous/Next/Today)
- [ ] View switcher buttons work
- [ ] Calendar title updates correctly

### Event Display
- [ ] Existing events display in calendar
- [ ] Event colors show correctly
- [ ] Event titles are visible
- [ ] Event locations show (if present)
- [ ] All-day events display properly
- [ ] Multi-day events span correctly
- [ ] Course-linked events show course colors

---

## ➕ Event Creation Tests

### Create Event via Date Click
- [ ] Click empty date opens create modal
- [ ] Modal shows "Create Event" title
- [ ] Form has default values
- [ ] Start/end times default to clicked date
- [ ] Can fill out all form fields
- [ ] Form validation works (required fields)
- [ ] Can select event type
- [ ] Can select course (optional)
- [ ] Can pick custom color
- [ ] Can set location
- [ ] Can toggle all-day
- [ ] Can set recurrence
- [ ] Preview shows correctly
- [ ] Save button creates event
- [ ] Success toast appears
- [ ] Modal closes after save
- [ ] New event appears in calendar

### Create Event via Add Button
- [ ] "Add Event" button opens create modal
- [ ] Same functionality as date click
- [ ] Default times are reasonable

### Form Validation
- [ ] Empty title shows error
- [ ] End time before start time shows error
- [ ] Invalid dates show errors
- [ ] Error messages are helpful
- [ ] Can't submit with errors

---

## 👁️ Event Viewing Tests

### Event Click to View
- [ ] Click event opens details modal
- [ ] Modal shows "Event Details" or event title
- [ ] All event information displays
- [ ] Event status shows (upcoming/ongoing/past)
- [ ] Time information is correct
- [ ] Location shows (if present)
- [ ] Course information shows (if linked)
- [ ] Recurrence info shows (if recurring)
- [ ] Color displays correctly
- [ ] Creation/update timestamps show
- [ ] Edit button is present
- [ ] Delete button is present

### Event Details Display
- [ ] Rich formatting looks good
- [ ] Icons are appropriate
- [ ] Colors match event
- [ ] Text is readable
- [ ] Mobile responsive

---

## ✏️ Event Editing Tests

### Edit Event Flow
- [ ] Click "Edit" from event details
- [ ] Modal switches to edit mode
- [ ] Form pre-fills with event data
- [ ] All fields are editable
- [ ] Can change title
- [ ] Can change description
- [ ] Can change times
- [ ] Can change location
- [ ] Can change event type
- [ ] Can change course
- [ ] Can change color
- [ ] Can change recurrence
- [ ] Preview updates in real-time
- [ ] Save button updates event
- [ ] Success toast appears
- [ ] Modal closes after save
- [ ] Calendar updates immediately

### Edit Validation
- [ ] Same validation as create
- [ ] Can't save invalid data
- [ ] Error messages show

---

## 🗑️ Event Deletion Tests

### Delete Event Flow
- [ ] Click "Delete" from event details
- [ ] Confirmation dialog appears
- [ ] Dialog shows event title
- [ ] "Cancel" closes dialog
- [ ] "Delete" removes event
- [ ] Success toast appears
- [ ] Modal closes after delete
- [ ] Event disappears from calendar

### Delete Confirmation
- [ ] Dialog is clear about action
- [ ] Can cancel deletion
- [ ] Deletion is permanent

---

## 🔄 Recurring Events Tests

### Create Recurring Event
- [ ] Can set recurrence to daily
- [ ] Can set recurrence to weekly
- [ ] Can set recurrence to monthly
- [ ] Can set recurrence end date
- [ ] Recurring events appear in calendar
- [ ] Each instance is separate
- [ ] Parent event relationship works

### Edit Recurring Event
- [ ] Can edit single instance
- [ ] Changes don't affect other instances
- [ ] Recurring info shows in details

### Delete Recurring Event
- [ ] Delete confirmation mentions recurring
- [ ] Only deletes single instance
- [ ] Other instances remain

---

## 🎨 UI/UX Tests

### Visual Design
- [ ] Colors are consistent
- [ ] Typography is readable
- [ ] Spacing looks good
- [ ] Icons are appropriate
- [ ] Buttons are clickable
- [ ] Forms look professional

### Responsive Design
- [ ] Works on desktop (1920x1080)
- [ ] Works on tablet (768x1024)
- [ ] Works on mobile (375x667)
- [ ] Modal fits on small screens
- [ ] Calendar is usable on mobile
- [ ] Touch interactions work

### Loading States
- [ ] Loading spinner shows during operations
- [ ] Buttons disable during loading
- [ ] User can't double-submit
- [ ] Loading states are clear

### Error Handling
- [ ] Network errors show toast
- [ ] Database errors show toast
- [ ] Validation errors show inline
- [ ] Error messages are helpful
- [ ] App doesn't crash on errors

---

## 🔗 Integration Tests

### Course Integration
- [ ] Events can link to courses
- [ ] Course colors apply to events
- [ ] Course dropdown shows all courses
- [ ] Course info displays in event details

### Database Integration
- [ ] Events persist after page refresh
- [ ] Multiple users see their own events
- [ ] Real-time updates work
- [ ] Data integrity maintained

### Navigation Integration
- [ ] Can navigate away and back
- [ ] Calendar state persists
- [ ] Modal state resets properly

---

## 🚀 Performance Tests

### Load Performance
- [ ] Calendar loads quickly (<2 seconds)
- [ ] Large number of events (50+) performs well
- [ ] View switching is smooth
- [ ] Modal opening is instant

### Memory Usage
- [ ] No memory leaks after extended use
- [ ] Event listeners clean up properly
- [ ] Component unmounting works

---

## 🐛 Common Issues to Check

### Known Potential Issues
- [ ] Date timezone handling
- [ ] Form state not resetting
- [ ] Modal not closing properly
- [ ] Event colors not updating
- [ ] Validation not triggering
- [ ] Database connection errors
- [ ] Component re-rendering issues

### Browser Compatibility
- [ ] Works in Chrome
- [ ] Works in Firefox
- [ ] Works in Safari
- [ ] Works in Edge

---

## 📝 Test Results

### Issues Found
- [ ] Issue 1: [Description]
- [ ] Issue 2: [Description]
- [ ] Issue 3: [Description]

### Fixes Applied
- [ ] Fix 1: [Description]
- [ ] Fix 2: [Description]
- [ ] Fix 3: [Description]

### Overall Status
- [ ] All critical features working
- [ ] No blocking bugs
- [ ] Ready for production

---

## 🎯 Success Criteria

M2 Calendar is considered complete when:
- [ ] All basic CRUD operations work
- [ ] UI is polished and responsive
- [ ] No critical bugs
- [ ] Performance is acceptable
- [ ] User experience is smooth
- [ ] Integration with courses works
- [ ] Error handling is robust

---

*Use this checklist to systematically test all calendar features and identify any issues that need fixing.*