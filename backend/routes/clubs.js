const express = require('express');
const { body, validationResult } = require('express-validator');
const Club = require('../models/Club');
const User = require('../models/User');
const Event = require('../models/Event');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/clubs
// @desc    Get all clubs
// @access  Public
router.get('/', async (req, res) => {
  try {
    const clubs = await Club.find()
      .populate('members', 'name email')
      .populate('events', 'title date location')
      .select('-__v');

    res.json(clubs);
  } catch (error) {
    console.error('Get clubs error:', error);
    res.status(500).json({ message: 'Server error while fetching clubs' });
  }
});

// @route   GET /api/clubs/:id
// @desc    Get single club with members and events
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const club = await Club.findById(req.params.id)
      .populate('members', 'name email')
      .populate('events', 'title description date location')
      .select('-__v');

    if (!club) {
      return res.status(404).json({ message: 'Club not found' });
    }

    res.json(club);
  } catch (error) {
    console.error('Get club error:', error);
    res.status(500).json({ message: 'Server error while fetching club' });
  }
});

// @route   POST /api/clubs
// @desc    Create a new club
// @access  Admin only
router.post('/', [auth, adminAuth], [
  body('name').notEmpty().withMessage('Club name is required'),
  body('description').notEmpty().withMessage('Club description is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, description, logo_url } = req.body;

    const club = new Club({
      name,
      description,
      logo_url: logo_url || 'https://via.placeholder.com/150x150?text=Club+Logo',
      createdBy: req.user._id
    });

    await club.save();
    await club.populate('createdBy', 'name email');

    res.status(201).json({
      message: 'Club created successfully',
      club
    });
  } catch (error) {
    console.error('Create club error:', error);
    res.status(500).json({ message: 'Server error while creating club' });
  }
});

// @route   PUT /api/clubs/:id
// @desc    Update club details
// @access  Admin only
router.put('/:id', [auth, adminAuth], [
  body('name').optional().notEmpty().withMessage('Club name cannot be empty'),
  body('description').optional().notEmpty().withMessage('Club description cannot be empty')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, description, logo_url } = req.body;
    const updateData = {};

    if (name) updateData.name = name;
    if (description) updateData.description = description;
    if (logo_url) updateData.logo_url = logo_url;

    const club = await Club.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('members', 'name email').populate('events', 'title date location');

    if (!club) {
      return res.status(404).json({ message: 'Club not found' });
    }

    res.json({
      message: 'Club updated successfully',
      club
    });
  } catch (error) {
    console.error('Update club error:', error);
    res.status(500).json({ message: 'Server error while updating club' });
  }
});

// @route   DELETE /api/clubs/:id
// @desc    Delete club
// @access  Admin only
router.delete('/:id', [auth, adminAuth], async (req, res) => {
  try {
    const club = await Club.findById(req.params.id);
    if (!club) {
      return res.status(404).json({ message: 'Club not found' });
    }

    // Delete all events associated with this club
    await Event.deleteMany({ clubId: req.params.id });

    // Delete the club
    await Club.findByIdAndDelete(req.params.id);

    res.json({ message: 'Club deleted successfully' });
  } catch (error) {
    console.error('Delete club error:', error);
    res.status(500).json({ message: 'Server error while deleting club' });
  }
});

// @route   POST /api/clubs/:id/members
// @desc    Add member to club
// @access  Admin only
router.post('/:id/members', [auth, adminAuth], [
  body('userId').notEmpty().withMessage('User ID is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { userId } = req.body;

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const club = await Club.findById(req.params.id);
    if (!club) {
      return res.status(404).json({ message: 'Club not found' });
    }

    // Check if user is already a member
    if (club.members.includes(userId)) {
      return res.status(400).json({ message: 'User is already a member of this club' });
    }

    club.members.push(userId);
    await club.save();

    await club.populate('members', 'name email');

    res.json({
      message: 'Member added successfully',
      club
    });
  } catch (error) {
    console.error('Add member error:', error);
    res.status(500).json({ message: 'Server error while adding member' });
  }
});

// @route   DELETE /api/clubs/:id/members/:memberId
// @desc    Remove member from club
// @access  Admin only
router.delete('/:id/members/:memberId', [auth, adminAuth], async (req, res) => {
  try {
    const club = await Club.findById(req.params.id);
    if (!club) {
      return res.status(404).json({ message: 'Club not found' });
    }

    club.members = club.members.filter(
      memberId => memberId.toString() !== req.params.memberId
    );

    await club.save();
    await club.populate('members', 'name email');

    res.json({
      message: 'Member removed successfully',
      club
    });
  } catch (error) {
    console.error('Remove member error:', error);
    res.status(500).json({ message: 'Server error while removing member' });
  }
});

module.exports = router;

