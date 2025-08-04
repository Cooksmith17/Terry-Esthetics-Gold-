// Terry Esthetics - Cart Management JavaScript

// Cart management functions
class CartManager {
    constructor() {
        this.cart = this.loadCart();
        this.updateCartDisplay();
        this.initializeEventListeners();
    }

    // Load cart from localStorage
    loadCart() {
        const stored = localStorage.getItem('terryEstheticsCart');
        return stored ? JSON.parse(stored) : [];
    }

    // Save cart to localStorage
    saveCart() {
        localStorage.setItem('terryEstheticsCart', JSON.stringify(this.cart));
        this.updateCartDisplay();
    }

    // Add item to cart
    addToCart(item) {
        const existingItemIndex = this.cart.findIndex(cartItem => 
            cartItem.title === item.title && cartItem.category === item.category
        );

        if (existingItemIndex > -1) {
            // Item already exists, increase quantity
            this.cart[existingItemIndex].quantity += 1;
        } else {
            // New item, add to cart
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
        this.showCartNotification(`${item.title} added to cart!`, 'success');
    }

    // Remove item from cart
    removeFromCart(itemId) {
        const item = this.cart.find(cartItem => cartItem.id == itemId);
        this.cart = this.cart.filter(cartItem => cartItem.id != itemId);
        this.saveCart();
        this.renderCartPage(); // Force immediate update
        
        if (item) {
            this.showCartNotification(`${item.title} removed from cart`, 'info');
        }
    }

    // Update item quantity
    updateQuantity(itemId, newQuantity) {
        const item = this.cart.find(cartItem => cartItem.id == itemId);
        if (item) {
            if (newQuantity <= 0) {
                this.removeFromCart(itemId);
            } else {
                item.quantity = newQuantity;
                this.saveCart();
                this.renderCartPage(); // Force immediate update
            }
        }
    }

    // Clear entire cart
    clearCart() {
        this.cart = [];
        this.saveCart();
        this.renderCartPage(); // Force immediate update
        this.showCartNotification('Cart cleared', 'info');
    }

    // Get cart total items count
    getTotalItems() {
        return this.cart.reduce((total, item) => total + item.quantity, 0);
    }

    // Update cart display (counters, etc.)
    updateCartDisplay() {
        const totalItems = this.getTotalItems();
        
        // Update cart counters
        const cartCounters = document.querySelectorAll('.cart-count, .cart-count-mobile');
        cartCounters.forEach(counter => {
            counter.textContent = totalItems;
            counter.style.display = totalItems > 0 ? 'flex' : 'none';
        });

        // Update cart page if we're on it
        if (window.location.pathname.includes('cart.html')) {
            this.renderCartPage();
        }
    }

    // Render cart page content
    renderCartPage() {
        const emptyCartDiv = document.getElementById('empty-cart');
        const cartContentDiv = document.getElementById('cart-content');
        const cartItemsDiv = document.getElementById('cart-items');
        const totalItemsSpan = document.getElementById('total-items');

        if (this.cart.length === 0) {
            // Show empty cart state
            if (emptyCartDiv) emptyCartDiv.classList.remove('hidden');
            if (cartContentDiv) cartContentDiv.style.display = 'none';
        } else {
            // Show cart items
            if (emptyCartDiv) emptyCartDiv.classList.add('hidden');
            if (cartContentDiv) cartContentDiv.style.display = 'grid';

            // Render items
            if (cartItemsDiv) {
                cartItemsDiv.innerHTML = this.cart.map(item => this.renderCartItem(item)).join('');
            }

            // Update total items
            if (totalItemsSpan) {
                totalItemsSpan.textContent = this.getTotalItems();
            }
        }
    }

    // Render individual cart item
    renderCartItem(item) {
        return `
            <div class="cart-item bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
                <div class="flex items-center space-x-4">
                    <img src="${item.image}" alt="${item.title}" class="w-16 h-16 object-cover rounded-lg">
                    <div class="flex-1">
                        <h4 class="font-semibold text-gray-800">${item.title}</h4>
                        <p class="text-sm text-gray-500">${item.category}</p>
                        ${item.description ? `<p class="text-sm text-gray-600 mt-1">${item.description}</p>` : ''}
                    </div>
                    <div class="flex items-center space-x-2">
                        <button onclick="cartManager.updateQuantity(${item.id}, ${item.quantity - 1})" 
                                class="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center transition-colors">
                            <i class="fas fa-minus text-xs"></i>
                        </button>
                        <span class="w-8 text-center font-medium">${item.quantity}</span>
                        <button onclick="cartManager.updateQuantity(${item.id}, ${item.quantity + 1})" 
                                class="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center transition-colors">
                            <i class="fas fa-plus text-xs"></i>
                        </button>
                        <button onclick="cartManager.removeFromCart(${item.id})" 
                                class="w-8 h-8 rounded-full bg-red-100 hover:bg-red-200 text-red-600 flex items-center justify-center transition-colors ml-4">
                            <i class="fas fa-trash text-xs"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    // Show cart notification
    showCartNotification(message, type = 'success') {
        // Use existing toast system
        if (typeof showToast === 'function') {
            showToast(type, message);
        } else {
            console.log(`Cart: ${message}`);
        }
    }

    // Initialize event listeners
    initializeEventListeners() {
        // Cart inquiry form
        const inquiryForm = document.getElementById('cart-inquiry-form');
        if (inquiryForm) {
            inquiryForm.addEventListener('submit', (e) => this.handleInquirySubmission(e));
        }
    }

    // Handle inquiry form submission
    async handleInquirySubmission(e) {
        e.preventDefault();

        if (this.cart.length === 0) {
            this.showCartNotification('Your cart is empty. Add some items first!', 'error');
            return;
        }

        const form = e.target;
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;

        // Show loading state
        submitBtn.innerHTML = '<span class="loading"></span> Sending Inquiry...';
        submitBtn.disabled = true;

        try {
            // Prepare cart data for email
            const cartData = this.prepareCartDataForEmail();
            
            // Prepare form data
            const formData = new FormData(form);
            const templateParams = {
                customer_name: formData.get('customer_name'),
                customer_email: formData.get('customer_email'),
                customer_phone: formData.get('customer_phone') || 'Not provided',
                special_requests: formData.get('special_requests') || 'None',
                cart_items: cartData.itemsList,
                total_items: cartData.totalItems,
                cart_summary: cartData.summary,
                inquiry_date: new Date().toLocaleDateString(),
                inquiry_time: new Date().toLocaleTimeString()
            };

            // Send via EmailJS
            if (typeof emailjs !== 'undefined') {
                const result = await emailjs.send(
                    EMAILJS_CONFIG.serviceID, 
                    EMAILJS_CONFIG.templateID, 
                    templateParams
                );

                console.log('Inquiry sent successfully:', result);
                this.showInquiryMessage('success', 'Your inquiry has been sent successfully! We\'ll get back to you soon with pricing and availability.');
                
                // Clear cart after successful submission
                setTimeout(() => {
                    this.clearCart();
                    form.reset();
                }, 2000);

            } else {
                throw new Error('EmailJS not available');
            }

        } catch (error) {
            console.error('Error sending inquiry:', error);
            
            // Provide specific error messages based on the issue
            let errorMessage = 'Sorry, there was an error sending your inquiry. Please try again or contact us directly.';
            
            if (typeof EMAILJS_CONFIG !== 'undefined' && 
                (EMAILJS_CONFIG.publicKey === 'your_public_key_here' || 
                 EMAILJS_CONFIG.serviceID === 'your_service_id_here' || 
                 EMAILJS_CONFIG.templateID === 'your_template_id_here')) {
                errorMessage = 'Email service not configured. Please contact us directly at terrysestheticszw@gmail.com or call +263 71 976 9632';
            } else if (typeof emailjs === 'undefined') {
                errorMessage = 'Email service unavailable. Please contact us directly at terrysestheticszw@gmail.com or call +263 71 976 9632';
            } else if (error.text) {
                // EmailJS specific error
                errorMessage = 'Unable to send inquiry at the moment. Please try again or contact us directly at terrysestheticszw@gmail.com';
            }
            
            this.showInquiryMessage('error', errorMessage);
        } finally {
            // Reset button
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }

    // Prepare cart data for email template
    prepareCartDataForEmail() {
        const itemsList = this.cart.map(item => 
            `• ${item.title} (${item.category}) - Quantity: ${item.quantity}${item.description ? ` - ${item.description}` : ''}`
        ).join('\n');

        const summary = `Total Items: ${this.getTotalItems()}\nUnique Products: ${this.cart.length}`;

        return {
            itemsList,
            totalItems: this.getTotalItems(),
            summary
        };
    }

    // Show inquiry form messages
    showInquiryMessage(type, message) {
        const messagesContainer = document.getElementById('inquiry-messages');
        
        if (messagesContainer) {
            const alertDiv = document.createElement('div');
            alertDiv.className = `alert alert-${type} mt-4`;
            alertDiv.innerHTML = `
                <div class="flex items-center">
                    <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-triangle'} mr-2"></i>
                    <span>${message}</span>
                </div>
            `;
            
            messagesContainer.innerHTML = '';
            messagesContainer.appendChild(alertDiv);
            
            // Auto remove after 8 seconds
            setTimeout(() => {
                alertDiv.remove();
            }, 8000);
        }
    }
}

// Global cart manager instance
let cartManager;

// Initialize cart when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    cartManager = new CartManager();
});

// Global functions for HTML onclick handlers
window.addToCartFromProduct = function(button) {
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

    // Add visual feedback to button
    const originalText = button.innerHTML;
    button.innerHTML = '<i class="fas fa-check mr-2"></i>Added!';
    button.disabled = true;

    setTimeout(() => {
        button.innerHTML = originalText;
        button.disabled = false;
    }, 1500);
};

window.clearCart = function() {
    if (confirm('Are you sure you want to clear your cart?')) {
        cartManager.clearCart();
    }
};

// Export for other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CartManager };
} 