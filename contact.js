// Contact Page JavaScript

// DOM Elements
const contactForm = document.getElementById('contact-form');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const subjectInput = document.getElementById('subject');
const messageInput = document.getElementById('message');
const submitBtn = document.querySelector('.submit-btn');
const successMessage = document.getElementById('success-message');

// Error elements
const nameError = document.getElementById('name-error');
const emailError = document.getElementById('email-error');
const messageError = document.getElementById('message-error');

// Initialize contact page when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('contact.html')) {
        initializeContactPage();
    }
});

// Initialize the contact page
function initializeContactPage() {
    setupContactEventListeners();
}

// Set up contact page event listeners
function setupContactEventListeners() {
    if (contactForm) {
        contactForm.addEventListener('submit', handleFormSubmit);
    }
    
    // Real-time validation
    if (nameInput) {
        nameInput.addEventListener('blur', validateName);
        nameInput.addEventListener('input', clearError);
    }
    
    if (emailInput) {
        emailInput.addEventListener('blur', validateEmail);
        emailInput.addEventListener('input', clearError);
    }
    
    if (messageInput) {
        messageInput.addEventListener('blur', validateMessage);
        messageInput.addEventListener('input', clearError);
    }
}

// Handle form submission
async function handleFormSubmit(e) {
    e.preventDefault();
    
    // Validate all fields
    const isNameValid = validateName();
    const isEmailValid = validateEmail();
    const isMessageValid = validateMessage();
    
    if (!isNameValid || !isEmailValid || !isMessageValid) {
        return;
    }
    
    // Get form data
    const formData = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        subject: subjectInput.value.trim(),
        message: messageInput.value.trim(),
        timestamp: new Date().toISOString()
    };
    
    try {
        // Show loading state
        showSubmitLoading(true);
        
        // Simulate form submission (in a real app, this would send to a server)
        await simulateFormSubmission(formData);
        
        // Show success message
        showSuccessMessage();
        
        // Reset form
        resetForm();
        
        // Save to localStorage for demo purposes
        saveContactSubmission(formData);
        
    } catch (error) {
        console.error('Form submission error:', error);
        showFormError('Failed to send message. Please try again.');
    } finally {
        showSubmitLoading(false);
    }
}

// Simulate form submission (replace with actual API call)
function simulateFormSubmission(formData) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            // Simulate random success/failure for demo
            if (Math.random() > 0.1) { // 90% success rate
                resolve(formData);
            } else {
                reject(new Error('Simulated network error'));
            }
        }, 2000);
    });
}

// Validation functions
function validateName() {
    const name = nameInput.value.trim();
    const isValid = name.length >= 2;
    
    if (!isValid) {
        showFieldError(nameError, 'Name must be at least 2 characters long');
    } else {
        clearFieldError(nameError);
    }
    
    return isValid;
}

function validateEmail() {
    const email = emailInput.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const isValid = emailRegex.test(email);
    
    if (!isValid) {
        showFieldError(emailError, 'Please enter a valid email address');
    } else {
        clearFieldError(emailError);
    }
    
    return isValid;
}

function validateMessage() {
    const message = messageInput.value.trim();
    const isValid = message.length >= 10;
    
    if (!isValid) {
        showFieldError(messageError, 'Message must be at least 10 characters long');
    } else {
        clearFieldError(messageError);
    }
    
    return isValid;
}

// Error handling functions
function showFieldError(errorElement, message) {
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.classList.add('show');
    }
}

function clearFieldError(errorElement) {
    if (errorElement) {
        errorElement.classList.remove('show');
    }
}

function clearError(e) {
    const fieldName = e.target.name;
    let errorElement;
    
    switch (fieldName) {
        case 'name':
            errorElement = nameError;
            break;
        case 'email':
            errorElement = emailError;
            break;
        case 'message':
            errorElement = messageError;
            break;
    }
    
    if (errorElement) {
        clearFieldError(errorElement);
    }
}

function showFormError(message) {
    // Create a temporary error message
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message show';
    errorDiv.textContent = message;
    errorDiv.style.marginTop = '20px';
    errorDiv.style.textAlign = 'center';
    errorDiv.style.color = '#e53e3e';
    
    // Insert after the form
    contactForm.parentNode.insertBefore(errorDiv, contactForm.nextSibling);
    
    // Remove after 5 seconds
    setTimeout(() => {
        if (errorDiv.parentNode) {
            errorDiv.parentNode.removeChild(errorDiv);
        }
    }, 5000);
}

// Success message handling
function showSuccessMessage() {
    if (successMessage) {
        successMessage.style.display = 'block';
        
        // Hide after 5 seconds
        setTimeout(() => {
            successMessage.style.display = 'none';
        }, 5000);
    }
}

// Form reset
function resetForm() {
    if (contactForm) {
        contactForm.reset();
    }
    
    // Clear all errors
    clearFieldError(nameError);
    clearFieldError(emailError);
    clearFieldError(messageError);
}

// Loading state management
function showSubmitLoading(show) {
    if (submitBtn) {
        submitBtn.disabled = show;
        
        if (show) {
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        } else {
            submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
        }
    }
}

// Local storage functions (for demo purposes)
function saveContactSubmission(formData) {
    try {
        const submissions = JSON.parse(localStorage.getItem('contactSubmissions') || '[]');
        submissions.push(formData);
        
        // Keep only last 10 submissions
        if (submissions.length > 10) {
            submissions.splice(0, submissions.length - 10);
        }
        
        localStorage.setItem('contactSubmissions', JSON.stringify(submissions));
        console.log('Contact submission saved:', formData);
    } catch (error) {
        console.error('Failed to save contact submission:', error);
    }
}

// Get contact submissions (for admin purposes)
function getContactSubmissions() {
    try {
        return JSON.parse(localStorage.getItem('contactSubmissions') || '[]');
    } catch (error) {
        console.error('Failed to get contact submissions:', error);
        return [];
    }
}

// Form enhancement: Auto-resize textarea
if (messageInput) {
    messageInput.addEventListener('input', function() {
        this.style.height = 'auto';
        this.style.height = this.scrollHeight + 'px';
    });
}

// Form enhancement: Character counter for message
function addCharacterCounter() {
    if (messageInput) {
        const counter = document.createElement('div');
        counter.className = 'character-counter';
        counter.style.fontSize = '0.8rem';
        counter.style.color = 'var(--text-muted)';
        counter.style.textAlign = 'right';
        counter.style.marginTop = '5px';
        
        messageInput.parentNode.appendChild(counter);
        
        function updateCounter() {
            const length = messageInput.value.length;
            const maxLength = 500;
            counter.textContent = `${length}/${maxLength} characters`;
            
            if (length > maxLength * 0.9) {
                counter.style.color = '#e53e3e';
            } else {
                counter.style.color = 'var(--text-muted)';
            }
        }
        
        messageInput.addEventListener('input', updateCounter);
        updateCounter();
    }
}

// Initialize character counter when page loads
document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('contact.html')) {
        addCharacterCounter();
    }
});

// Export functions for potential use in other files
window.ContactForm = {
    validateName,
    validateEmail,
    validateMessage,
    saveContactSubmission,
    getContactSubmissions
};
