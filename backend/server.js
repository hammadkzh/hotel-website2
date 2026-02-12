// const express = require('express');
// const mongoose = require('mongoose');
// const cors = require('cors');
// const path = require('path');
// require('dotenv').config();
// const fs = require('fs'); // ✅ ADD THIS

// // Import routes
// const contentRoutes = require('./routes/content');
// const uploadRoutes = require('./routes/upload');

// const app = express();

// // Middleware
// app.use(cors());
// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));

// // Serve static files
// // app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
// app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// // ✅ Serve frontend static files
// app.use(express.static(path.join(__dirname, '../frontend')));

// // ✅ Serve ALL admin files from admin folder
// app.use('/admin', express.static(path.join(__dirname, '../admin')));

// // MongoDB connection setup
// mongoose.connection.on('connected', () => {
//     console.log('✅ MongoDB Connected to database:', mongoose.connection.db.databaseName);
// });

// mongoose.connection.on('error', (err) => {
//     console.error('❌ MongoDB Connection Error:', err);
// });

// // Routes
// app.use('/api/content', contentRoutes);
// app.use('/api/upload', uploadRoutes);

// // ✅ ADD THIS: Wildcard route for all frontend pages
// app.get('*', (req, res) => {
//     res.sendFile(path.join(__dirname, '../frontend/index.html'));
// });

// // ✅ REMOVE THESE LINES (not needed as static middleware handles them):
// // app.get('/', (req, res) => {
// //     res.sendFile(path.join(__dirname, '../frontend/index.html'));
// // });
// // 
// // app.get('/admin', (req, res) => {
// //     res.sendFile(path.join(__dirname, '../admin/index.html'));
// // });

// // Database connection with better error handling
// mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hotel_website', {
//     useNewUrlParser: true,
//     useUnifiedTopology: true,
//     serverSelectionTimeoutMS: 5000 // 5 seconds timeout
// })
// .then(() => {
//     console.log('✅ Connected to MongoDB database:', mongoose.connection.db.databaseName);
// })
// .catch(err => {
//     console.error('❌ MongoDB connection error:', err);
//     process.exit(1); // Exit if can't connect to DB
// });

// // Start server
// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => {
//     console.log(`\n===========================================`);
//     console.log(`✅ Server running on port ${PORT}`);
//     console.log(`🌐 Website: http://localhost:${PORT}`);
//     console.log(`⚙️  Admin Panel: http://localhost:${PORT}/admin`);
//     console.log(`📁 Uploads: http://localhost:${PORT}/uploads`);
//     console.log(`📊 API Base: http://localhost:${PORT}/api`);
//     console.log(`===========================================\n`);
// });



const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// ========== IMPORT ROUTES - FIXED ==========
// Content routes
const contentRoutes = require('./routes/content');
const uploadRoutes = require('./routes/upload');

// Contact routes
const contactRoutes = require('./routes/contactRoutes');

// User & Staff Routes
const userRoutes = require('./routes/userRoutes');
const staffRoutes = require('./routes/staffRoutes');

const app = express();

// ========== MIDDLEWARE ==========
app.use(cors({
    origin: ['http://localhost:5000', 'http://127.0.0.1:5000', 'http://localhost:5500', 'http://127.0.0.1:5500'],
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ========== STATIC FILES ==========
// Uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Frontend static files
app.use(express.static(path.join(__dirname, '../frontend')));

// Admin panel
app.use('/admin', express.static(path.join(__dirname, '../admin'), {
    index: 'index.html',
    extensions: ['html']
}));

// ========== SPECIFIC ADMIN ROUTES ==========
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, '../admin/index.html'));
});

app.get('/admin/*', (req, res) => {
    res.sendFile(path.join(__dirname, '../admin/index.html'));
});

// ========== API ROUTES - FIXED ==========
// Check if routes exist before using them
if (contentRoutes) {
    console.log('✅ Content routes loaded');
    app.use('/api/content', contentRoutes);
} else {
    console.error('❌ Content routes not found');
}

if (uploadRoutes) {
    console.log('✅ Upload routes loaded');
    app.use('/api/upload', uploadRoutes);
} else {
    console.error('❌ Upload routes not found');
}

if (contactRoutes) {
    console.log('✅ Contact routes loaded');
    app.use('/api/contacts', contactRoutes);
} else {
    console.error('❌ Contact routes not found');
}

if (userRoutes) {
    console.log('✅ User routes loaded');
    app.use('/api/users', userRoutes);
} else {
    console.error('❌ User routes not found');
}

if (staffRoutes) {
    console.log('✅ Staff routes loaded');
    app.use('/api/staff', staffRoutes);
} else {
    console.error('❌ Staff routes not found');
}

// ========== TEST ENDPOINT ==========
app.get('/api/test', (req, res) => {
    res.json({ 
        success: true, 
        message: 'Server is working!',
        timestamp: new Date().toISOString()
    });
});

// ========== HEALTH CHECK ==========
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Server is running',
        timestamp: new Date(),
        endpoints: {
            users: 'GET /api/users',
            staff: 'GET /api/staff',
            contacts: 'GET /api/contacts/all',
            content: 'GET /api/content?section=',
            upload: 'POST /api/upload'
        }
    });
});

// ========== DATABASE CONNECTION ==========
mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/hotel_admin_db', {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => {
    console.log('✅ Connected to MongoDB: hotel_admin_db');
})
.catch(err => {
    console.error('❌ MongoDB connection error:', err);
});

// ========== ERROR HANDLER ==========
app.use((err, req, res, next) => {
    console.error('❌ Server Error:', err.stack);
    res.status(500).json({
        success: false,
        error: err.message || 'Something went wrong!'
    });
});

// ========== 404 HANDLER ==========
app.use((req, res, next) => {
    // Skip API routes
    if (req.path.startsWith('/api')) {
        return res.status(404).json({
            success: false,
            error: `Cannot ${req.method} ${req.path}`
        });
    }
    // Skip admin routes
    if (req.path.startsWith('/admin')) {
        return next();
    }
    // Send frontend index.html for other routes
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// ========== START SERVER ==========
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`\n${'='.repeat(55)}`);
    console.log(`✅ SERVER RUNNING ON PORT ${PORT}`);
    console.log(`${'='.repeat(55)}`);
    console.log(`\n🌐 WEBSITE:`);
    console.log(`   • Frontend: http://localhost:${PORT}`);
    console.log(`   • Admin Panel: http://localhost:${PORT}/admin`);
    console.log(`   • Uploads: http://localhost:${PORT}/uploads`);
    console.log(`\n${'='.repeat(55)}\n`);
});