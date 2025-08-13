const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const CounselingSession = require('../models/CounselingSession');
const Counselor = require('../models/Counselor');

// @route   GET api/counseling
// @desc    Get all counseling sessions for user
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
  try {
    const sessions = await CounselingSession.find({ user: req.user.id })
      .populate('counselor', ['name', 'specialization', 'avatar'])
      .sort({ date: -1 });
      
    res.json(sessions);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/counseling
// @desc    Schedule new counseling session
// @access  Private
router.post(
  '/',
  authMiddleware,
  async (req, res) => {
    const { counselorId, date, duration, concerns, preferredMethod } = req.body;

    try {
      const counselor = await Counselor.findById(counselorId);
      if (!counselor) {
        return res.status(404).json({ msg: 'Counselor not found' });
      }

      const newSession = new CounselingSession({
        user: req.user.id,
        counselor: counselorId,
        date,
        duration,
        concerns,
        preferredMethod,
        status: 'scheduled'
      });

      const session = await newSession.save();
      
      // In real app: Send confirmation email/notification here
      
      res.json(session);
    } catch (err) {
      console.error(err.message);
      res.status(500).send('Server error');
    }
  }
);

// @route   POST api/counseling/emergency
// @desc    Request emergency counseling session
// @access  Private
router.post('/emergency', authMiddleware, async (req, res) => {
  try {
    // Find available counselor
    const counselor = await Counselor.findOne({ available: true });
    if (!counselor) {
      return res.status(400).json({ msg: 'No counselors currently available' });
    }

    const newSession = new CounselingSession({
      user: req.user.id,
      counselor: counselor._id,
      date: new Date(),
      concerns: req.body.concerns || 'Emergency session requested',
      preferredMethod: 'video',
      status: 'active',
      isEmergency: true
    });

    const session = await newSession.save();
    
    // Generate one-time JWT for immediate connection
    const payload = {
      session: {
        id: session._id,
        userId: req.user.id,
        counselorId: counselor._id
      }
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '15m' }, // Short expiration for security
      (err, token) => {
        if (err) throw err;
        res.json({ token, session });
      }
    );
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
