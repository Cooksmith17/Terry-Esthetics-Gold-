// Terry Esthetics - Main JavaScript File

// EmailJS Configuration
// IMPORTANT: Replace these with your actual EmailJS credentials
// Visit https://www.emailjs.com/ to get your credentials
const EMAILJS_CONFIG = {
    serviceID: 'your_service_id_here', // Replace with your EmailJS service ID
    templateID: 'your_template_id_here', // Replace with your EmailJS template ID  
    publicKey: 'your_public_key_here' // Replace with your EmailJS public key
};

// Initialize EmailJS
(function() {
    // Check if EmailJS is loaded
    if (typeof emailjs !== 'undefined') {
        // Check if configuration is valid
        if (EMAILJS_CONFIG.publicKey === 'your_public_key_here' || 
            EMAILJS_CONFIG.serviceID === 'your_service_id_here' || 
            EMAILJS_CONFIG.templateID === 'your_template_id_here') {
            console.warn('⚠️ EmailJS configuration not set up properly. Please update EMAILJS_CONFIG with your actual credentials.');
            console.warn('📝 Visit https://www.emailjs.com/ to get your credentials.');
        } else {
            emailjs.init(EMAILJS_CONFIG.publicKey);
            console.log('✅ EmailJS initialized successfully');
        }
    } else {
        console.warn('❌ EmailJS library not loaded. Contact forms will not work.');
    }
})();

// Global cart manager instance
let cartManager;

// Cart Management System
class CartManager {
    constructor() {
        this.cart = this.loadCart();
        this.updateCartDisplay();
        this.initializeCartEventListeners();
    }

    loadCart() {
        const stored = localStorage.getItem('terryEstheticsCart');
        return stored ? JSON.parse(stored) : [];
    }

    saveCart() {
        localStorage.setItem('terryEstheticsCart', JSON.stringify(this.cart));
        this.updateCartDisplay();
    }

    addToCart(item) {
        const existingItemIndex = this.cart.findIndex(cartItem => 
            cartItem.title === item.title
        );

        if (existingItemIndex > -1) {
            this.cart[existingItemIndex].quantity += 1;
        } else {
            this.cart.push({
                id: Date.now() + Math.random(),
                title: item.title,
                category: item.category || 'General',
                image: item.image || 'assets/images/placeholder.jpg',
                description: item.description || '',
                quantity: 1,
                addedAt: new Date().toISOString()
            });
        }

        this.saveCart();
        this.updateCartDisplay();
        showToast('success', `${item.title} added to cart!`);
    }

    removeFromCart(itemId) {
        const item = this.cart.find(cartItem => cartItem.id == itemId);
        this.cart = this.cart.filter(cartItem => cartItem.id != itemId);
        this.saveCart();
        this.updateCartDisplay();
        this.renderCartModal();
        
        if (item) {
            showToast('info', `${item.title} removed from cart`);
        }
    }

    updateQuantity(itemId, newQuantity) {
        const item = this.cart.find(cartItem => cartItem.id == itemId);
        if (item) {
            if (newQuantity <= 0) {
                this.removeFromCart(itemId);
            } else {
                item.quantity = newQuantity;
                this.saveCart();
                this.updateCartDisplay();
                this.renderCartModal();
            }
        }
    }

    clearCart() {
        this.cart = [];
        this.saveCart();
        this.updateCartDisplay();
        this.renderCartModal();
        showToast('info', 'Cart cleared');
    }

    getTotalItems() {
        return this.cart.reduce((total, item) => total + item.quantity, 0);
    }

    updateCartDisplay() {
        const totalItems = this.getTotalItems();
        
        // Update cart counters
        const cartCounters = document.querySelectorAll('.cart-count, .cart-count-mobile');
        cartCounters.forEach(counter => {
            counter.textContent = totalItems;
            counter.style.display = totalItems > 0 ? 'flex' : 'none';
        });

        // Show/hide cart icon badge
        const cartIcons = document.querySelectorAll('.cart-icon-nav .cart-count');
        cartIcons.forEach(icon => {
            icon.style.opacity = totalItems > 0 ? '1' : '0';
        });
    }

    initializeCartEventListeners() {
        // Cart modal functionality
        this.initCartModal();
    }

    initCartModal() {
        // Create cart modal if it doesn't exist
        if (!document.getElementById('cart-modal')) {
            this.createCartModal();
        }

        // Cart icon click handler
        document.addEventListener('click', (e) => {
            if (e.target.closest('.cart-icon-nav')) {
                e.preventDefault();
                this.showCartModal();
            }
        });
    }

    createCartModal() {
        const modal = document.createElement('div');
        modal.id = 'cart-modal';
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 z-50 hidden';
        modal.innerHTML = `
            <div class="flex items-center justify-center min-h-screen p-4">
                <div class="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
                    <div class="p-6 border-b border-gray-200">
                        <div class="flex items-center justify-between">
                            <h3 class="text-xl font-bold text-gray-800">Shopping Cart</h3>
                            <button onclick="cartManager.hideCartModal()" class="text-gray-500 hover:text-gray-700">
                                <i class="fas fa-times text-xl"></i>
                            </button>
                        </div>
                    </div>
                    <div class="p-6 overflow-y-auto max-h-96">
                        <div id="modal-cart-items">
                            <!-- Cart items will be inserted here -->
                        </div>
                    </div>
                    <div class="p-6 border-t border-gray-200 bg-gray-50">
                        <div class="flex items-center justify-between mb-4">
                            <span class="font-semibold">Total Items:</span>
                            <span id="modal-total-items" class="font-bold text-pink-500">0</span>
                        </div>
                        <div class="grid grid-cols-2 gap-4">
                            <button onclick="cartManager.hideCartModal()" class="bg-gray-200 hover:bg-gray-300 text-gray-700 py-2 px-4 rounded-lg font-medium transition-colors">
                                Continue Shopping
                            </button>
                            <button onclick="cartManager.proceedToInquiry()" class="bg-pink-500 hover:bg-pink-600 text-white py-2 px-4 rounded-lg font-medium transition-colors">
                                Submit Inquiry
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    showCartModal() {
        const modal = document.getElementById('cart-modal');
        if (modal) {
            this.renderCartModal();
            modal.classList.remove('hidden');
        }
    }

    hideCartModal() {
        const modal = document.getElementById('cart-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
    }

    renderCartModal() {
        const cartItemsDiv = document.getElementById('modal-cart-items');
        const totalItemsSpan = document.getElementById('modal-total-items');

        if (this.cart.length === 0) {
            cartItemsDiv.innerHTML = `
                <div class="text-center py-8">
                    <i class="fas fa-shopping-cart text-gray-300 text-4xl mb-4"></i>
                    <p class="text-gray-500">Your cart is empty</p>
                </div>
            `;
        } else {
            cartItemsDiv.innerHTML = this.cart.map(item => `
                <div class="flex items-center space-x-4 p-4 border-b border-gray-100 last:border-b-0">
                    <img src="${item.image}" alt="${item.title}" class="w-12 h-12 object-cover rounded-lg">
                    <div class="flex-1">
                        <h4 class="font-medium text-gray-800 text-sm">${item.title}</h4>
                        <p class="text-xs text-gray-500">${item.category}</p>
                    </div>
                    <div class="flex items-center space-x-2">
                        <button onclick="cartManager.updateQuantity(${item.id}, ${item.quantity - 1})" 
                                class="w-6 h-6 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center">
                            <i class="fas fa-minus text-xs"></i>
                        </button>
                        <span class="w-6 text-center text-sm font-medium">${item.quantity}</span>
                        <button onclick="cartManager.updateQuantity(${item.id}, ${item.quantity + 1})" 
                                class="w-6 h-6 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center">
                            <i class="fas fa-plus text-xs"></i>
                        </button>
                        <button onclick="cartManager.removeFromCart(${item.id})" 
                                class="w-6 h-6 rounded-full bg-red-100 hover:bg-red-200 text-red-600 flex items-center justify-center ml-2">
                            <i class="fas fa-trash text-xs"></i>
                        </button>
                    </div>
                </div>
            `).join('');
        }

        if (totalItemsSpan) {
            totalItemsSpan.textContent = this.getTotalItems();
        }
    }

    proceedToInquiry() {
        if (this.cart.length === 0) {
            showToast('error', 'Your cart is empty. Add some items first!');
            return;
        }

        // Hide modal and show inquiry form
        this.hideCartModal();
        this.showInquiryForm();
    }

    showInquiryForm() {
        // Create and show inquiry modal
        if (!document.getElementById('inquiry-modal')) {
            this.createInquiryModal();
        }
        document.getElementById('inquiry-modal').classList.remove('hidden');
    }

    createInquiryModal() {
        const modal = document.createElement('div');
        modal.id = 'inquiry-modal';
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 z-50 hidden';
        modal.innerHTML = `
            <div class="flex items-center justify-center min-h-screen p-4">
                <div class="bg-white rounded-2xl max-w-md w-full">
                    <div class="p-6">
                        <div class="flex items-center justify-between mb-6">
                            <h3 class="text-xl font-bold text-gray-800">Submit Your Inquiry</h3>
                            <button onclick="cartManager.hideInquiryForm()" class="text-gray-500 hover:text-gray-700">
                                <i class="fas fa-times text-xl"></i>
                            </button>
                        </div>
                        
                        <form id="inquiry-form" class="space-y-4">
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-2">Your Name *</label>
                                <input type="text" name="customer_name" required class="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-pink-500 focus:border-transparent">
                            </div>
                            
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-2">Email Address *</label>
                                <input type="email" name="customer_email" required class="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-pink-500 focus:border-transparent">
                            </div>
                            
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                                <input type="tel" name="customer_phone" class="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-pink-500 focus:border-transparent">
                            </div>
                            
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-2">Special Requests</label>
                                <textarea name="special_requests" rows="3" class="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-pink-500 focus:border-transparent" placeholder="Any customization requests..."></textarea>
                            </div>
                            
                            <div class="border-t pt-4">
                                <div class="flex justify-between items-center mb-4">
                                    <span class="text-gray-600">Total Items:</span>
                                    <span class="font-semibold" id="inquiry-total-items">${this.getTotalItems()}</span>
                                </div>
                            </div>
                            
                            <button type="submit" class="w-full bg-pink-500 hover:bg-pink-600 text-white py-3 px-6 rounded-lg font-semibold transition-colors">
                                <i class="fas fa-paper-plane mr-2"></i>Submit Inquiry
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        // Add form submission handler
        document.getElementById('inquiry-form').addEventListener('submit', (e) => {
            this.handleInquirySubmission(e);
        });
    }

    hideInquiryForm() {
        const modal = document.getElementById('inquiry-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
    }

    async handleInquirySubmission(e) {
        e.preventDefault();

        if (this.cart.length === 0) {
            showToast('error', 'Your cart is empty!');
            return;
        }

        const form = e.target;
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;

        submitBtn.innerHTML = '<span class="loading"></span> Sending...';
        submitBtn.disabled = true;

        try {
            const formData = new FormData(form);
            const cartData = this.prepareCartDataForEmail();
            
            const templateParams = {
                customer_name: formData.get('customer_name'),
                customer_email: formData.get('customer_email'),
                customer_phone: formData.get('customer_phone') || 'Not provided',
                special_requests: formData.get('special_requests') || 'None',
                cart_items: cartData.itemsList,
                total_items: cartData.totalItems,
                inquiry_date: new Date().toLocaleDateString(),
                inquiry_time: new Date().toLocaleTimeString()
            };

            if (typeof emailjs !== 'undefined') {
                await emailjs.send(
                    EMAILJS_CONFIG.serviceID, 
                    EMAILJS_CONFIG.templateID, 
                    templateParams
                );

                showToast('success', 'Inquiry sent successfully! We\'ll get back to you soon.');
                this.clearCart();
                this.hideInquiryForm();
                form.reset();

            } else {
                throw new Error('EmailJS not available');
            }

        } catch (error) {
            console.error('Error sending inquiry:', error);
            
            // Provide specific error messages based on the issue
            let errorMessage = 'Error sending inquiry. Please try again.';
            
            if (EMAILJS_CONFIG.publicKey === 'your_public_key_here' || 
                EMAILJS_CONFIG.serviceID === 'your_service_id_here' || 
                EMAILJS_CONFIG.templateID === 'your_template_id_here') {
                errorMessage = 'Email service not configured. Please contact us directly at terrysestheticszw@gmail.com';
            } else if (typeof emailjs === 'undefined') {
                errorMessage = 'Email service unavailable. Please contact us directly at terrysestheticszw@gmail.com';
            } else if (error.text) {
                // EmailJS specific error
                errorMessage = 'Unable to send inquiry at the moment. Please try again or contact us directly.';
            }
            
            showToast('error', errorMessage);
        } finally {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }

    prepareCartDataForEmail() {
        const itemsList = this.cart.map(item => 
            `• ${item.title} (${item.category}) - Quantity: ${item.quantity}`
        ).join('\n');

        return {
            itemsList,
            totalItems: this.getTotalItems()
        };
    }
}

// DOM Content Loaded Event
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    cartManager = new CartManager();
});

// Initialize Application
function initializeApp() {
    initMobileMenu();
    initContactForm();
    initNewsletterForm();
    initProductFilters();
    initScrollAnimations();
    initSmoothScrolling();
    initQuickViewButtons();
    initModernInteractions();
    initCursorEffects();
}

// Mobile Menu Functionality
function initMobileMenu() {
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const mobileMenu = document.querySelector('.mobile-menu');
    
    console.log('Initializing mobile menu...', { mobileMenuBtn, mobileMenu });

    if (mobileMenuBtn && mobileMenu) {
        let isMenuOpen = false;
        
        mobileMenuBtn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            console.log('Mobile menu toggle clicked, current state:', isMenuOpen);
            
            if (isMenuOpen) {
                closeMobileMenu();
            } else {
                openMobileMenu();
            }
        });
        
        // Close mobile menu when clicking outside
        document.addEventListener('click', function(e) {
            if (isMenuOpen && !mobileMenuBtn.contains(e.target) && !mobileMenu.contains(e.target)) {
                closeMobileMenu();
            }
        });
        
        // Close mobile menu when clicking on navigation links
        const mobileNavLinks = mobileMenu.querySelectorAll('a');
        mobileNavLinks.forEach(link => {
            link.addEventListener('click', closeMobileMenu);
        });
        
        // Close mobile menu on window resize
        window.addEventListener('resize', function() {
            if (window.innerWidth >= 768 && isMenuOpen) {
                closeMobileMenu();
            }
        });
        
        function openMobileMenu() {
            console.log('Opening mobile menu...');
            isMenuOpen = true;
            
            // Remove hidden class and add animation class
            mobileMenu.classList.remove('hidden');
            mobileMenu.classList.add('animate-fade-in');
            
            // Force a reflow to ensure the display change takes effect
            mobileMenu.offsetHeight;
            
            // Change icon to X
            const icon = mobileMenuBtn.querySelector('i');
            if (icon) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            }
            
            // Prevent body scroll
            document.body.style.overflow = 'hidden';
            
            console.log('Mobile menu opened, classes:', mobileMenu.className);
        }
        
        function closeMobileMenu() {
            console.log('Closing mobile menu...');
            isMenuOpen = false;
            
            // Add hidden class and remove animation class
            mobileMenu.classList.add('hidden');
            mobileMenu.classList.remove('animate-fade-in');
            
            // Change icon back to hamburger
            const icon = mobileMenuBtn.querySelector('i');
            if (icon) {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
            
            // Restore body scroll
            document.body.style.overflow = '';
            
            console.log('Mobile menu closed, classes:', mobileMenu.className);
        }
        
        console.log('Mobile menu initialized successfully');
    } else {
        console.error('Mobile menu elements not found:', { 
            mobileMenuBtn: !!mobileMenuBtn, 
            mobileMenu: !!mobileMenu 
        });
    }
}

// Contact Form with EmailJS
function initContactForm() {
    const contactForm = document.getElementById('contact-form');
    
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            
            // Show loading state
            submitBtn.innerHTML = '<span class="loading"></span> Sending...';
            submitBtn.disabled = true;
            
            // Prepare form data
            const formData = new FormData(contactForm);
            const templateParams = {
                from_name: formData.get('from_name'),
                from_email: formData.get('from_email'),
                subject: formData.get('subject') || 'New message from Terry Esthetics website',
                message: formData.get('message')
            };
            
            // Send email via EmailJS
            if (typeof emailjs !== 'undefined') {
                emailjs.send(EMAILJS_CONFIG.serviceID, EMAILJS_CONFIG.templateID, templateParams)
                    .then(function(response) {
                        console.log('Email sent successfully:', response);
                        showFormMessage('success', 'Thank you! Your message has been sent successfully. We\'ll get back to you soon.');
                        contactForm.reset();
                    })
                    .catch(function(error) {
                        console.error('Email failed to send:', error);
                        showFormMessage('error', 'Sorry, there was an error sending your message. Please try again or contact us directly.');
                    })
                    .finally(function() {
                        // Reset button
                        submitBtn.innerHTML = originalText;
                        submitBtn.disabled = false;
                    });
            } else {
                // Fallback if EmailJS is not loaded
                setTimeout(function() {
                    showFormMessage('error', 'Email service is not configured. Please contact us directly at terrysestheticszw@gmail.com');
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                }, 1000);
            }
        });
    }
}

// Newsletter Form
function initNewsletterForm() {
    const newsletterForms = document.querySelectorAll('.newsletter-form');
    
    newsletterForms.forEach(function(form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const emailInput = form.querySelector('input[type="email"]');
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            
            // Show loading state
            submitBtn.textContent = 'Subscribing...';
            submitBtn.disabled = true;
            
            // Newsletter subscription via EmailJS
            const templateParams = {
                from_email: emailInput.value,
                from_name: 'Newsletter Subscriber',
                subject: 'Newsletter Subscription',
                message: `New newsletter subscription from: ${emailInput.value}`
            };
            
            if (typeof emailjs !== 'undefined') {
                emailjs.send(EMAILJS_CONFIG.serviceID, EMAILJS_CONFIG.templateID, templateParams)
                    .then(function(response) {
                        console.log('Newsletter subscription sent:', response);
                        showToast('success', 'Thank you for subscribing to our newsletter!');
                        emailInput.value = '';
                    })
                    .catch(function(error) {
                        console.error('Newsletter subscription failed:', error);
                        showToast('error', 'Subscription failed. Please try again.');
                    })
                    .finally(function() {
                        submitBtn.textContent = originalText;
                        submitBtn.disabled = false;
                    });
            } else {
                // Simulate subscription
                setTimeout(function() {
                    showToast('success', 'Thank you for subscribing! (Demo mode)');
                    emailInput.value = '';
                    submitBtn.textContent = originalText;
                    submitBtn.disabled = false;
                }, 1000);
            }
        });
    });
}

// Product Filters (for shop page)
function initProductFilters() {
    const filterButtons = document.querySelectorAll('.category-filter-btn');
    const productCards = document.querySelectorAll('.product-card');
    const productSections = document.querySelectorAll('.product-category');
    
    if (filterButtons.length > 0) {
        filterButtons.forEach(function(button) {
            button.addEventListener('click', function() {
                const category = button.getAttribute('data-category');
                
                // Update active button
                filterButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                
                if (category === 'all') {
                    // Show all products and sections
                    productCards.forEach(function(card) {
                        card.style.display = 'block';
                        card.classList.add('fade-in');
                    });
                    productSections.forEach(function(section) {
                        section.style.display = 'block';
                    });
                } else {
                    // Filter products and sections
                    productCards.forEach(function(card) {
                        const cardCategory = card.getAttribute('data-category');
                        
                        if (cardCategory === category) {
                            card.style.display = 'block';
                            card.classList.add('fade-in');
                        } else {
                            card.style.display = 'none';
                            card.classList.remove('fade-in');
                        }
                    });
                    
                    // Hide/show sections based on category
                    productSections.forEach(function(section) {
                        const sectionId = section.getAttribute('id');
                        const sectionCategory = getSectionCategory(sectionId);
                        
                        if (sectionCategory === category) {
                            section.style.display = 'block';
                        } else {
                            section.style.display = 'none';
                        }
                    });
                }
                
                // Center products when there are few visible items
                updateProductCentering();
            });
        });
    }
}

// Helper function to map section IDs to categories
function getSectionCategory(sectionId) {
    const categoryMap = {
        'cups': 'cups',
        'accessories': 'accessories', 
        'beauty': 'beauty',
        'cameras': 'cameras',
        'jewelry': 'jewelry',
        'fashion': 'fashion',
        'budgeting': 'budgeting',
        'travel': 'travel'
    };
    return categoryMap[sectionId] || 'all';
}

// Helper function to center products when there are few visible items
function updateProductCentering() {
    const productSections = document.querySelectorAll('.product-category');
    
    productSections.forEach(function(section) {
        if (section.style.display !== 'none') {
            const visibleCards = section.querySelectorAll('.product-card[style*="display: block"], .product-card:not([style*="display: none"])');
            const grid = section.querySelector('.grid');
            
            if (grid) {
                // Add centering class for 3 or fewer visible products
                if (visibleCards.length <= 3) {
                    grid.classList.add('products-centered');
                } else {
                    grid.classList.remove('products-centered');
                }
            }
        }
    });
}

// Enhanced Scroll Animations
function initScrollAnimations() {
    const animatedElements = document.querySelectorAll('.section-fade');
    const staggerItems = document.querySelectorAll('.stagger-item');
    
    // Section fade animations
    const sectionObserver = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });
    
    // Stagger item animations
    const staggerObserver = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting) {
                entry.target.style.animationPlayState = 'running';
            }
        });
    }, {
        threshold: 0.2,
        rootMargin: '0px 0px -30px 0px'
    });
    
    // Initialize fade elements
    animatedElements.forEach(function(element) {
        element.style.opacity = '0';
        element.style.transform = 'translateY(20px)';
        element.style.transition = 'all 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
        sectionObserver.observe(element);
    });
    
    // Initialize stagger elements
    staggerItems.forEach(function(element) {
        element.style.animationPlayState = 'paused';
        staggerObserver.observe(element);
    });
    
    // Add parallax effect to floating elements
    window.addEventListener('scroll', function() {
        const scrolled = window.pageYOffset;
        const floatingElements = document.querySelectorAll('.floating-element');
        
        floatingElements.forEach(function(element, index) {
            const speed = 0.5 + (index * 0.1);
            element.style.transform = `translateY(${scrolled * speed}px)`;
        });
    });
}

// Smooth Scrolling for Anchor Links
function initSmoothScrolling() {
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    
    anchorLinks.forEach(function(link) {
        link.addEventListener('click', function(e) {
            const targetId = link.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                e.preventDefault();
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Quick View Buttons (for shop page)
function initQuickViewButtons() {
    const quickViewButtons = document.querySelectorAll('.quick-view-btn');
    
    quickViewButtons.forEach(function(button) {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Get product data from card
            const productCard = button.closest('.product-card');
            const productName = productCard.querySelector('h3').textContent.trim();
            const productImage = productCard.querySelector('img').getAttribute('src');
            
            // Show quick view modal (you can implement this)
            showToast('info', `Quick view for ${productName} - Feature coming soon!`);
        });
    });
}

// Modern Interactions
function initModernInteractions() {
    // Add magnetic effect to buttons
    const magneticButtons = document.querySelectorAll('.magnetic-btn');
    
    magneticButtons.forEach(function(button) {
        button.addEventListener('mousemove', function(e) {
            const rect = button.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            
            button.style.transform = `translate(${x * 0.1}px, ${y * 0.1}px)`;
        });
        
        button.addEventListener('mouseleave', function() {
            button.style.transform = 'translate(0, 0)';
        });
    });
    
    // Add tilt effect to cards
    const tiltCards = document.querySelectorAll('.category-card, .product-card');
    
    tiltCards.forEach(function(card) {
        card.addEventListener('mousemove', function(e) {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = (y - centerY) / 10;
            const rotateY = (centerX - x) / 10;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(20px)`;
        });
        
        card.addEventListener('mouseleave', function() {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateZ(0)';
        });
    });
    
    // Add ripple effect to buttons
    const rippleButtons = document.querySelectorAll('button, .btn-hover');
    
    rippleButtons.forEach(function(button) {
        button.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            const rect = button.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            ripple.classList.add('ripple');
            
            button.appendChild(ripple);
            
            setTimeout(function() {
                ripple.remove();
            }, 600);
        });
    });
}

// Cursor Effects
function initCursorEffects() {
    // Create custom cursor
    const cursor = document.createElement('div');
    cursor.classList.add('custom-cursor');
    document.body.appendChild(cursor);
    
    const cursorFollower = document.createElement('div');
    cursorFollower.classList.add('cursor-follower');
    document.body.appendChild(cursorFollower);
    
    let mouseX = 0, mouseY = 0;
    let cursorX = 0, cursorY = 0;
    
    document.addEventListener('mousemove', function(e) {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        cursor.style.left = mouseX + 'px';
        cursor.style.top = mouseY + 'px';
    });
    
    function updateCursorFollower() {
        cursorX += (mouseX - cursorX) * 0.1;
        cursorY += (mouseY - cursorY) * 0.1;
        
        cursorFollower.style.left = cursorX + 'px';
        cursorFollower.style.top = cursorY + 'px';
        
        requestAnimationFrame(updateCursorFollower);
    }
    updateCursorFollower();
    
    // Add hover effects
    const hoverElements = document.querySelectorAll('a, button, .category-card, .product-card');
    
    hoverElements.forEach(function(element) {
        element.addEventListener('mouseenter', function() {
            cursor.classList.add('cursor-hover');
            cursorFollower.classList.add('cursor-hover');
        });
        
        element.addEventListener('mouseleave', function() {
            cursor.classList.remove('cursor-hover');
            cursorFollower.classList.remove('cursor-hover');
        });
    });
}

// Utility Functions

// Show Form Messages
function showFormMessage(type, message) {
    const messagesContainer = document.getElementById('form-messages');
    
    if (messagesContainer) {
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type}`;
        alertDiv.innerHTML = `
            <div class="flex items-center">
                <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-triangle'} mr-2"></i>
                <span>${message}</span>
            </div>
        `;
        
        messagesContainer.innerHTML = '';
        messagesContainer.appendChild(alertDiv);
        
        // Auto remove after 5 seconds
        setTimeout(function() {
            alertDiv.remove();
        }, 5000);
    }
}

// Show Toast Notifications
function showToast(type, message) {
    // Create toast container if it doesn't exist
    let toastContainer = document.getElementById('toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toast-container';
        toastContainer.className = 'fixed top-4 right-4 z-50 space-y-2';
        document.body.appendChild(toastContainer);
    }
    
    // Create toast element
    const toast = document.createElement('div');
    toast.className = `bg-white border border-gray-200 rounded-lg shadow-lg p-4 max-w-sm transform translate-x-full transition-transform duration-300`;
    
    const bgColor = type === 'success' ? 'bg-green-50 border-green-200' : 
                   type === 'error' ? 'bg-red-50 border-red-200' : 
                   'bg-blue-50 border-blue-200';
    
    const iconColor = type === 'success' ? 'text-green-500' : 
                     type === 'error' ? 'text-red-500' : 
                     'text-blue-500';
    
    const icon = type === 'success' ? 'check-circle' : 
                type === 'error' ? 'exclamation-triangle' : 
                'info-circle';
    
    toast.className = `${bgColor} rounded-lg shadow-lg p-4 max-w-sm transform translate-x-full transition-transform duration-300`;
    
    toast.innerHTML = `
        <div class="flex items-center">
            <i class="fas fa-${icon} ${iconColor} mr-3"></i>
            <span class="text-gray-800">${message}</span>
            <button class="ml-auto text-gray-400 hover:text-gray-600">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    // Add close button functionality
    const closeBtn = toast.querySelector('button');
    closeBtn.addEventListener('click', function() {
        removeToast(toast);
    });
    
    // Add to container
    toastContainer.appendChild(toast);
    
    // Animate in
    setTimeout(function() {
        toast.classList.remove('translate-x-full');
    }, 100);
    
    // Auto remove after 4 seconds
    setTimeout(function() {
        removeToast(toast);
    }, 4000);
}

// Remove Toast
function removeToast(toast) {
    toast.classList.add('translate-x-full');
    setTimeout(function() {
        if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
        }
    }, 300);
}

// Wishlist functionality
function toggleWishlist(button) {
    const productCard = button.closest('.product-card');
    const productTitle = productCard.querySelector('h3').textContent;
    
    button.classList.toggle('active');
    
    if (button.classList.contains('active')) {
        // Add to wishlist
        showToast('success', `${productTitle} added to wishlist!`);
        
        // Add ripple effect
        createRippleEffect(button);
        
        // Store in localStorage (simple implementation)
        let wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
        if (!wishlist.includes(productTitle)) {
            wishlist.push(productTitle);
            localStorage.setItem('wishlist', JSON.stringify(wishlist));
        }
    } else {
        // Remove from wishlist
        showToast('info', `${productTitle} removed from wishlist`);
        
        // Remove from localStorage
        let wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
        wishlist = wishlist.filter(item => item !== productTitle);
        localStorage.setItem('wishlist', JSON.stringify(wishlist));
    }
}

// Load wishlist state on page load
function loadWishlistState() {
    const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
    const productCards = document.querySelectorAll('.product-card');
    
    productCards.forEach(card => {
        const productTitle = card.querySelector('h3')?.textContent;
        const wishlistBtn = card.querySelector('.wishlist-btn');
        
        if (productTitle && wishlist.includes(productTitle) && wishlistBtn) {
            wishlistBtn.classList.add('active');
        }
    });
}

// Add to cart functionality (updated)
function addToCart(button) {
    const productCard = button.closest('.product-card');
    const title = productCard.querySelector('h3').textContent;
    const category = productCard.getAttribute('data-category') || 'General';
    const image = productCard.querySelector('img')?.src || 'assets/images/placeholder.jpg';
    const description = productCard.querySelector('p')?.textContent || '';

    const item = {
        title: title,
        category: category,
        image: image,
        description: description
    };

    cartManager.addToCart(item);

    // Visual feedback
    const originalText = button.innerHTML;
    button.innerHTML = '<i class="fas fa-check mr-2"></i>Added!';
    button.disabled = true;

    setTimeout(() => {
        button.innerHTML = originalText;
        button.disabled = false;
    }, 1500);
}

// Ripple effect for buttons
function createRippleEffect(element) {
    const ripple = document.createElement('span');
    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (rect.width / 2 - size / 2) + 'px';
    ripple.style.top = (rect.height / 2 - size / 2) + 'px';
    ripple.classList.add('ripple');
    
    element.appendChild(ripple);
    
    // Remove ripple after animation
    setTimeout(() => {
        ripple.remove();
    }, 600);
}

// Initialize page-specific functionality
function initPageSpecific() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    // Load wishlist state
    loadWishlistState();
    
    switch (currentPage) {
        case 'shop.html':
            initShopPage();
            break;
        case 'contact.html':
            initContactPage();
            break;
        case 'about.html':
            initAboutPage();
            break;
        default:
            initHomePage();
    }
}

// Page-specific initializations
function initHomePage() {
    // Add any homepage-specific functionality here
    console.log('Homepage initialized');
}

function initShopPage() {
    // Add any shop-specific functionality here
    console.log('Shop page initialized');
    // Initial centering for page load
    setTimeout(updateProductCentering, 100);
}

function initContactPage() {
    // Add any contact-specific functionality here
    console.log('Contact page initialized');
}

function initAboutPage() {
    // Add any about-specific functionality here
    console.log('About page initialized');
}

// Initialize page-specific functionality when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    cartManager = new CartManager();
    initPageSpecific();
});

// Console welcome message
console.log('%c🎁 Welcome to Terry Esthetics! %c\nPersonalized Perfection, Always', 'color: #ec4899; font-size: 20px; font-weight: bold;', 'color: #6b7280; font-size: 14px;');

// Export functions for global access if needed
window.TerryEsthetics = {
    showToast,
    showFormMessage,
    toggleWishlist,
    addToCart,
    createRippleEffect,
    initEmailJS: function(serviceId, templateId, publicKey) {
        EMAILJS_CONFIG.serviceID = serviceId;
        EMAILJS_CONFIG.templateID = templateId;
        EMAILJS_CONFIG.publicKey = publicKey;
        
        if (typeof emailjs !== 'undefined') {
            emailjs.init(publicKey);
            console.log('EmailJS reconfigured with new credentials');
        }
    }
};

// Make functions globally accessible for HTML onclick handlers
window.toggleWishlist = toggleWishlist;
window.addToCart = addToCart; 