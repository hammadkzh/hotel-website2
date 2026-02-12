// // ========== FRONTEND SCRIPT - SIMPLE WORKING VERSION ==========

// document.addEventListener('DOMContentLoaded', function() {
//     console.log('🏨 Hotel Website Loaded');
//     loadAllContent();
// });

// async function loadAllContent() {
//     try {
//         // Load hero section
//         await loadHero();
        
//         // Load about section  
//         await loadAbout();
        
//         // Load rooms
//         await loadRooms();
        
//         // Load gallery
//         await loadGallery();
        
//         console.log('✅ All content loaded');
//     } catch (error) {
//         console.error('❌ Content load error:', error);
//         showError('Failed to load some content. Please refresh.');
//     }
// }

// // ========== HERO SECTION ==========
// async function loadHero() {
//     try {
//         const response = await fetch('/api/content?section=hero');
//         if (!response.ok) return setDefaultHero();
        
//         const data = await response.json();
        
//         if (data.success && data.data && data.data.length > 0) {
//             const hero = data.data[0];
//             document.getElementById('hero-title').textContent = hero.title || 'Luxury Grand Hotel';
//             document.getElementById('hero-description').textContent = hero.description || 'Experience luxury and comfort';
//         } else {
//             setDefaultHero();
//         }
//     } catch (error) {
//         console.error('Hero error:', error);
//         setDefaultHero();
//     }
// }

// function setDefaultHero() {
//     document.getElementById('hero-title').textContent = 'Luxury Grand Hotel';
//     document.getElementById('hero-description').textContent = 'Experience luxury and comfort';
// }

// // ========== ABOUT SECTION ==========
// async function loadAbout() {
//     try {
//         const response = await fetch('/api/content?section=about');
//         if (!response.ok) return setDefaultAbout();
        
//         const data = await response.json();
        
//         if (data.success && data.data && data.data.length > 0) {
//             const about = data.data[0];
//             document.getElementById('about-title').textContent = about.title || 'About Our Hotel';
//             document.getElementById('about-description').textContent = about.description || 'Welcome to our luxurious hotel';
//         } else {
//             setDefaultAbout();
//         }
//     } catch (error) {
//         console.error('About error:', error);
//         setDefaultAbout();
//     }
// }

// function setDefaultAbout() {
//     document.getElementById('about-title').textContent = 'About Our Hotel';
//     document.getElementById('about-description').textContent = 'Welcome to our luxurious hotel';
// }

// // ========== ROOMS SECTION ==========
// async function loadRooms() {
//     const container = document.getElementById('room-container');
//     if (!container) return;
    
//     try {
//         // Show loading
//         container.innerHTML = '<div class="loading">Loading rooms...</div>';
        
//         console.log('Fetching rooms from API...');
//         const response = await fetch('/api/content?section=room');
        
//         if (!response.ok) {
//             throw new Error(`Server error: ${response.status}`);
//         }
        
//         const data = await response.json();
//         console.log('Rooms API response:', data);
        
//         if (data.success && data.data) {
//             if (data.data.length === 0) {
//                 container.innerHTML = `
//                     <div class="no-rooms" style="text-align:center; padding:40px; grid-column:1/-1;">
//                         <h3>No Rooms Available</h3>
//                         <p>Please check back later</p>
//                     </div>
//                 `;
//                 return;
//             }
            
//             // Clear container
//             container.innerHTML = '';
            
//             // Add room cards
//             data.data.forEach(room => {
//                 const roomCard = createRoomCard(room);
//                 container.appendChild(roomCard);
//             });
            
//         } else {
//             throw new Error(data.error || 'Failed to load rooms');
//         }
        
//     } catch (error) {
//         console.error('❌ Rooms load error:', error);
//         container.innerHTML = `
//             <div class="error" style="text-align:center; padding:30px; color:#e74c3c;">
//                 <h3>Error Loading Rooms</h3>
//                 <p>${error.message}</p>
//                 <button onclick="loadRooms()" style="background:#3498db; color:white; border:none; padding:10px 20px; border-radius:5px; margin-top:10px; cursor:pointer;">
//                     Try Again
//                 </button>
//             </div>
//         `;
//     }
// }

// function createRoomCard(room) {
//     // Get image URL
//     const imageUrl = getImageUrl(room);
    
//     // Create room card element
//     const roomCard = document.createElement('div');
//     roomCard.className = 'room-card';
//     roomCard.style.cssText = `
//         background: white;
//         border-radius: 8px;
//         overflow: hidden;
//         box-shadow: 0 2px 10px rgba(0,0,0,0.1);
//         transition: transform 0.3s;
//     `;
    
//     roomCard.innerHTML = `
//         <div style="height:200px; overflow:hidden;">
//             <img src="${imageUrl}" 
//                  alt="${room.title || 'Room'}" 
//                  style="width:100%; height:100%; object-fit:cover;"
//                  onerror="this.onerror=null; this.src='https://via.placeholder.com/400x300/3498db/ffffff?text=${encodeURIComponent(room.title || 'Room')}'">
//         </div>
//         <div style="padding:20px;">
//             <h3 style="margin:0 0 10px 0; color:#2c3e50;">${room.title || 'Room'}</h3>
//             <p style="color:#666; margin-bottom:15px;">${room.description || 'Luxury room with amenities'}</p>
//             <div style="color:#27ae60; font-weight:bold; font-size:1.1em;">$${room.price || 0} / night</div>
//         </div>
//     `;
    
//     // Add hover effect
//     roomCard.onmouseenter = () => roomCard.style.transform = 'translateY(-5px)';
//     roomCard.onmouseleave = () => roomCard.style.transform = 'translateY(0)';
    
//     return roomCard;
// }

// // ========== GALLERY SECTION ==========
// async function loadGallery() {
//     const container = document.getElementById('gallery-container');
//     if (!container) return;
    
//     try {
//         container.innerHTML = '<div class="loading">Loading gallery...</div>';
        
//         const response = await fetch('/api/content?section=gallery');
//         if (!response.ok) throw new Error(`Server error: ${response.status}`);
        
//         const data = await response.json();
        
//         if (data.success && data.data) {
//             if (data.data.length === 0) {
//                 container.innerHTML = '<div style="text-align:center; padding:20px; color:#666;">No gallery images yet</div>';
//                 return;
//             }
            
//             container.innerHTML = '';
            
//             data.data.forEach(item => {
//                 const imageUrl = getImageUrl(item);
                
//                 const galleryItem = document.createElement('div');
//                 galleryItem.className = 'gallery-item';
//                 galleryItem.style.cssText = `
//                     overflow: hidden;
//                     border-radius: 8px;
//                     box-shadow: 0 2px 5px rgba(0,0,0,0.1);
//                 `;
                
//                 galleryItem.innerHTML = `
//                     <img src="${imageUrl}" 
//                          alt="${item.title || 'Gallery'}" 
//                          style="width:100%; height:200px; object-fit:cover; display:block;"
//                          onerror="this.onerror=null; this.src='https://via.placeholder.com/300x200/9b59b6/ffffff?text=Gallery'">
//                 `;
                
//                 container.appendChild(galleryItem);
//             });
            
//         } else {
//             throw new Error(data.error || 'Failed to load gallery');
//         }
        
//     } catch (error) {
//         console.error('Gallery error:', error);
//         container.innerHTML = '<div style="text-align:center; padding:20px; color:#e74c3c;">Error loading gallery</div>';
//     }
// }

// // ========== HELPER FUNCTIONS ==========
// function getImageUrl(item) {
//     // Method 1: Use imageUrl virtual field
//     if (item.imageUrl) {
//         return item.imageUrl;
//     }
    
//     // Method 2: Use fullImageUrl virtual field  
//     if (item.fullImageUrl) {
//         return item.fullImageUrl;
//     }
    
//     // Method 3: Construct from image field
//     if (item.image) {
//         // Check if already full URL
//         if (item.image.startsWith('http') || item.image.startsWith('/uploads/')) {
//             return item.image;
//         }
//         // Check if has leading slash
//         if (item.image.startsWith('/')) {
//             return item.image;
//         }
//         // Add /uploads/ prefix
//         return '/uploads/' + item.image;
//     }
    
//     // Method 4: Placeholder
//     return 'https://via.placeholder.com/400x300/34495e/ffffff?text=Image';
// }

// function showError(message) {
//     // Create error message
//     const errorDiv = document.createElement('div');
//     errorDiv.style.cssText = `
//         position: fixed;
//         top: 20px;
//         right: 20px;
//         background: #e74c3c;
//         color: white;
//         padding: 15px 20px;
//         border-radius: 5px;
//         z-index: 1000;
//         box-shadow: 0 4px 6px rgba(0,0,0,0.1);
//     `;
    
//     errorDiv.innerHTML = `
//         <strong>Error:</strong> ${message}
//         <button onclick="this.parentElement.remove()" style="background:none; border:none; color:white; margin-left:10px; cursor:pointer;">×</button>
//     `;
    
//     document.body.appendChild(errorDiv);
    
//     // Auto-remove after 5 seconds
//     setTimeout(() => {
//         if (errorDiv.parentElement) {
//             errorDiv.remove();
//         }
//     }, 5000);
// }

// // ========== AUTO-REFRESH ==========
// // Refresh rooms every 60 seconds if page is visible
// setInterval(() => {
//     if (!document.hidden) {
//         loadRooms();
//         loadGallery();
//     }
// }, 60000);

// // ========== DEBUG FUNCTIONS ==========
// // For testing in browser console
// window.debugWebsite = async function() {
//     console.log('🔍 Debugging website...');
    
//     // Test API endpoints
//     const endpoints = [
//         '/api/content?section=room',
//         '/api/content?section=gallery',
//         '/api/upload/list'
//     ];
    
//     for (const url of endpoints) {
//         try {
//             console.log(`Testing: ${url}`);
//             const response = await fetch(url);
//             const data = await response.json();
//             console.log(`✅ ${url}:`, data);
//         } catch (error) {
//             console.log(`❌ ${url}: ${error.message}`);
//         }
//     }
    
//     // Test image URLs
//     const testImages = ['room2.jpg', 'image-1770382754242.jpg'];
//     testImages.forEach(img => {
//         const imgUrl = `/uploads/${img}`;
//         const testImg = new Image();
//         testImg.onload = () => console.log(`✅ Image loads: ${imgUrl}`);
//         testImg.onerror = () => console.log(`❌ Image fails: ${imgUrl}`);
//         testImg.src = imgUrl;
//     });
// };

// // Run debug on page load (optional)
// setTimeout(() => {
//     console.log('Website initialized. Type debugWebsite() in console to test.');
// }, 1000);




// ========== FRONTEND SCRIPT - COMPLETE WORKING VERSION ==========

document.addEventListener('DOMContentLoaded', function() {
    console.log('🏨 Hotel Website Loaded');
    
    // Initialize navbar scroll effect
    initNavbar();
    
    // Initialize back to top button
    initBackToTop();
    
    // Initialize mobile navigation
    initMobileNav();
    
    // Load all content
    loadAllContent();
});

// ========== INITIALIZATION FUNCTIONS ==========
function initNavbar() {
    window.addEventListener('scroll', function() {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

function initBackToTop() {
    const backToTop = document.getElementById('backToTop');
    window.addEventListener('scroll', function() {
        if (window.scrollY > 300) {
            backToTop.classList.add('active');
        } else {
            backToTop.classList.remove('active');
        }
    });
}

function initMobileNav() {
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.querySelector('.nav-links');
    
    if (navToggle) {
        navToggle.addEventListener('click', function() {
            navLinks.classList.toggle('active');
        });
    }
    
    // Close mobile menu when link clicked
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
        });
    });
}

// ========== MAIN CONTENT LOADER ==========
async function loadAllContent() {
    try {
        await loadHero();
        await loadAbout();
        await loadRooms();
        await loadGallery();
        console.log('✅ All content loaded successfully');
    } catch (error) {
        console.error('❌ Content load error:', error);
        showError('Failed to load some content. Please refresh.');
    }
}

// ========== HERO SECTION ==========
async function loadHero() {
    try {
        const heroTitle = document.getElementById('hero-title');
        const heroDesc = document.getElementById('hero-description');
        
        if (!heroTitle || !heroDesc) return;
        
        const response = await fetch('/api/content?section=hero');
        
        if (response.ok) {
            const data = await response.json();
            if (data.success && data.data && data.data.length > 0) {
                const hero = data.data[0];
                heroTitle.textContent = hero.title || 'Luxury Grand Hotel';
                heroDesc.textContent = hero.description || 'Experience luxury and comfort in the heart of the city';
            }
        }
    } catch (error) {
        console.error('Hero error:', error);
    }
}

// ========== ABOUT SECTION ==========
async function loadAbout() {
    try {
        const aboutTitle = document.getElementById('about-title');
        const aboutDesc = document.getElementById('about-description');
        
        if (!aboutTitle || !aboutDesc) return;
        
        const response = await fetch('/api/content?section=about');
        
        if (response.ok) {
            const data = await response.json();
            if (data.success && data.data && data.data.length > 0) {
                const about = data.data[0];
                aboutTitle.textContent = about.title || 'Where Luxury Meets Comfort';
                aboutDesc.textContent = about.description || 'Nestled in the heart of the city, Luxury Grand Hotel offers an unparalleled experience of elegance and sophistication.';
            }
        }
    } catch (error) {
        console.error('About error:', error);
    }
}

// ========== ROOMS SECTION ==========
async function loadRooms() {
    const container = document.getElementById('room-container');
    if (!container) return;
    
    try {
        container.innerHTML = `
            <div class="loading-spinner">
                <i class="fas fa-spinner fa-spin"></i>
                <p>Loading luxury rooms...</p>
            </div>
        `;
        
        const response = await fetch('/api/content?section=room');
        
        if (!response.ok) {
            showDefaultRooms();
            return;
        }
        
        const data = await response.json();
        
        if (data.success && data.data && data.data.length > 0) {
            container.innerHTML = '';
            
            data.data.forEach((room, index) => {
                const roomCard = createRoomCard(room, index);
                container.appendChild(roomCard);
            });
        } else {
            showDefaultRooms();
        }
        
    } catch (error) {
        console.error('Rooms error:', error);
        showDefaultRooms();
    }
}

function createRoomCard(room, index) {
    const roomCard = document.createElement('div');
    roomCard.className = 'room-card';
    roomCard.style.animationDelay = `${index * 0.1}s`;
    
    const imageUrl = getImageUrl(room) || 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=600';
    const title = room.title || 'Deluxe Room';
    const description = room.description || 'Luxurious room with premium amenities and beautiful views.';
    const price = room.price || 299;
    
    roomCard.innerHTML = `
        <div class="room-image">
            <img src="${imageUrl}" alt="${title}" 
                 onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=600'">
        </div>
        <div class="room-info">
            <h3>${title}</h3>
            <p>${description}</p>
            <div class="room-price">
                $${price} <small>/ night</small>
            </div>
        </div>
    `;
    
    return roomCard;
}

function showDefaultRooms() {
    const container = document.getElementById('room-container');
    if (!container) return;
    
    const defaultRooms = [
        {
            title: 'Royal King Suite',
            description: 'Experience ultimate luxury in our spacious Royal King Suite with panoramic city views.',
            price: 399,
            image: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=600'
        },
        {
            title: 'Executive Club Room',
            description: 'Designed for the modern traveler with complimentary club lounge access.',
            price: 299,
            image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600'
        },
        {
            title: 'Presidential Penthouse',
            description: 'Our crowning jewel with panoramic 360° views and dedicated butler service.',
            price: 899,
            image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=600'
        }
    ];
    
    container.innerHTML = '';
    
    defaultRooms.forEach((room, index) => {
        const roomCard = createRoomCard(room, index);
        container.appendChild(roomCard);
    });
}

// ========== GALLERY SECTION - COMPLETE ==========
async function loadGallery() {
    const container = document.getElementById('gallery-container');
    if (!container) return;
    
    try {
        container.innerHTML = `
            <div class="loading-spinner">
                <i class="fas fa-spinner fa-spin"></i>
                <p>Loading gallery...</p>
            </div>
        `;
        
        const response = await fetch('/api/content?section=gallery');
        
        if (!response.ok) {
            showDefaultGallery();
            return;
        }
        
        const data = await response.json();
        
        if (data.success && data.data && data.data.length > 0) {
            container.innerHTML = '';
            
            data.data.forEach((item, index) => {
                const imageUrl = getImageUrl(item) || 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=600';
                const title = item.title || 'Luxury Experience';
                
                const galleryItem = document.createElement('div');
                galleryItem.className = 'gallery-item';
                galleryItem.style.animationDelay = `${index * 0.1}s`;
                
                galleryItem.innerHTML = `
                    <img src="${imageUrl}" 
                         alt="${title}"
                         onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=600'">
                    <h4>${title}</h4>
                `;
                
                container.appendChild(galleryItem);
            });
        } else {
            showDefaultGallery();
        }
        
    } catch (error) {
        console.error('Gallery error:', error);
        showDefaultGallery();
    }
}

function showDefaultGallery() {
    const container = document.getElementById('gallery-container');
    if (!container) return;
    
    const galleryItems = [
        { title: 'Infinity Edge Pool', image: 'images/gallery-pool.jpg' },
        { title: 'Signature Fine Dining', image: 'images/gallery-restaurant.jpg' },
        { title: 'Serenity Spa', image: 'images/gallery-spa.jpg' },
        { title: 'Grand Lobby', image: 'images/gallery-lobby.jpg' },
        { title: 'Presidential Suite', image: 'images/gallery-suite.jpg' },
        { title: 'Fitness Center', image: 'images/gallery-gym.jpg' }
    ];
    
    container.innerHTML = '';
    
    galleryItems.forEach((item, index) => {
        const galleryItem = document.createElement('div');
        galleryItem.className = 'gallery-item';
        galleryItem.style.animationDelay = `${index * 0.1}s`;
        
        galleryItem.innerHTML = `
            <img src="${item.image}" 
                 alt="${item.title}"
                 onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=600'">
            <h4>${item.title}</h4>
        `;
        
        container.appendChild(galleryItem);
    });
}

// ========== HELPER FUNCTIONS ==========
function getImageUrl(item) {
    if (item.imageUrl) return item.imageUrl;
    if (item.fullImageUrl) return item.fullImageUrl;
    
    if (item.image) {
        if (item.image.startsWith('http') || item.image.startsWith('/uploads/')) {
            return item.image;
        }
        if (item.image.startsWith('/')) {
            return item.image;
        }
        return '/uploads/' + item.image;
    }
    
    return null;
}

function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #e74c3c;
        color: white;
        padding: 15px 20px;
        border-radius: 5px;
        z-index: 9999;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        display: flex;
        align-items: center;
        gap: 10px;
    `;
    
    errorDiv.innerHTML = `
        <i class="fas fa-exclamation-circle"></i>
        <span>${message}</span>
        <button onclick="this.parentElement.remove()" style="background:none; border:none; color:white; margin-left:10px; cursor:pointer;">×</button>
    `;
    
    document.body.appendChild(errorDiv);
    
    setTimeout(() => {
        if (errorDiv.parentElement) {
            errorDiv.remove();
        }
    }, 5000);
}

// ========== AUTO-REFRESH ==========
setInterval(() => {
    if (!document.hidden) {
        loadRooms();
        loadGallery();
    }
}, 60000);

// ========== DEBUG FUNCTIONS ==========
window.debugWebsite = function() {
    console.log('🔍 Debugging website...');
    console.log('✅ Hotel website is running!');
    console.log('📁 Gallery items:', document.querySelectorAll('.gallery-item').length);
    console.log('🏨 Rooms items:', document.querySelectorAll('.room-card').length);
};