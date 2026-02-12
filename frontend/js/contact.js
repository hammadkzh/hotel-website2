// class ContactForm {
//     constructor() {
//         this.form = document.getElementById('contactForm');
//         this.alertMessage = document.getElementById('alertMessage');
//         this.submitBtn = document.querySelector('.submit-btn');
//         this.submitText = document.getElementById('submitText');
//         this.spinner = document.getElementById('spinner');
        
//         // API endpoint - Change this to your backend URL
//         this.apiBaseURL = 'http://localhost:5000/api/contacts';
        
//         this.init();
//     }

//     init() {
//         this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        
//         // Real-time validation
//         this.setupValidation();
//     }

//     setupValidation() {
//         const inputs = this.form.querySelectorAll('input, textarea');
        
//         inputs.forEach(input => {
//             input.addEventListener('input', () => {
//                 this.validateField(input);
//             });
            
//             input.addEventListener('blur', () => {
//                 this.validateField(input);
//             });
//         });
//     }

//     validateField(field) {
//         const errorElement = document.getElementById(`${field.id}Error`);
//         let isValid = true;
//         let message = '';

//         // Clear previous error
//         errorElement.textContent = '';

//         // Required field validation
//         if (field.required && !field.value.trim()) {
//             isValid = false;
//             message = 'This field is required';
//         }

//         // Email validation
//         if (field.type === 'email' && field.value.trim()) {
//             const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//             if (!emailRegex.test(field.value.trim())) {
//                 isValid = false;
//                 message = 'Please enter a valid email address';
//             }
//         }

//         // Phone validation (optional)
//         if (field.id === 'phone' && field.value.trim()) {
//             const phoneRegex = /^[\+]?[0-9\s\-\(\)]+$/;
//             if (!phoneRegex.test(field.value.trim())) {
//                 isValid = false;
//                 message = 'Please enter a valid phone number';
//             }
//         }

//         if (!isValid) {
//             errorElement.textContent = message;
//             field.style.borderColor = '#e74c3c';
//         } else {
//             field.style.borderColor = '#2ecc71';
//         }

//         return isValid;
//     }

//     validateForm() {
//         const fields = ['name', 'email', 'subject', 'message'];
//         let isValid = true;

//         fields.forEach(fieldId => {
//             const field = document.getElementById(fieldId);
//             if (!this.validateField(field)) {
//                 isValid = false;
//             }
//         });

//         return isValid;
//     }

//     async handleSubmit(e) {
//         e.preventDefault();

//         // Validate form
//         if (!this.validateForm()) {
//             this.showAlert('Please fix the errors in the form.', 'error');
//             return;
//         }

//         // Prepare form data
//         const formData = {
//             name: document.getElementById('name').value.trim(),
//             email: document.getElementById('email').value.trim(),
//             phone: document.getElementById('phone').value.trim() || '',
//             subject: document.getElementById('subject').value.trim(),
//             message: document.getElementById('message').value.trim()
//         };

//         // Show loading state
//         this.setLoadingState(true);

//         try {
//             const response = await fetch(`${this.apiBaseURL}/submit`, {
//                 method: 'POST',
//                 headers: {
//                     'Content-Type': 'application/json',
//                 },
//                 body: JSON.stringify(formData)
//             });

//             const data = await response.json();

//             if (data.success) {
//                 this.showAlert('Message sent successfully! We will contact you soon.', 'success');
//                 this.form.reset();
                
//                 // Reset field borders
//                 const inputs = this.form.querySelectorAll('input, textarea');
//                 inputs.forEach(input => {
//                     input.style.borderColor = '#e0e0e0';
//                 });
//             } else {
//                 this.showAlert(data.message || 'Failed to send message. Please try again.', 'error');
//             }
//         } catch (error) {
//             console.error('Error:', error);
//             this.showAlert('Network error. Please check your connection and try again.', 'error');
//         } finally {
//             this.setLoadingState(false);
//         }
//     }

//     setLoadingState(isLoading) {
//         if (isLoading) {
//             this.submitBtn.disabled = true;
//             this.submitText.textContent = 'Sending...';
//             this.spinner.classList.remove('hidden');
//         } else {
//             this.submitBtn.disabled = false;
//             this.submitText.textContent = 'Send Message';
//             this.spinner.classList.add('hidden');
//         }
//     }

//     showAlert(message, type) {
//         this.alertMessage.textContent = message;
//         this.alertMessage.className = `alert ${type}`;
        
//         // Auto hide success messages after 5 seconds
//         if (type === 'success') {
//             setTimeout(() => {
//                 this.alertMessage.classList.remove('success');
//                 this.alertMessage.style.display = 'none';
//             }, 5000);
//         }
//     }
// }

// // Initialize when DOM is loaded
// document.addEventListener('DOMContentLoaded', () => {
//     new ContactForm();
// });