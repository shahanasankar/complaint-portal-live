const User = require('../models/User');
const Complaint = require('../models/Complaint');
const Feedback = require('../models/Feedback');

// GET /api/admin/stats
exports.getStats = async (req, res, next) => {
  try {
    const [totalUsers, totalAgents, totalComplaints, pending, inProgress, resolved, rejected, fb] =
      await Promise.all([
        User.countDocuments({ role: 'user' }),
        User.countDocuments({ role: 'agent' }),
        Complaint.countDocuments(),
        Complaint.countDocuments({ status: 'Pending' }),
        Complaint.countDocuments({ status: 'In Progress' }),
        Complaint.countDocuments({ status: 'Resolved' }),
        Complaint.countDocuments({ status: 'Rejected' }),
        Feedback.aggregate([{ $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } }]),
      ]);

    res.json({
      totalUsers,
      totalAgents,
      totalComplaints,
      byStatus: { pending, inProgress, resolved, rejected },
      avgRating: fb[0] ? Number(fb[0].avg.toFixed(2)) : null,
      feedbackCount: fb[0] ? fb[0].count : 0,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/agents
exports.getAgents = async (req, res, next) => {
  try {
    res.json(await User.find({ role: 'agent' }).select('-password').sort({ name: 1 }));
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/users
exports.getUsers = async (req, res, next) => {
  try {
    res.json(await User.find().select('-password').sort({ createdAt: -1 }));
  } catch (err) {
    next(err);
  }
};

// DELETE /api/admin/users/:id
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'admin') return res.status(400).json({ message: 'Admin accounts cannot be deleted' });
    await user.deleteOne();
    res.json({ message: 'User removed' });
  } catch (err) {
    next(err);
  }
};
