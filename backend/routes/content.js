const express = require('express');
const router = express.Router();
const Content = require('../models/Content');

// ✅ GET ALL CONTENT
router.get('/', async (req, res) => {
    try {
        const { section, sort = '-createdAt' } = req.query;
        let query = {};
        
        if (section) {
            query.section = section;
        }
        
        const contents = await Content.find(query).sort(sort);
        
        // ✅ Virtual fields (imageUrl, fullImageUrl) automatically included
        
        res.json({
            success: true,
            count: contents.length,
            data: contents
        });
        
    } catch (error) {
        res.status(500).json({ 
            success: false,
            error: error.message 
        });
    }
});

// ✅ GET SINGLE CONTENT BY ID
router.get('/:id', async (req, res) => {
    try {
        const content = await Content.findById(req.params.id);
        
        if (!content) {
            return res.status(404).json({ 
                success: false,
                error: 'Content not found' 
            });
        }
        
        res.json({
            success: true,
            data: content
        });
        
    } catch (error) {
        res.status(500).json({ 
            success: false,
            error: error.message 
        });
    }
});

// ✅ CREATE CONTENT (Manual without upload)
router.post('/', async (req, res) => {
    try {
        // Clean image field
        if (req.body.image && typeof req.body.image === 'string') {
            req.body.image = req.body.image.replace(/^\/?uploads\//, '');
        }
        
        const content = new Content(req.body);
        await content.save();
        
        res.status(201).json({
            success: true,
            message: 'Content created successfully',
            data: content
        });
        
    } catch (error) {
        res.status(400).json({ 
            success: false,
            error: error.message 
        });
    }
});

// ✅ UPDATE CONTENT
router.put('/:id', async (req, res) => {
    try {
        // Clean image field if provided
        if (req.body.image && typeof req.body.image === 'string') {
            req.body.image = req.body.image.replace(/^\/?uploads\//, '');
        }
        
        const content = await Content.findByIdAndUpdate(
            req.params.id,
            req.body,
            { 
                new: true, 
                runValidators: true 
            }
        );
        
        if (!content) {
            return res.status(404).json({ 
                success: false,
                error: 'Content not found' 
            });
        }
        
        res.json({
            success: true,
            message: 'Content updated successfully',
            data: content
        });
        
    } catch (error) {
        res.status(400).json({ 
            success: false,
            error: error.message 
        });
    }
});

// ✅ DELETE CONTENT
router.delete('/:id', async (req, res) => {
    try {
        const content = await Content.findById(req.params.id);
        
        if (!content) {
            return res.status(404).json({ 
                success: false,
                error: 'Content not found' 
            });
        }
        
        // Optional: Delete image file from uploads folder
        if (content.image) {
            const fs = require('fs');
            const path = require('path');
            const filePath = path.join(__dirname, '../uploads', content.image);
            
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        }
        
        await content.deleteOne();
        
        res.json({
            success: true,
            message: 'Content deleted successfully'
        });
        
    } catch (error) {
        res.status(500).json({ 
            success: false,
            error: error.message 
        });
    }
});

module.exports = router;