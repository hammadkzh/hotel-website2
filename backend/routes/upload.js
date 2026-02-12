// routes/upload.js - FIXED VERSION
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Content = require('../models/Content');

// Create uploads directory
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const originalName = path.parse(file.originalname).name;
        const extension = path.extname(file.originalname);
        const uniqueName = `${originalName}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}${extension}`;
        cb(null, uniqueName);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif|webp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        
        if (extname && mimetype) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed!'), false);
        }
    }
});

// ✅ FIXED: UPLOAD SINGLE IMAGE
router.post('/', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ 
                success: false,
                error: 'No file uploaded' 
            });
        }
        
        console.log('📤 File uploaded:', req.file.filename);
        console.log('📦 Request body:', req.body);
        
        // ✅ GET DATA FROM REQUEST
        const { 
            section = 'gallery', 
            title = 'Untitled', 
            description = '', 
            price = '' 
        } = req.body;
        
        // ✅ CREATE CONTENT DATA BASED ON SECTION TYPE
        const contentData = {
            section: section,
            title: title || 'Untitled',
            image: req.file.filename // Store only filename
        };
        
        // ✅ ADD DESCRIPTION IF PROVIDED (not required for gallery)
        if (description && description.trim() !== '') {
            contentData.description = description;
        }
        
        // ✅ ADD PRICE ONLY FOR ROOMS (convert to number if provided)
        if (section === 'room' && price && price.trim() !== '') {
            contentData.price = parseFloat(price);
        } else if (section === 'room') {
            // For rooms, set default price if not provided
            contentData.price = 0;
        }
        
        console.log('📝 Content data to save:', contentData);
        
        // ✅ SAVE TO DATABASE
        const newContent = new Content(contentData);
        await newContent.save();
        
        // ✅ PREPARE RESPONSE WITH VIRTUAL FIELDS
        const responseData = {
            success: true,
            message: 'Image uploaded and saved successfully',
            content: {
                _id: newContent._id,
                section: newContent.section,
                title: newContent.title,
                image: newContent.image,
                imageUrl: newContent.imageUrl, // ✅ Virtual field
                fullImageUrl: newContent.fullImageUrl, // ✅ Virtual field
                description: newContent.description || '',
                price: newContent.price || 0,
                createdAt: newContent.createdAt
            },
            file: {
                filename: req.file.filename,
                originalname: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype,
                path: `/uploads/${req.file.filename}`
            }
        };
        
        res.status(201).json(responseData);
        
    } catch (error) {
        console.error('❌ Upload error:', error);
        res.status(500).json({ 
            success: false,
            error: error.message,
            details: 'Check if all required fields are provided for the section type'
        });
    }
});

// ✅ FIXED: UPLOAD MULTIPLE IMAGES
router.post('/multiple', upload.array('images', 10), async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ 
                success: false,
                error: 'No files uploaded' 
            });
        }
        
        const { section = 'gallery', title = '' } = req.body;
        const savedContents = [];
        
        for (const file of req.files) {
            const contentData = {
                section: section,
                title: title || `Image ${Date.now()}`,
                image: file.filename
            };
            
            // Add default values based on section
            if (section === 'room') {
                contentData.description = 'Room description';
                contentData.price = 0;
            }
            
            const newContent = new Content(contentData);
            await newContent.save();
            savedContents.push(newContent);
        }
        
        res.status(201).json({
            success: true,
            message: `${req.files.length} images uploaded successfully`,
            count: savedContents.length,
            contents: savedContents.map(content => ({
                _id: content._id,
                title: content.title,
                image: content.image,
                imageUrl: content.imageUrl,
                fullImageUrl: content.fullImageUrl,
                description: content.description || '',
                price: content.price || 0
            }))
        });
        
    } catch (error) {
        res.status(500).json({ 
            success: false,
            error: error.message 
        });
    }
});

// ✅ GET ALL UPLOADED IMAGES
router.get('/list', async (req, res) => {
    try {
        fs.readdir(uploadsDir, (err, files) => {
            if (err) {
                return res.status(500).json({ 
                    success: false,
                    error: 'Unable to read uploads directory' 
                });
            }
            
            const imageFiles = files.filter(file => 
                /\.(jpg|jpeg|png|gif|webp)$/i.test(file)
            );
            
            const images = imageFiles.map(file => {
                const filePath = path.join(uploadsDir, file);
                const stats = fs.statSync(filePath);
                
                return {
                    name: file,
                    url: `/uploads/${file}`,
                    fullUrl: `http://localhost:${process.env.PORT || 5000}/uploads/${file}`,
                    size: stats.size,
                    created: stats.birthtime
                };
            });
            
            res.json({
                success: true,
                count: images.length,
                uploadsPath: uploadsDir,
                images: images
            });
        });
        
    } catch (error) {
        res.status(500).json({ 
            success: false,
            error: error.message 
        });
    }
});

// ✅ DELETE IMAGE
router.delete('/:filename', async (req, res) => {
    try {
        const filename = req.params.filename;
        const filePath = path.join(uploadsDir, filename);
        
        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ 
                success: false,
                error: 'File not found' 
            });
        }
        
        // Delete file
        fs.unlinkSync(filePath);
        
        // Delete from database
        await Content.deleteMany({ image: filename });
        
        res.json({
            success: true,
            message: `File '${filename}' deleted successfully`
        });
        
    } catch (error) {
        res.status(500).json({ 
            success: false,
            error: error.message 
        });
    }
});

// ✅ TEST IMAGE
router.get('/test/:filename', (req, res) => {
    const filename = req.params.filename;
    const filePath = path.join(uploadsDir, filename);
    
    if (fs.existsSync(filePath)) {
        res.json({
            success: true,
            message: 'File exists',
            file: {
                name: filename,
                path: filePath,
                url: `/uploads/${filename}`,
                accessible: true
            }
        });
    } else {
        res.status(404).json({
            success: false,
            error: 'File not found',
            searchedPath: filePath,
            availableFiles: fs.readdirSync(uploadsDir)
        });
    }
});

module.exports = router;