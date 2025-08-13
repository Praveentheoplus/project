const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const Emergency = require('../models/Emergency');

// @route   POST api/emergency
// @desc    Trigger emergency protocol
// @access  Private
router.post('/', authMiddleware, async (req, res) => {
  const { location, situation } = req.body;

  try {
    const newEmergency = new Emergency({
      user: req.user.id,
      location,
      situation,
      status: 'active'
    });

    const emergency = await newEmergency.save();
    
    // In real implementation: Connect to emergency services API
    // For now, simulate with timeout
    setTimeout(() => {
      emergency.status = 'response_sent';
      emergency.save();
    }, 10000);

    res.json(emergency);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/emergency/contacts
// @desc    Get emergency contacts for user's location
// @access  Public
router.get('/contacts', async (req, res) => {
  try {
    // In a real app, filter by user's location
    const contacts = [
      {
        name: "National Domestic Violence Hotline",
        phone: "1-800-799-7233",
        description: "24/7 support for domestic violence situations"
      },
      {
        name: "National Suicide Prevention Lifeline",
        phone: "988",
        description: "24/7 crisis support for anyone in distress"
      },
      {
        name: "Childhelp National Child Abuse Hotline",
        phone: "1-800-422-4453",
        description: "Professional crisis counselors available 24/7"
      }
    ];
    
    res.json(contacts);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
