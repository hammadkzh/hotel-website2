// ========== GLOBAL VARIABLES ==========
const API_BASE_URL = 'http://localhost:5000/api';

// ========== DOM CONTENT LOADED ==========
document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ Admin Panel Initialized');
    
    // Initialize navigation
    initNavigation();
    
    // Initialize forms
    initForms();
    
    // Initialize modals
    initModals();
    
    // Initialize filters
    initFilters();
    
    // Load initial data
    loadDashboardStats();
    loadUsers();
    loadStaff();
    loadRooms();
    loadGallery();
    loadContactMessages();
    
    // Set last updated time
    updateLastUpdated();
    
    // Check server connection
    checkServerConnection();
});

// ========== NAVIGATION ==========
function initNavigation() {
    const menuLinks = document.querySelectorAll('.menu a');
    const sections = document.querySelectorAll('.section');
    
    function handleHashChange() {
        const hash = window.location.hash || '#dashboard';
        
        menuLinks.forEach(l => l.classList.remove('active'));
        sections.forEach(s => s.classList.remove('active'));
        
        const activeLink = document.querySelector(`.menu a[href="${hash}"]`);
        if (activeLink) activeLink.classList.add('active');
        
        const activeSection = document.querySelector(hash);
        if (activeSection) activeSection.classList.add('active');
        
        loadSectionData(hash.substring(1));
    }
    
    menuLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            window.location.hash = this.getAttribute('href');
        });
    });
    
    window.addEventListener('hashchange', handleHashChange);
    
    if (!window.location.hash) {
        window.location.hash = '#dashboard';
    } else {
        handleHashChange();
    }
}

function loadSectionData(section) {
    switch(section) {
        case 'users': loadUsers(); break;
        case 'staff': loadStaff(); break;
        case 'rooms': loadRooms(); break;
        case 'gallery': loadGallery(); break;
        case 'contacts': loadContactMessages(); break;
        case 'dashboard': loadDashboardStats(); break;
    }
}

// ========== SERVER CONNECTION ==========
async function checkServerConnection() {
    const statusEl = document.getElementById('server-status');
    try {
        const response = await fetch(`${API_BASE_URL}/health`);
        if (response.ok) {
            statusEl.className = 'status-online';
            statusEl.innerHTML = '● Server Connected';
        } else {
            throw new Error('Server not responding');
        }
    } catch (error) {
        statusEl.className = 'status-offline';
        statusEl.innerHTML = '● Server Disconnected';
        console.error('Server connection failed:', error);
    }
}

function updateLastUpdated() {
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    document.getElementById('last-updated').innerHTML = `<i class="fas fa-clock"></i> Last updated: ${dateStr}`;
}

// ========== DASHBOARD ==========
async function loadDashboardStats() {
    try {
        // Users count
        const usersRes = await fetch(`${API_BASE_URL}/users`);
        const usersData = await usersRes.json();
        if (usersData.success) {
            document.getElementById('dashboard-users').textContent = usersData.data.length;
        }
        
        // Staff count
        const staffRes = await fetch(`${API_BASE_URL}/staff`);
        const staffData = await staffRes.json();
        if (staffData.success) {
            document.getElementById('dashboard-staff').textContent = staffData.data.length;
        }
        
        // Rooms count
        const roomsRes = await fetch(`${API_BASE_URL}/content?section=room`);
        const roomsData = await roomsRes.json();
        if (roomsData.success) {
            document.getElementById('dashboard-rooms').textContent = roomsData.data.length;
        }
        
        // Messages count
        const contactsRes = await fetch(`${API_BASE_URL}/contacts/all`);
        const contactsData = await contactsRes.json();
        if (contactsData.success) {
            const unread = contactsData.data.filter(c => c.status === 'unread').length;
            document.getElementById('dashboard-messages').textContent = unread;
        }
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
    }
}

// ========== FORMS INITIALIZATION ==========
function initForms() {
    // Hero Form
    document.getElementById('hero-form')?.addEventListener('submit', async function(e) {
        e.preventDefault();
        await updateContent('hero', this);
    });
    
    // About Form
    document.getElementById('about-form')?.addEventListener('submit', async function(e) {
        e.preventDefault();
        await updateContent('about', this);
    });
    
    // Add Room Form
    document.getElementById('add-room-form')?.addEventListener('submit', async function(e) {
        e.preventDefault();
        await addRoom(this);
    });
    
    // Add Gallery Form
    document.getElementById('add-gallery-form')?.addEventListener('submit', async function(e) {
        e.preventDefault();
        await addGalleryImage(this);
    });
    
    // Add User Form
    document.getElementById('add-user-form')?.addEventListener('submit', async function(e) {
        e.preventDefault();
        await addUser(this);
    });
    
    // Edit User Form
    document.getElementById('edit-user-form')?.addEventListener('submit', async function(e) {
        e.preventDefault();
        await updateUser(this);
    });
    
    // Add Staff Form
    document.getElementById('add-staff-form')?.addEventListener('submit', async function(e) {
        e.preventDefault();
        await addStaff(this);
    });
    
    // Edit Staff Form
    document.getElementById('edit-staff-form')?.addEventListener('submit', async function(e) {
        e.preventDefault();
        await updateStaff(this);
    });
}

// ========== FILTERS INITIALIZATION ==========
function initFilters() {
    // User filters
    document.getElementById('user-status-filter')?.addEventListener('change', filterUsers);
    document.getElementById('user-search')?.addEventListener('input', filterUsers);
    
    // Staff filters
    document.getElementById('staff-status-filter')?.addEventListener('change', filterStaff);
    document.getElementById('staff-department-filter')?.addEventListener('change', filterStaff);
    document.getElementById('staff-search')?.addEventListener('input', filterStaff);
    
    // Contact filters
    document.getElementById('contact-status-filter')?.addEventListener('change', filterContacts);
    document.getElementById('contact-search')?.addEventListener('input', filterContacts);
    document.getElementById('refresh-contacts')?.addEventListener('click', loadContactMessages);
}

// ========== MODALS INITIALIZATION ==========
function initModals() {
    // Close modal buttons
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', function() {
            this.closest('.modal').classList.remove('active');
            document.body.style.overflow = 'auto';
        });
    });
    
    // Close modal on outside click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                this.classList.remove('active');
                document.body.style.overflow = 'auto';
            }
        });
    });
}

// ========== USER MANAGEMENT ==========
let allUsers = [];

async function loadUsers() {
    const container = document.getElementById('users-container');
    if (!container) return;
    
    container.innerHTML = '<tr><td colspan="8" class="loading">Loading users...</td></tr>';
    
    try {
        const response = await fetch(`${API_BASE_URL}/users`);
        const data = await response.json();
        
        if (data.success) {
            allUsers = data.data;
            renderUsers(allUsers);
        } else {
            container.innerHTML = '<tr><td colspan="8" class="error">Failed to load users</td></tr>';
        }
    } catch (error) {
        console.error('Error loading users:', error);
        container.innerHTML = '<tr><td colspan="8" class="error">Error loading users: ' + error.message + '</td></tr>';
    }
}

function renderUsers(users) {
    const container = document.getElementById('users-container');
    if (!container) return;
    
    if (users.length === 0) {
        container.innerHTML = `
            <tr>
                <td colspan="8" class="no-data">
                    <i class="fas fa-users"></i>
                    <p>No users found</p>
                </td>
            </tr>
        `;
        return;
    }
    
    let html = '';
    users.forEach((user, index) => {
        const date = new Date(user.createdAt).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
        
        html += `
            <tr>
                <td>${index + 1}</td>
                <td>${escapeHtml(user.name)}</td>
                <td>${escapeHtml(user.email)}</td>
                <td>${escapeHtml(user.phone)}</td>
                <td>${escapeHtml(user.city)}</td>
                <td>
                    <span class="status-badge ${user.status}">
                        ${user.status === 'active' ? 'Active' : 'Inactive'}
                    </span>
                </td>
                <td>${date}</td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn edit-btn" onclick="openEditUserModal('${user._id}')" title="Edit User">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="action-btn delete-btn" onclick="deleteUser('${user._id}')" title="Delete User">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    container.innerHTML = html;
}

function filterUsers() {
    const statusFilter = document.getElementById('user-status-filter')?.value || 'all';
    const searchTerm = document.getElementById('user-search')?.value.toLowerCase() || '';
    
    let filtered = allUsers;
    
    // Filter by status
    if (statusFilter !== 'all') {
        filtered = filtered.filter(user => user.status === statusFilter);
    }
    
    // Filter by search
    if (searchTerm) {
        filtered = filtered.filter(user => 
            user.name.toLowerCase().includes(searchTerm) ||
            user.email.toLowerCase().includes(searchTerm) ||
            user.phone.includes(searchTerm) ||
            user.city.toLowerCase().includes(searchTerm)
        );
    }
    
    renderUsers(filtered);
}

async function addUser(form) {
    const formData = new FormData(form);
    const userData = {
        name: formData.get('name'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        address: formData.get('address'),
        city: formData.get('city'),
        status: formData.get('status') || 'active'
    };
    
    // Validate
    if (!userData.name || !userData.email || !userData.phone || !userData.address || !userData.city) {
        showAlert('Please fill all required fields', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/users`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('User added successfully!', 'success');
            form.reset();
            loadUsers();
            loadDashboardStats();
            window.location.hash = '#users';
        } else {
            showAlert(data.error || 'Failed to add user', 'error');
        }
    } catch (error) {
        console.error('Error adding user:', error);
        showAlert('Error: ' + error.message, 'error');
    }
}

async function openEditUserModal(userId) {
    try {
        const response = await fetch(`${API_BASE_URL}/users/${userId}`);
        const data = await response.json();
        
        if (data.success) {
            const user = data.data;
            
            document.getElementById('edit-user-id').value = user._id;
            document.getElementById('edit-user-name').value = user.name;
            document.getElementById('edit-user-email').value = user.email;
            document.getElementById('edit-user-phone').value = user.phone;
            document.getElementById('edit-user-address').value = user.address;
            document.getElementById('edit-user-city').value = user.city;
            document.getElementById('edit-user-status').value = user.status;
            
            document.getElementById('edit-user-modal').classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    } catch (error) {
        console.error('Error loading user:', error);
        showAlert('Error loading user details', 'error');
    }
}

async function updateUser(form) {
    const formData = new FormData(form);
    const userId = formData.get('id');
    const userData = {
        name: formData.get('name'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        address: formData.get('address'),
        city: formData.get('city'),
        status: formData.get('status')
    };
    
    try {
        const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('User updated successfully!', 'success');
            document.getElementById('edit-user-modal').classList.remove('active');
            document.body.style.overflow = 'auto';
            loadUsers();
            loadDashboardStats();
        } else {
            showAlert(data.error || 'Failed to update user', 'error');
        }
    } catch (error) {
        console.error('Error updating user:', error);
        showAlert('Error: ' + error.message, 'error');
    }
}

async function deleteUser(userId) {
    if (!confirm('Are you sure you want to delete this user?')) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('User deleted successfully!', 'success');
            loadUsers();
            loadDashboardStats();
        } else {
            showAlert(data.error || 'Failed to delete user', 'error');
        }
    } catch (error) {
        console.error('Error deleting user:', error);
        showAlert('Error: ' + error.message, 'error');
    }
}

// ========== STAFF MANAGEMENT ==========
let allStaff = [];

async function loadStaff() {
    const container = document.getElementById('staff-container');
    if (!container) return;
    
    container.innerHTML = '<tr><td colspan="9" class="loading">Loading staff...</td></tr>';
    
    try {
        const response = await fetch(`${API_BASE_URL}/staff`);
        const data = await response.json();
        
        if (data.success) {
            allStaff = data.data;
            renderStaff(allStaff);
        } else {
            container.innerHTML = '<tr><td colspan="9" class="error">Failed to load staff</td></tr>';
        }
    } catch (error) {
        console.error('Error loading staff:', error);
        container.innerHTML = '<tr><td colspan="9" class="error">Error loading staff: ' + error.message + '</td></tr>';
    }
}

function renderStaff(staff) {
    const container = document.getElementById('staff-container');
    if (!container) return;
    
    if (staff.length === 0) {
        container.innerHTML = `
            <tr>
                <td colspan="9" class="no-data">
                    <i class="fas fa-user-tie"></i>
                    <p>No staff members found</p>
                </td>
            </tr>
        `;
        return;
    }
    
    let html = '';
    staff.forEach((member, index) => {
        html += `
            <tr>
                <td>${index + 1}</td>
                <td>${escapeHtml(member.name)}</td>
                <td>${escapeHtml(member.position)}</td>
                <td>${escapeHtml(member.department)}</td>
                <td>${escapeHtml(member.email)}</td>
                <td>${escapeHtml(member.phone)}</td>
                <td>$${member.salary?.toLocaleString() || 0}</td>
                <td>
                    <span class="status-badge ${member.status}">
                        ${member.status === 'active' ? 'Active' : 'Inactive'}
                    </span>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn edit-btn" onclick="openEditStaffModal('${member._id}')" title="Edit Staff">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="action-btn delete-btn" onclick="deleteStaff('${member._id}')" title="Delete Staff">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    container.innerHTML = html;
}

function filterStaff() {
    const statusFilter = document.getElementById('staff-status-filter')?.value || 'all';
    const deptFilter = document.getElementById('staff-department-filter')?.value || 'all';
    const searchTerm = document.getElementById('staff-search')?.value.toLowerCase() || '';
    
    let filtered = allStaff;
    
    // Filter by status
    if (statusFilter !== 'all') {
        filtered = filtered.filter(staff => staff.status === statusFilter);
    }
    
    // Filter by department
    if (deptFilter !== 'all') {
        filtered = filtered.filter(staff => staff.department === deptFilter);
    }
    
    // Filter by search
    if (searchTerm) {
        filtered = filtered.filter(staff => 
            staff.name.toLowerCase().includes(searchTerm) ||
            staff.email.toLowerCase().includes(searchTerm) ||
            staff.position.toLowerCase().includes(searchTerm) ||
            staff.department.toLowerCase().includes(searchTerm)
        );
    }
    
    renderStaff(filtered);
}

async function addStaff(form) {
    const formData = new FormData(form);
    
    const staffData = {
        name: formData.get('name'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        position: formData.get('position'),
        department: formData.get('department'),
        salary: parseFloat(formData.get('salary')),
        address: formData.get('address') || '',
        emergencyContact: formData.get('emergencyContact') || '',
        status: formData.get('status') || 'active'
    };
    
    // Validate
    if (!staffData.name || !staffData.email || !staffData.phone || !staffData.position || !staffData.department || !staffData.salary) {
        showAlert('Please fill all required fields', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/staff`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(staffData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('Staff added successfully!', 'success');
            form.reset();
            loadStaff();
            loadDashboardStats();
            window.location.hash = '#staff';
        } else {
            showAlert(data.error || 'Failed to add staff', 'error');
        }
    } catch (error) {
        console.error('Error adding staff:', error);
        showAlert('Error: ' + error.message, 'error');
    }
}

async function openEditStaffModal(staffId) {
    try {
        const response = await fetch(`${API_BASE_URL}/staff/${staffId}`);
        const data = await response.json();
        
        if (data.success) {
            const staff = data.data;
            
            document.getElementById('edit-staff-id').value = staff._id;
            document.getElementById('edit-staff-name').value = staff.name;
            document.getElementById('edit-staff-email').value = staff.email;
            document.getElementById('edit-staff-phone').value = staff.phone;
            document.getElementById('edit-staff-position').value = staff.position;
            document.getElementById('edit-staff-department').value = staff.department;
            document.getElementById('edit-staff-salary').value = staff.salary;
            document.getElementById('edit-staff-address').value = staff.address || '';
            document.getElementById('edit-staff-emergency').value = staff.emergencyContact || '';
            document.getElementById('edit-staff-status').value = staff.status;
            
            document.getElementById('edit-staff-modal').classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    } catch (error) {
        console.error('Error loading staff:', error);
        showAlert('Error loading staff details', 'error');
    }
}

async function updateStaff(form) {
    const formData = new FormData(form);
    const staffId = formData.get('id');
    
    const staffData = {
        name: formData.get('name'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        position: formData.get('position'),
        department: formData.get('department'),
        salary: parseFloat(formData.get('salary')),
        address: formData.get('address') || '',
        emergencyContact: formData.get('emergencyContact') || '',
        status: formData.get('status')
    };
    
    try {
        const response = await fetch(`${API_BASE_URL}/staff/${staffId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(staffData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('Staff updated successfully!', 'success');
            document.getElementById('edit-staff-modal').classList.remove('active');
            document.body.style.overflow = 'auto';
            loadStaff();
            loadDashboardStats();
        } else {
            showAlert(data.error || 'Failed to update staff', 'error');
        }
    } catch (error) {
        console.error('Error updating staff:', error);
        showAlert('Error: ' + error.message, 'error');
    }
}

async function deleteStaff(staffId) {
    if (!confirm('Are you sure you want to delete this staff member?')) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/staff/${staffId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('Staff deleted successfully!', 'success');
            loadStaff();
            loadDashboardStats();
        } else {
            showAlert(data.error || 'Failed to delete staff', 'error');
        }
    } catch (error) {
        console.error('Error deleting staff:', error);
        showAlert('Error: ' + error.message, 'error');
    }
}

// ========== ROOMS MANAGEMENT ==========
async function loadRooms() {
    const container = document.getElementById('rooms-container');
    if (!container) return;
    
    container.innerHTML = '<div class="loading">Loading rooms...</div>';
    
    try {
        const response = await fetch(`${API_BASE_URL}/content?section=room`);
        const data = await response.json();
        
        if (data.success && data.data) {
            container.innerHTML = '';
            
            if (data.data.length === 0) {
                container.innerHTML = '<div class="no-data">No rooms added yet. Add your first room!</div>';
                return;
            }
            
            data.data.forEach(room => {
                const imageUrl = room.imageUrl || (room.image ? `/uploads/${room.image}` : '/img/default-room.jpg');
                
                const roomItem = document.createElement('div');
                roomItem.className = 'item-card';
                roomItem.innerHTML = `
                    <div class="item-image">
                        <img src="${imageUrl}" alt="${room.title}" onerror="this.src='/img/default-room.jpg'">
                    </div>
                    <div class="item-details">
                        <h4>${escapeHtml(room.title)}</h4>
                        <p class="description">${escapeHtml(room.description || 'No description')}</p>
                        <p class="price"><strong>$${room.price || 0}</strong> / night</p>
                        <button class="delete-btn" onclick="deleteRoom('${room._id}')">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                `;
                container.appendChild(roomItem);
            });
        }
    } catch (error) {
        console.error('Error loading rooms:', error);
        container.innerHTML = '<div class="error">Error loading rooms</div>';
    }
}

async function addRoom(form) {
    const formData = new FormData(form);
    
    const title = formData.get('title');
    const description = formData.get('description');
    const price = parseFloat(formData.get('price'));
    const imageFile = formData.get('image');
    
    if (!title || !price || !imageFile?.size) {
        showAlert('Please fill all required fields and select an image', 'error');
        return;
    }
    
    try {
        const uploadData = new FormData();
        uploadData.append('image', imageFile);
        uploadData.append('section', 'room');
        uploadData.append('title', title);
        uploadData.append('description', description || '');
        uploadData.append('price', price);
        
        const response = await fetch(`${API_BASE_URL}/upload`, {
            method: 'POST',
            body: uploadData
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('Room added successfully!', 'success');
            form.reset();
            loadRooms();
            loadDashboardStats();
        } else {
            showAlert(data.error || 'Failed to add room', 'error');
        }
    } catch (error) {
        console.error('Error adding room:', error);
        showAlert('Error: ' + error.message, 'error');
    }
}

async function deleteRoom(id) {
    if (!confirm('Are you sure you want to delete this room?')) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/content/${id}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('Room deleted successfully!', 'success');
            loadRooms();
            loadDashboardStats();
        }
    } catch (error) {
        console.error('Error deleting room:', error);
        showAlert('Error: ' + error.message, 'error');
    }
}

// ========== GALLERY MANAGEMENT ==========
async function loadGallery() {
    const container = document.getElementById('gallery-container');
    if (!container) return;
    
    container.innerHTML = '<div class="loading">Loading gallery...</div>';
    
    try {
        const response = await fetch(`${API_BASE_URL}/content?section=gallery`);
        const data = await response.json();
        
        if (data.success && data.data) {
            container.innerHTML = '';
            
            if (data.data.length === 0) {
                container.innerHTML = '<div class="no-data">No gallery images yet. Add your first image!</div>';
                return;
            }
            
            data.data.forEach(item => {
                const imageUrl = item.imageUrl || (item.image ? `/uploads/${item.image}` : '/img/default-image.jpg');
                
                const galleryItem = document.createElement('div');
                galleryItem.className = 'item-card';
                galleryItem.innerHTML = `
                    <div class="item-image">
                        <img src="${imageUrl}" alt="${item.title}" onerror="this.src='/img/default-image.jpg'">
                    </div>
                    <div class="item-details">
                        <h4>${escapeHtml(item.title || 'Untitled')}</h4>
                        <button class="delete-btn" onclick="deleteGalleryItem('${item._id}')">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                `;
                container.appendChild(galleryItem);
            });
        }
    } catch (error) {
        console.error('Error loading gallery:', error);
        container.innerHTML = '<div class="error">Error loading gallery</div>';
    }
}

async function addGalleryImage(form) {
    const formData = new FormData(form);
    
    const title = formData.get('title');
    const imageFile = formData.get('image');
    
    if (!title || !imageFile?.size) {
        showAlert('Please enter title and select an image', 'error');
        return;
    }
    
    try {
        const uploadData = new FormData();
        uploadData.append('image', imageFile);
        uploadData.append('section', 'gallery');
        uploadData.append('title', title);
        
        const response = await fetch(`${API_BASE_URL}/upload`, {
            method: 'POST',
            body: uploadData
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('Image added to gallery successfully!', 'success');
            form.reset();
            loadGallery();
        } else {
            showAlert(data.error || 'Failed to add image', 'error');
        }
    } catch (error) {
        console.error('Error adding image:', error);
        showAlert('Error: ' + error.message, 'error');
    }
}

async function deleteGalleryItem(id) {
    if (!confirm('Are you sure you want to delete this image?')) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/content/${id}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('Image deleted successfully!', 'success');
            loadGallery();
        }
    } catch (error) {
        console.error('Error deleting image:', error);
        showAlert('Error: ' + error.message, 'error');
    }
}

// ========== CONTENT MANAGEMENT (Hero/About) ==========
async function updateContent(section, form) {
    const formData = new FormData(form);
    const imageFile = formData.get('image');
    
    let contentData = {
        section: section,
        title: formData.get('title') || '',
        description: formData.get('description') || ''
    };
    
    try {
        // Upload image if provided
        if (imageFile && imageFile.size > 0) {
            const uploadData = new FormData();
            uploadData.append('image', imageFile);
            uploadData.append('section', section);
            uploadData.append('title', contentData.title);
            
            const uploadRes = await fetch(`${API_BASE_URL}/upload`, {
                method: 'POST',
                body: uploadData
            });
            
            const uploadData_json = await uploadRes.json();
            
            if (uploadData_json.success) {
                contentData.image = uploadData_json.content.image;
                contentData.imageUrl = uploadData_json.content.imageUrl;
            }
        }
        
        // Check if content exists
        const checkRes = await fetch(`${API_BASE_URL}/content?section=${section}`);
        const checkData = await checkRes.json();
        
        let method = 'POST';
        let url = `${API_BASE_URL}/content`;
        
        if (checkData.success && checkData.data && checkData.data.length > 0) {
            method = 'PUT';
            url = `${API_BASE_URL}/content/${checkData.data[0]._id}`;
        }
        
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(contentData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert(`${section.charAt(0).toUpperCase() + section.slice(1)} section updated successfully!`, 'success');
        } else {
            showAlert(data.error || 'Update failed', 'error');
        }
    } catch (error) {
        console.error('Error updating content:', error);
        showAlert('Error: ' + error.message, 'error');
    }
}

// ========== CONTACT MESSAGES MANAGEMENT ==========
let allContacts = [];
let currentMessageId = null;

async function loadContactMessages() {
    const container = document.getElementById('contacts-container');
    if (!container) return;
    
    container.innerHTML = '<tr><td colspan="7" class="loading">Loading messages...</td></tr>';
    
    try {
        const response = await fetch(`${API_BASE_URL}/contacts/all`);
        const data = await response.json();
        
        if (data.success) {
            allContacts = data.data;
            updateContactStats();
            renderContacts(allContacts);
        }
    } catch (error) {
        console.error('Error loading contacts:', error);
        container.innerHTML = '<tr><td colspan="7" class="error">Error loading messages</td></tr>';
    }
}

function updateContactStats() {
    const total = allContacts.length;
    const unread = allContacts.filter(c => c.status === 'unread').length;
    const read = allContacts.filter(c => c.status === 'read').length;
    const replied = allContacts.filter(c => c.status === 'replied').length;
    
    document.getElementById('total-contacts').textContent = total;
    document.getElementById('unread-contacts').textContent = unread;
    document.getElementById('read-contacts').textContent = read;
    document.getElementById('replied-contacts').textContent = replied;
}

function renderContacts(contacts) {
    const container = document.getElementById('contacts-container');
    if (!container) return;
    
    if (contacts.length === 0) {
        container.innerHTML = `
            <tr>
                <td colspan="7" class="no-data">
                    <i class="fas fa-envelope-open-text"></i>
                    <p>No contact messages</p>
                </td>
            </tr>
        `;
        return;
    }
    
    let html = '';
    contacts.forEach((msg, index) => {
        const date = new Date(msg.createdAt).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        html += `
            <tr class="${msg.status === 'unread' ? 'unread-row' : ''}">
                <td>${index + 1}</td>
                <td>${escapeHtml(msg.name)}</td>
                <td>${escapeHtml(msg.email)}</td>
                <td>${escapeHtml(msg.subject)}</td>
                <td>
                    <span class="status-badge ${msg.status}">
                        ${msg.status.charAt(0).toUpperCase() + msg.status.slice(1)}
                    </span>
                </td>
                <td>${date}</td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn view-btn" onclick="viewMessage('${msg._id}')" title="View Message">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="action-btn delete-btn" onclick="deleteMessage('${msg._id}')" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    container.innerHTML = html;
}

function filterContacts() {
    const statusFilter = document.getElementById('contact-status-filter')?.value || 'all';
    const searchTerm = document.getElementById('contact-search')?.value.toLowerCase() || '';
    
    let filtered = allContacts;
    
    if (statusFilter !== 'all') {
        filtered = filtered.filter(msg => msg.status === statusFilter);
    }
    
    if (searchTerm) {
        filtered = filtered.filter(msg => 
            msg.name.toLowerCase().includes(searchTerm) ||
            msg.email.toLowerCase().includes(searchTerm) ||
            msg.subject.toLowerCase().includes(searchTerm) ||
            msg.message.toLowerCase().includes(searchTerm)
        );
    }
    
    renderContacts(filtered);
}

async function viewMessage(id) {
    const message = allContacts.find(m => m._id === id);
    if (!message) return;
    
    currentMessageId = id;
    
    const date = new Date(message.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    document.getElementById('detail-name').textContent = escapeHtml(message.name);
    document.getElementById('detail-email').textContent = escapeHtml(message.email);
    document.getElementById('detail-phone').textContent = escapeHtml(message.phone || 'N/A');
    document.getElementById('detail-subject').textContent = escapeHtml(message.subject);
    document.getElementById('detail-message').textContent = escapeHtml(message.message);
    document.getElementById('detail-date').textContent = date;
    
    const statusBadge = document.getElementById('detail-status');
    statusBadge.textContent = message.status.charAt(0).toUpperCase() + message.status.slice(1);
    statusBadge.className = `status-badge ${message.status}`;
    
    const replyBtn = document.getElementById('reply-email-btn');
    replyBtn.href = `mailto:${message.email}?subject=Re: ${encodeURIComponent(message.subject)}`;
    
    const markReadBtn = document.getElementById('mark-as-read-btn');
    markReadBtn.style.display = message.status === 'unread' ? 'inline-flex' : 'none';
    
    document.getElementById('message-detail-modal').classList.add('active');
    document.body.style.overflow = 'hidden';
    
    // Mark as read if unread
    if (message.status === 'unread') {
        await updateMessageStatus(id, 'read');
        loadContactMessages();
    }
}

async function updateMessageStatus(id, status) {
    try {
        const response = await fetch(`${API_BASE_URL}/contacts/${id}/status`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
        
        return await response.json();
    } catch (error) {
        console.error('Error updating message status:', error);
        return { success: false };
    }
}

// Message action buttons
document.addEventListener('click', async function(e) {
    if (e.target.id === 'mark-as-read-btn' || e.target.closest('#mark-as-read-btn')) {
        if (currentMessageId) {
            await updateMessageStatus(currentMessageId, 'read');
            showAlert('Message marked as read', 'success');
            document.getElementById('message-detail-modal').classList.remove('active');
            document.body.style.overflow = 'auto';
            loadContactMessages();
        }
    }
    
    if (e.target.id === 'mark-as-replied-btn' || e.target.closest('#mark-as-replied-btn')) {
        if (currentMessageId) {
            await updateMessageStatus(currentMessageId, 'replied');
            showAlert('Message marked as replied', 'success');
            document.getElementById('message-detail-modal').classList.remove('active');
            document.body.style.overflow = 'auto';
            loadContactMessages();
        }
    }
    
    if (e.target.id === 'delete-message-btn' || e.target.closest('#delete-message-btn')) {
        if (currentMessageId) {
            await deleteMessage(currentMessageId);
        }
    }
});

async function deleteMessage(id) {
    if (!confirm('Are you sure you want to delete this message?')) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/contacts/${id}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('Message deleted successfully!', 'success');
            document.getElementById('message-detail-modal').classList.remove('active');
            document.body.style.overflow = 'auto';
            loadContactMessages();
            loadDashboardStats();
        }
    } catch (error) {
        console.error('Error deleting message:', error);
        showAlert('Error: ' + error.message, 'error');
    }
}

// ========== UTILITY FUNCTIONS ==========
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showAlert(message, type = 'info') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
        <button class="alert-close"><i class="fas fa-times"></i></button>
    `;
    
    const container = document.querySelector('.main-content');
    container.insertBefore(alertDiv, container.firstChild);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.remove();
        }
    }, 5000);
    
    // Close button
    alertDiv.querySelector('.alert-close').addEventListener('click', () => {
        alertDiv.remove();
    });
}

// Make functions globally available
window.loadUsers = loadUsers;
window.loadStaff = loadStaff;
window.loadRooms = loadRooms;
window.loadGallery = loadGallery;
window.loadContactMessages = loadContactMessages;
window.openEditUserModal = openEditUserModal;
window.openEditStaffModal = openEditStaffModal;
window.deleteUser = deleteUser;
window.deleteStaff = deleteStaff;
window.deleteRoom = deleteRoom;
window.deleteGalleryItem = deleteGalleryItem;
window.viewMessage = viewMessage;
window.deleteMessage = deleteMessage;
window.filterUsers = filterUsers;
window.filterStaff = filterStaff;
window.filterContacts = filterContacts;