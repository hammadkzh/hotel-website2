const mongoose = require('mongoose');

const contentSchema = new mongoose.Schema({
    section: {
        type: String,
        required: true,
        enum: ['hero', 'about', 'room', 'gallery']
    },
    title: {
        type: String,
        required: function() {
            return this.section !== 'gallery';
        }
    },
    description: {
        type: String,
        required: function() {
            // ✅ FIXED: Only required for hero, about, room
            return this.section === 'hero' || this.section === 'about';
        },
        default: '' // ✅ Add default value
    },
    image: {
        type: String,
        required: function() {
            return this.section === 'room' || this.section === 'gallery';
        },
        set: function(value) {
            return value.replace(/^\/?uploads\//, '');
        }
    },
    price: {
        type: Number,
        required: function() {
            return this.section === 'room';
        },
        default: 0 // ✅ Add default value
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Virtual fields
contentSchema.virtual('imageUrl').get(function() {
    if (!this.image) return null;
    return `/uploads/${this.image}`;
});

contentSchema.virtual('fullImageUrl').get(function() {
    if (!this.image) return null;
    const port = process.env.PORT || 5000;
    return `http://localhost:${port}/uploads/${this.image}`;
});

contentSchema.set('toJSON', { 
    virtuals: true,
    transform: function(doc, ret) {
        delete ret.__v;
        return ret;
    }
});

contentSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Content', contentSchema);