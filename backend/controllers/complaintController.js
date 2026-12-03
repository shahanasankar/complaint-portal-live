const Complaint = require('../models/Complaint');
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');

const populateAll = (q) => q.populate('user', 'name email').populate('agent', 'name email');

// POST /api/complaints
exports.createComplaint = async (req, res, next) => {
  try {
    const { title, description, category, priority } = req.body;
    const complaint = await Complaint.create({
      title,
      description,
      category,
      priority,
      user: req.user._id,
    });
    sendEmail({
      to: req.user.email,
      subject: 'Complaint registered',
      text: `Your complaint "${title}" has been registered (ID: ${complaint._id}).`,
    });
    res.status(201).json(await populateAll(Complaint.findById(complaint._id)));
  } catch (err) {
    next(err);
  }
};

// GET /api/complaints  (role-aware)
exports.getComplaints = async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role === 'user') filter.user = req.user._id;
    if (req.user.role === 'agent') filter.agent = req.user._id;
    if (req.query.status) filter.status = req.query.status;

    const complaints = await populateAll(Complaint.find(filter).sort({ createdAt: -1 }));
    res.json(complaints);
  } catch (err) {
    next(err);
  }
};

// GET /api/complaints/:id
exports.getComplaintById = async (req, res, next) => {
  try {
    const complaint = await populateAll(Complaint.findById(req.params.id));
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    const uid = req.user._id.toString();
    const allowed =
      req.user.role === 'admin' ||
      complaint.user._id.toString() === uid ||
      (complaint.agent && complaint.agent._id.toString() === uid);
    if (!allowed) return res.status(403).json({ message: 'Access denied' });

    res.json(complaint);
  } catch (err) {
    next(err);
  }
};

// PUT /api/complaints/:id/status  (agent: only own assigned; admin: any)
exports.updateStatus = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    if (req.user.role === 'agent' && String(complaint.agent) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You are not assigned to this complaint' });
    }
    complaint.status = req.body.status;
    await complaint.save();

    const owner = await User.findById(complaint.user);
    if (owner) {
      sendEmail({
        to: owner.email,
        subject: 'Complaint status updated',
        text: `Your complaint "${complaint.title}" is now: ${complaint.status}.`,
      });
    }
    res.json(await populateAll(Complaint.findById(complaint._id)));
  } catch (err) {
    next(err);
  }
};

// PUT /api/complaints/:id/assign  (admin)
exports.assignAgent = async (req, res, next) => {
  try {
    const agent = await User.findOne({ _id: req.body.agentId, role: 'agent' });
    if (!agent) return res.status(400).json({ message: 'Invalid agent selected' });

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    complaint.agent = agent._id;
    if (complaint.status === 'Pending') complaint.status = 'In Progress';
    await complaint.save();
    res.json(await populateAll(Complaint.findById(complaint._id)));
  } catch (err) {
    next(err);
  }
};

// DELETE /api/complaints/:id  (admin)
exports.deleteComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
    await complaint.deleteOne();
    res.json({ message: 'Complaint removed' });
  } catch (err) {
    next(err);
  }
};
