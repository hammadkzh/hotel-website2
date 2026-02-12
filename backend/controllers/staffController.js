const Staff = require('../models/Staff');

// @desc    Get all staff
// @route   GET /api/staff
exports.getAllStaff = async (req, res) => {
    try {
        const staff = await Staff.find().sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            count: staff.length,
            data: staff
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Get single staff
// @route   GET /api/staff/:id
exports.getStaffById = async (req, res) => {
    try {
        const staff = await Staff.findById(req.params.id);
        
        if (!staff) {
            return res.status(404).json({
                success: false,
                error: 'Staff member not found'
            });
        }
        
        res.status(200).json({
            success: true,
            data: staff
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Create new staff
// @route   POST /api/staff
exports.createStaff = async (req, res) => {
    try {
        const { 
            name, email, phone, position, department, 
            salary, address, emergencyContact, status 
        } = req.body;
        
        // Check if staff already exists
        const existingStaff = await Staff.findOne({ email });
        if (existingStaff) {
            return res.status(400).json({
                success: false,
                error: 'Staff with this email already exists'
            });
        }
        
        const staff = await Staff.create({
            name,
            email,
            phone,
            position,
            department,
            salary: parseFloat(salary),
            address: address || '',
            emergencyContact: emergencyContact || '',
            status: status || 'active'
        });
        
        res.status(201).json({
            success: true,
            data: staff
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Update staff
// @route   PUT /api/staff/:id
exports.updateStaff = async (req, res) => {
    try {
        const { 
            name, email, phone, position, department, 
            salary, address, emergencyContact, status 
        } = req.body;
        
        let staff = await Staff.findById(req.params.id);
        
        if (!staff) {
            return res.status(404).json({
                success: false,
                error: 'Staff member not found'
            });
        }
        
        // Check if email is being changed and already exists
        if (email && email !== staff.email) {
            const existingStaff = await Staff.findOne({ email });
            if (existingStaff) {
                return res.status(400).json({
                    success: false,
                    error: 'Email already in use'
                });
            }
        }
        
        staff = await Staff.findByIdAndUpdate(
            req.params.id,
            {
                name, email, phone, position, department,
                salary: parseFloat(salary),
                address, emergencyContact, status
            },
            { new: true, runValidators: true }
        );
        
        res.status(200).json({
            success: true,
            data: staff
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Delete staff
// @route   DELETE /api/staff/:id
exports.deleteStaff = async (req, res) => {
    try {
        const staff = await Staff.findById(req.params.id);
        
        if (!staff) {
            return res.status(404).json({
                success: false,
                error: 'Staff member not found'
            });
        }
        
        await staff.deleteOne();
        
        res.status(200).json({
            success: true,
            message: 'Staff member deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Get staff stats
// @route   GET /api/staff/stats
exports.getStaffStats = async (req, res) => {
    try {
        const total = await Staff.countDocuments();
        const active = await Staff.countDocuments({ status: 'active' });
        const inactive = await Staff.countDocuments({ status: 'inactive' });
        
        // Department wise count
        const departmentStats = await Staff.aggregate([
            { $group: { _id: '$department', count: { $sum: 1 } } }
        ]);
        
        res.status(200).json({
            success: true,
            data: { total, active, inactive, departmentStats }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Get staff by department
// @route   GET /api/staff/department/:dept
exports.getStaffByDepartment = async (req, res) => {
    try {
        const staff = await Staff.find({ department: req.params.dept });
        res.status(200).json({
            success: true,
            count: staff.length,
            data: staff
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};