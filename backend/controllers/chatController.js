const Message = require('../models/Message');
const Complaint = require('../models/Complaint');

// returns complaint if allowed, null if missing, false if forbidden
const access = async (complaintId, user) => {
  const c = await Complaint.findById(complaintId);
  if (!c) return null;
  const uid = String(user._id);
  const ok = user.role === 'admin' || String(c.user) === uid || (c.agent && String(c.agent) === uid);
  return ok ? c : false;
};

// GET /api/chat/:complaintId  (frontend polls this endpoint)
exports.getMessages = async (req, res, next) => {
  try {
    const c = await access(req.params.complaintId, req.user);
    if (c === null) return res.status(404).json({ message: 'Complaint not found' });
    if (c === false) return res.status(403).json({ message: 'Access denied' });

    const messages = await Message.find({ complaint: c._id })
      .populate('sender', 'name role')
      .sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) {
    next(err);
  }
};

// POST /api/chat/:complaintId
exports.sendMessage = async (req, res, next) => {
  try {
    const c = await access(req.params.complaintId, req.user);
    if (c === null) return res.status(404).json({ message: 'Complaint not found' });
    if (c === false) return res.status(403).json({ message: 'Access denied' });

    const msg = await Message.create({
      complaint: c._id,
      sender: req.user._id,
      senderRole: req.user.role,
      text: req.body.text,
    });
    res.status(201).json(await msg.populate('sender', 'name role'));
  } catch (err) {
    next(err);
  }
};
