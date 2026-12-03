const Feedback = require('../models/Feedback');
const Complaint = require('../models/Complaint');

// POST /api/feedback/:complaintId
exports.submitFeedback = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.complaintId);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
    if (String(complaint.user) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Only the complaint owner can leave feedback' });
    }
    if (complaint.status !== 'Resolved') {
      return res.status(400).json({ message: 'Feedback is only allowed on resolved complaints' });
    }
    if (await Feedback.findOne({ complaint: complaint._id })) {
      return res.status(400).json({ message: 'Feedback already submitted for this complaint' });
    }
    const feedback = await Feedback.create({
      complaint: complaint._id,
      user: req.user._id,
      rating: req.body.rating,
      comment: req.body.comment,
    });
    res.status(201).json(feedback);
  } catch (err) {
    next(err);
  }
};

// GET /api/feedback/:complaintId
exports.getFeedback = async (req, res, next) => {
  try {
    res.json(await Feedback.findOne({ complaint: req.params.complaintId }));
  } catch (err) {
    next(err);
  }
};
