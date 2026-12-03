const router = require('express').Router();
const a = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.use(protect, authorize('admin'));
router.get('/stats', a.getStats);
router.get('/agents', a.getAgents);
router.get('/users', a.getUsers);
router.delete('/users/:id', a.deleteUser);

module.exports = router;
