const express = require('express');
const router = express.Router();
const SafetyPlan = require('../models/SafetyPlan');
const LegalResource = require('../models/LegalResource');
const authMiddleware = require('../middleware/auth');

// @route   GET api/resources/safety-plans
// @desc    Get safety plans
// @access  Public (or Private if using personalized plans)
router.get('/safety-plans', async (req, res) => {
  try {
    const plans = await SafetyPlan.find({ public: true });
    res.json(plans);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/resources/safety-plans
// @desc    Create a personalized safety plan
// @access  Private
router.post('/safety-plans', authMiddleware, async (req, res) => {
  const { steps, emergencyContacts, safeLocations } = req.body;

  try {
    const newPlan = new SafetyPlan({
      user: req.user.id,
      steps,
      emergencyContacts,
      safeLocations,
      public: false
    });

    const plan = await newPlan.save();
    res.json(plan);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/resources/legal
// @desc    Get legal resources
// @access  Public
router.get('/legal', async (req, res) => {
  try {
    const resources = await LegalResource.find().sort({ category: 1 });
    res.json(resources);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
