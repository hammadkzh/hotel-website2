const mongoose = require('mongoose');

const staffSchema = new mongoose.Schema({
    name: { 
        type: String, 
        required: [true, 'Name is required'],
        trim: true 
    },
    email: { 
        type: String, 
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    phone: { 
        type: String, 
        required: [true, 'Phone number is required'],
        trim: true 
    },
    position: { 
        type: String, 
        required: [true, 'Position is required'],
        trim: true 
    },
    department: { 
        type: String, 
        required: [true, 'Department is required'],
        enum: ['Management', 'Front Desk', 'Housekeeping', 'Kitchen', 'Maintenance', 'Security', 'Events'],
        default: 'Front Desk'
    },
    salary: { 
        type: Number, 
        required: [true, 'Salary is required'],
        min: [0, 'Salary cannot be negative']
    },
    joinDate: { 
        type: Date, 
        default: Date.now 
    },
    address: { 
        type: String, 
        trim: true,
        default: '' 
    },
    emergencyContact: { 
        type: String, 
        trim: true,
        default: '' 
    },
    image: { 
        type: String, 
        default: '' 
    },
    imageUrl: { 
        type: String, 
        default: '' 
    },
    status: { 
        type: String, 
        enum: ['active', 'inactive'], 
        default: 'active' 
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Staff', staffSchema);