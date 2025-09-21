const express = require('express');
const { body, validationResult } = require('express-validator');
const Event = require('../models/Event');
const Club = require('../models/Club');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/events
// @desc    Create a new event
// @access  Admin only
router.post('/', [auth, adminAuth], [
  body('title').notEmpty().withMessage('Event title is required'),
  body('description').notEmpty().withMessage('Event description is required'),
  body('date').isISO8601().withMessage('Please provide a valid date'),
  body('location').notEmpty().withMessage('Event location is required'),
  body('clubId').notEmpty().withMessage('Club ID is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description, date, location, clubId } = req.body;

    // Check if club exists
    const club = await Club.findById(clubId);
    if (!club) {
      return res.status(404).json({ message: 'Club not found' });
    }

    const event = new Event({
      title,
      description,
      date,
      location,
      clubId,
      createdBy: req.user._id
    });

    await event.save();

    // Add event to club's events array
    club.events.push(event._id);
    await club.save();

    await event.populate('clubId', 'name').populate('createdBy', 'name');

    res.status(201).json({
      message: 'Event created successfully',
      event
    });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ message: 'Server error while creating event' });
  }
});

// @route   PUT /api/events/:id
// @desc    Update event
// @access  Admin only
router.put('/:id', [auth, adminAuth], [
  body('title').optional().notEmpty().withMessage('Event title cannot be empty'),
  body('description').optional().notEmpty().withMessage('Event description cannot be empty'),
  body('date').optional().isISO8601().withMessage('Please provide a valid date'),
  body('location').optional().notEmpty().withMessage('Event location cannot be empty')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description, date, location } = req.body;
    const updateData = {};

    if (title) updateData.title = title;
    if (description) updateData.description = description;
    if (date) updateData.date = date;
    if (location) updateData.location = location;

    const event = await Event.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('clubId', 'name').populate('createdBy', 'name');

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json({
      message: 'Event updated successfully',
      event
    });
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({ message: 'Server error while updating event' });
  }
});

// @route   DELETE /api/events/:id
// @desc    Delete event
// @access  Admin only
router.delete('/:id', [auth, adminAuth], async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Remove event from club's events array
    await Club.findByIdAndUpdate(
      event.clubId,
      { $pull: { events: event._id } }
    );

    // Delete the event
    await Event.findByIdAndDelete(req.params.id);

    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({ message: 'Server error while deleting event' });
  }
});

// @route   GET /api/events/club/:clubId
// @desc    Get all events for a specific club
// @access  Public
router.get('/club/:clubId', async (req, res) => {
  try {
    const events = await Event.find({ clubId: req.params.clubId })
      .populate('clubId', 'name')
      .sort({ date: 1 });

    res.json(events);
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ message: 'Server error while fetching events' });
  }
});

module.exports = router;

