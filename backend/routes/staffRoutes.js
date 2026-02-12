const express = require('express');
const router = express.Router();

// Import controller
const {
    getAllStaff,
    getStaffById,
    createStaff,
    updateStaff,
    deleteStaff,
    getStaffStats,
    getStaffByDepartment
} = require('../controllers/staffController');

// Staff routes
router.get('/', getAllStaff);
router.get('/stats', getStaffStats);
router.get('/department/:dept', getStaffByDepartment);
router.get('/:id', getStaffById);
router.post('/', createStaff);
router.put('/:id', updateStaff);
router.delete('/:id', deleteStaff);

module.exports = router; // ✅ Make sure this exports router