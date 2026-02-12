const Content = require('../models/Content');

// Get rooms
exports.getRooms = async (req, res) => {
    try {
        console.log('🏨 GET /api/content/rooms called');
        const rooms = await Content.find({ section: 'room' });
        
        console.log(`📊 Found ${rooms.length} rooms in database`);
        
        // If no rooms, create sample data
        if (rooms.length === 0) {
            console.log('⚠️ No rooms found, creating sample rooms');
            const sampleRooms = [
                {
                    section: 'room',
                    title: 'Deluxe Room',
                    description: 'Spacious room with city view',
                    image: '/uploads/sample-room.jpg',
                    price: 199
                },
                {
                    section: 'room',
                    title: 'Luxury Suite',
                    description: 'Premium suite with balcony',
                    image: '/uploads/sample-suite.jpg',
                    price: 399
                }
            ];
            
            // Insert sample data
            await Content.insertMany(sampleRooms);
            const newRooms = await Content.find({ section: 'room' });
            
            return res.json({
                success: true,
                content: newRooms,
                note: 'Sample rooms created'
            });
        }
        
        res.json({
            success: true,
            content: rooms
        });
        
    } catch (error) {
        console.error('❌ Error in getRooms:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get gallery
exports.getGallery = async (req, res) => {
    try {
        const gallery = await Content.find({ section: 'gallery' });
        res.json({
            success: true,
            content: gallery
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get content by section (hero, about)
exports.getContentBySection = async (req, res) => {
    try {
        const { section } = req.params;
        console.log(`🔍 GET /api/content/${section} called`);
        
        if (section === 'rooms' || section === 'gallery') {
            return res.redirect(`/api/content/${section}`);
        }
        
        const content = await Content.findOne({ section: section });
        
        // Create default if not found
        if (!content) {
            console.log(`⚠️ No ${section} found, creating default`);
            
            let defaultData = {};
            if (section === 'hero') {
                defaultData = {
                    section: 'hero',
                    title: 'Experience Luxury & Comfort',
                    description: 'A perfect blend of traditional hospitality and modern amenities'
                };
            } else if (section === 'about') {
                defaultData = {
                    section: 'about',
                    title: 'Welcome to Luxury Grand Hotel',
                    description: 'Located in the heart of the city, our hotel offers perfect luxury'
                };
            }
            
            if (Object.keys(defaultData).length > 0) {
                await Content.create(defaultData);
                const newContent = await Content.findOne({ section: section });
                return res.json({
                    success: true,
                    content: newContent,
                    note: `Default ${section} created`
                });
            }
        }
        
        res.json({
            success: true,
            content: content
        });
        
    } catch (error) {
        console.error('❌ Error in getContentBySection:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Add new room
exports.addRoom = async (req, res) => {
    try {
        const { name, description, price } = req.body;
        
        console.log('📝 Adding new room:', { name, description, price });
        console.log('📁 Uploaded file:', req.file);
        
        // Create image path
        const image = req.file ? `/uploads/${req.file.filename}` : '/uploads/default-room.jpg';
        console.log('🖼️ Image path:', image);
        
        const room = new Content({
            section: 'room',
            title: name,
            description: description,
            image: image,
            price: parseInt(price)
        });
        
        await room.save();
        
        console.log('✅ Room saved to database:', room._id);
        
        res.status(201).json({
            success: true,
            message: 'Room added successfully',
            room: room
        });
        
    } catch (error) {
        console.error('❌ Error adding room:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Add gallery image
exports.addGalleryImage = async (req, res) => {
    try {
        const { title } = req.body;
        const image = req.file ? `/uploads/${req.file.filename}` : '';
        
        const galleryItem = new Content({
            section: 'gallery',
            title: title,
            image: image
        });
        
        await galleryItem.save();
        
        res.status(201).json({
            success: true,
            message: 'Gallery image added successfully',
            galleryItem: galleryItem
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update content
exports.updateContent = async (req, res) => {
    try {
        const { section } = req.params;
        const updateData = req.body;
        
        if (req.file) {
            updateData.image = `/uploads/${req.file.filename}`;
        }
        
        const content = await Content.findOneAndUpdate(
            { section: section },
            updateData,
            { new: true, upsert: true }
        );
        
        res.json({
            success: true,
            message: 'Content updated successfully',
            content: content
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Delete content
exports.deleteContent = async (req, res) => {
    try {
        const { id } = req.params;
        
        await Content.findByIdAndDelete(id);
        
        res.json({
            success: true,
            message: 'Content deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};