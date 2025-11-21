import express from 'express';
const router = express.Router();

// Mock data for testing - remove this when you have real data
const mockNotifications = [
  {
    _id: '1',
    userId: 'mock-user-id',
    title: 'Welcome to DocEase!',
    message: 'Your account has been created successfully. Start by booking your first appointment.',
    type: 'system',
    isRead: false,
    relatedId: null,
    createdAt: new Date()
  },
  {
    _id: '2',
    userId: 'mock-user-id', 
    title: 'Appointment Reminder',
    message: 'You have an upcoming appointment with Dr. Smith tomorrow at 10:00 AM.',
    type: 'appointment',
    isRead: false,
    relatedId: 'mock-appointment-1',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 hours ago
  }
];

// Get notifications by user ID
router.get('/:userId', async (req, res) => {
  try {
    console.log('Fetching notifications for user:', req.params.userId);
    
    // For now, return mock data
    // Later, replace with actual database query
    const notifications = mockNotifications.filter(n => 
      n.userId === req.params.userId || req.params.userId === 'undefined'
    );
    
    res.json(notifications);
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ message: 'Error fetching notifications' });
  }
});

// Mark notification as read
router.put('/:id/read', async (req, res) => {
  try {
    console.log('Marking notification as read:', req.params.id);
    
    // For mock data, just return success
    // Later, implement actual database update
    res.json({ 
      _id: req.params.id,
      isRead: true,
      message: 'Notification marked as read'
    });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({ message: 'Error updating notification' });
  }
});

export default router;