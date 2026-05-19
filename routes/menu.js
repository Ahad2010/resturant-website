const express = require('express');
const router  = express.Router();
const {
  getAllMenu,
  getMenuItem,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
} = require('../controllers/menuController');
const { protect } = require('../middleware/authMiddleware');

router.get('/',       getAllMenu);
router.get('/:id',    getMenuItem);
router.post('/',      protect, createMenuItem);
router.put('/:id',    protect, updateMenuItem);
router.delete('/:id', protect, deleteMenuItem);

module.exports = router;