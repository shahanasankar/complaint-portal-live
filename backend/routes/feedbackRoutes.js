const router = require('express').Router();
const { body } = require('express-validator');
const { submitFeedback, getFeedback } = require('../controllers/feedbackController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');
const validate = require('../middleware/validate');

router.use(protect);
router.post(
  '/:complaintId',
  authorize('user'),
  [body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5')],
  validate,
  submitFeedback
);
router.get('/:complaintId', getFeedback);

module.exports = router;
