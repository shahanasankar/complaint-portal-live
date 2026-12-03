const router = require('express').Router();
const { body } = require('express-validator');
const { getMessages, sendMessage } = require('../controllers/chatController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.use(protect);
router.get('/:complaintId', getMessages);
router.post(
  '/:complaintId',
  [body('text').trim().notEmpty().withMessage('Message cannot be empty')],
  validate,
  sendMessage
);

module.exports = router;
