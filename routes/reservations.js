const express = require('express');
const router  = express.Router();
const {
  createReservation,
  getAllReservations,
  updateReservation,
  deleteReservation,
} = require('../controllers/reservationController');
const { protect } = require('../middleware/authMiddleware');

router.post('/',      createReservation);
router.get('/',       protect, getAllReservations);
router.put('/:id',    protect, updateReservation);
router.delete('/:id', protect, deleteReservation);

module.exports = router;