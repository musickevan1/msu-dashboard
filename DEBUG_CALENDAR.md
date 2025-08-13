# Calendar Debug Guide

## 🔍 Quick Debug Steps

### 1. Check Database Connection
```sql
-- In Supabase SQL Editor, run:
SELECT COUNT(*) FROM events;
SELECT COUNT(*) FROM courses;
```

### 2. Check Browser Console
Open browser dev tools and look for:
- JavaScript errors
- Network request failures
- React warnings
- FullCalendar errors

### 3. Test Basic Flow
1. Navigate to `/calendar`
2. Check if calendar loads
3. Click "Add Event" button
4. Fill out form and submit
5. Check if event appears

### 4. Common Issues & Fixes

#### Issue: Calendar doesn't load
**Symptoms**: Blank page, loading spinner forever
**Check**: 
- Browser console for errors
- Network tab for failed requests
- Database connection

**Fix**: 
```javascript
// Check if getEvents() is working
console.log(await getEvents())
```

#### Issue: Modal doesn't open
**Symptoms**: Clicking buttons does nothing
**Check**: 
- Event handlers are attached
- Modal state is updating
- No JavaScript errors

**Fix**: 
```javascript
// Add debug logs in calendar page
const openCreateModal = (date?: Date) => {
  console.log('Opening create modal', date)
  setModalOpen(true)
}
```

#### Issue: Form doesn't submit
**Symptoms**: Form submits but nothing happens
**Check**: 
- Form validation
- Server action responses
- Network requests

**Fix**: 
```javascript
// Add debug logs in handleEventCreate
console.log('Creating event:', eventData)
console.log('Form data:', formData)
```

#### Issue: Events don't appear
**Symptoms**: Form submits successfully but calendar empty
**Check**: 
- Database insert worked
- Event transformation
- Calendar refresh

**Fix**: 
```javascript
// Check transformDatabaseEvent function
console.log('Original event:', event)
console.log('Transformed event:', transformDatabaseEvent(event))
```

#### Issue: Date/time problems
**Symptoms**: Events appear at wrong times
**Check**: 
- Timezone handling
- Date format conversion
- FullCalendar date parsing

**Fix**: 
```javascript
// Check date conversions
console.log('Input date:', inputDate)
console.log('ISO string:', new Date(inputDate).toISOString())
console.log('Local string:', new Date(inputDate).toLocaleString())
```

### 5. Debug Event Flow

#### Create Event Debug
```javascript
// In calendar page, add logs:
const handleEventCreate = async (eventData) => {
  console.log('1. Starting create:', eventData)
  
  try {
    const formData = new FormData()
    console.log('2. Created FormData')
    
    const result = await createEvent(formData)
    console.log('3. Server response:', result)
    
    if (result.error) {
      console.error('4. Server error:', result.error)
    } else {
      console.log('4. Success, refreshing events')
      await refreshEvents()
    }
  } catch (error) {
    console.error('5. Client error:', error)
  }
}
```

#### View Event Debug
```javascript
// In FullCalendarComponent, add logs:
const handleEventClick = useCallback((clickInfo) => {
  console.log('1. Event clicked:', clickInfo.event)
  console.log('2. Original event:', clickInfo.event.extendedProps.originalEvent)
  
  const originalEvent = clickInfo.event.extendedProps.originalEvent
  if (onEventClick) {
    console.log('3. Calling onEventClick')
    onEventClick(originalEvent)
  }
}, [onEventClick])
```

### 6. Database Debug Queries

```sql
-- Check if events table exists and has data
SELECT * FROM events LIMIT 5;

-- Check if RLS is working
SELECT * FROM events WHERE user_id = auth.uid();

-- Check event structure
\d events;

-- Check for recent events
SELECT * FROM events 
WHERE created_at > NOW() - INTERVAL '1 hour'
ORDER BY created_at DESC;
```

### 7. Component State Debug

Add to calendar page:
```javascript
// Debug state changes
useEffect(() => {
  console.log('Modal state changed:', { modalOpen, modalMode, selectedEvent })
}, [modalOpen, modalMode, selectedEvent])

useEffect(() => {
  console.log('Events updated:', events.length, 'events')
}, [events])
```

### 8. Network Debug

Check in browser Network tab:
- POST requests to `/api/events` (or server actions)
- Response status codes
- Request/response bodies
- CORS issues

### 9. Quick Fixes for Common Issues

#### Fix 1: Modal not closing
```javascript
const closeModal = () => {
  console.log('Closing modal')
  setModalOpen(false)
  setSelectedEvent(null)
  setModalLoading(false)
  setModalMode('view') // Add this line
}
```

#### Fix 2: Form not resetting
```javascript
// In EventForm, reset form when modal closes
useEffect(() => {
  if (!event && mode === 'create') {
    setFormData({
      title: '',
      description: '',
      // ... other defaults
    })
  }
}, [event, mode])
```

#### Fix 3: Events not refreshing
```javascript
// Force refresh after operations
const refreshEvents = async () => {
  console.log('Refreshing events...')
  const eventsResult = await getEvents()
  if (eventsResult.data) {
    const transformed = eventsResult.data.map(transformDatabaseEvent)
    console.log('Refreshed events:', transformed.length)
    setEvents(transformed)
  }
}
```

### 10. Performance Debug

```javascript
// Check render performance
const CalendarContent = React.memo(() => {
  console.log('CalendarContent rendering')
  // ... component code
})

// Check event transformation performance
const transformDatabaseEvent = (event) => {
  console.time('transform-event')
  const result = {
    // ... transformation
  }
  console.timeEnd('transform-event')
  return result
}
```

## 🚨 Emergency Fixes

If calendar is completely broken:

1. **Revert to basic version**:
   - Comment out EventModal
   - Use simple alert() for debugging
   - Remove complex event handlers

2. **Check database**:
   - Verify events table exists
   - Check RLS policies
   - Test with simple SELECT query

3. **Simplify components**:
   - Remove EventForm validation temporarily
   - Use basic HTML forms
   - Remove date transformations

4. **Check imports**:
   - Verify all components exist
   - Check for circular dependencies
   - Ensure types are correct

## ✅ Success Indicators

Calendar is working when:
- [ ] Page loads without console errors
- [ ] Calendar displays current month
- [ ] "Add Event" button opens modal
- [ ] Can create simple event
- [ ] Event appears in calendar
- [ ] Can click event to view details
- [ ] Can edit and delete events

---

*Use this guide to systematically debug calendar issues and get the feature working properly.*