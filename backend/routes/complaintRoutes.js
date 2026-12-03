const router = require('express').Router();
const { body } = require('express-validator');
const c = require('../controllers/complaintController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');
const validate = require('../middleware/validate');

router.use(protect);

router.post(
  '/',
  authorize('user'),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
  ],
  validate,
  c.createComplaint
);
router.get('/', c.getComplaints);
router.get('/:id', c.getComplaintById);
router.put(
  '/:id/status',
  authorize('agent', 'admin'),
  [body('status').isIn(['Pending', 'In Progress', 'Resolved', 'Rejected']).withMessage('Invalid status')],
  validate,
  c.updateStatus
);
router.put('/:id/assign', authorize('admin'), c.assignAgent);
router.delete('/:id', authorize('admin'), c.deleteComplaint);

module.exports = router;
