// ===== CART DATA STRUCTURE =====
let cart = [];

// ===== UTILITY FUNCTIONS =====
function formatCurrency(amount) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(amount).replace('₫', 'đ');
}

function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.querySelector('.cart-count').textContent = totalItems;
}

function saveCart() {
    localStorage.setItem('vankieu_cart', JSON.stringify(cart));
}

function loadCart() {
    const savedCart = localStorage.getItem('vankieu_cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        updateCartCount();
        renderCart();
    }
}

// ===== ADD TO CART FUNCTIONS =====
function addTourToCart(name, price, imageClass) {
    // Check if tour already exists in cart
    const existingItem = cart.find(item => item.name === name && item.type === 'tour');
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: Date.now(),
            name: name,
            price: price,
            quantity: 1,
            type: 'tour',
            imageClass: imageClass
        });
    }
    
    updateCartCount();
    saveCart();
    renderCart();
    showNotification(`✓ Đã thêm ${name} vào giỏ hàng!`);
    
    // Scroll to cart section
    setTimeout(() => {
        document.querySelector('#cart').scrollIntoView({ behavior: 'smooth' });
    }, 500);
}

function addFoodToCart(name, price, imageClass) {
    // Check if food already exists in cart
    const existingItem = cart.find(item => item.name === name && item.type === 'food');
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: Date.now(),
            name: name,
            price: price,
            quantity: 1,
            type: 'food',
            imageClass: imageClass
        });
    }
    
    updateCartCount();
    saveCart();
    renderCart();
    showNotification(`✓ Đã thêm ${name} vào giỏ hàng!`);
}

// ===== CART MANAGEMENT =====
function increaseQuantity(id) {
    const item = cart.find(item => item.id === id);
    if (item) {
        item.quantity++;
        updateCartCount();
        saveCart();
        renderCart();
    }
}

function decreaseQuantity(id) {
    const item = cart.find(item => item.id === id);
    if (item && item.quantity > 1) {
        item.quantity--;
        updateCartCount();
        saveCart();
        renderCart();
    }
}

function removeFromCart(id) {
    const item = cart.find(item => item.id === id);
    if (item) {
        if (confirm(`Xóa "${item.name}" khỏi giỏ hàng?`)) {
            cart = cart.filter(item => item.id !== id);
            updateCartCount();
            saveCart();
            renderCart();
            showNotification('✓ Đã xóa sản phẩm khỏi giỏ hàng');
        }
    }
}

// ===== RENDER CART =====
function renderCart() {
    const cartItemsContainer = document.getElementById('cart-items');
    const totalItemsElement = document.getElementById('total-items');
    const totalPriceElement = document.getElementById('total-price');
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart">
                <p>🛍️ Giỏ hàng trống</p>
                <p class="empty-desc">Hãy chọn tour hoặc món ăn để bắt đầu!</p>
            </div>
        `;
        totalItemsElement.textContent = '0';
        totalPriceElement.textContent = '0đ';
        return;
    }
    
    // Calculate totals
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Render cart items
    const cartHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-image ${item.imageClass}"></div>
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p class="cart-item-price">${formatCurrency(item.price)} / ${item.type === 'tour' ? 'người' : 'phần'}</p>
                <div class="quantity-controls">
                    <button class="quantity-btn" onclick="decreaseQuantity(${item.id})">−</button>
                    <span class="quantity-display">${item.quantity}</span>
                    <button class="quantity-btn" onclick="increaseQuantity(${item.id})">+</button>
                </div>
            </div>
            <div class="cart-item-actions">
                <div style="text-align: right; font-weight: 700; color: var(--earth-brown); margin-bottom: 0.5rem;">
                    ${formatCurrency(item.price * item.quantity)}
                </div>
                <button class="btn-remove" onclick="removeFromCart(${item.id})">🗑️ Xóa</button>
            </div>
        </div>
    `).join('');
    
    cartItemsContainer.innerHTML = cartHTML;
    totalItemsElement.textContent = totalItems;
    totalPriceElement.textContent = formatCurrency(totalPrice);
}

// ===== CONFIRM ORDER =====
function confirmOrder() {
    if (cart.length === 0) {
        alert('⚠️ Giỏ hàng trống! Vui lòng chọn tour hoặc món ăn trước khi đặt hàng.');
        return;
    }
    
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Create order summary
    let orderSummary = '📋 ĐƠN HÀNG CỦA BẠN:\n\n';
    
    // Group by type
    const tours = cart.filter(item => item.type === 'tour');
    const foods = cart.filter(item => item.type === 'food');
    
    if (tours.length > 0) {
        orderSummary += '🧭 TOUR:\n';
        tours.forEach(item => {
            orderSummary += `  • ${item.name} x${item.quantity} - ${formatCurrency(item.price * item.quantity)}\n`;
        });
        orderSummary += '\n';
    }
    
    if (foods.length > 0) {
        orderSummary += '🍽️ MÓN ĂN:\n';
        foods.forEach(item => {
            orderSummary += `  • ${item.name} x${item.quantity} - ${formatCurrency(item.price * item.quantity)}\n`;
        });
        orderSummary += '\n';
    }
    
    orderSummary += `💰 TỔNG TIỀN: ${formatCurrency(totalPrice)}\n\n`;
    orderSummary += '📞 Chúng tôi sẽ liên hệ với bạn trong vòng 24h để xác nhận đơn hàng.\n';
    orderSummary += 'Hotline: 0123.456.789\n';
    orderSummary += 'Email: contact@vankieu-paco.vn';
    
    if (confirm(orderSummary + '\n\n✓ Xác nhận đặt hàng?')) {
        // Success message
        alert('🎉 ĐẶT HÀNG THÀNH CÔNG!\n\nCảm ơn bạn đã tin tưởng Tour Văn Hóa Vân Kiều - Pa Cô.\n\nChúng tôi sẽ liên hệ với bạn sớm nhất có thể để xác nhận thông tin.\n\n🏔️ Hẹn gặp bạn tại Quảng Trị!');
        
        // Clear cart
        cart = [];
        updateCartCount();
        saveCart();
        renderCart();
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

// ===== NOTIFICATION SYSTEM =====
function showNotification(message) {
    // Remove existing notification if any
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: linear-gradient(135deg, #2d5016, #4a7c2c);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 12px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
        font-weight: 600;
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ===== SMOOTH SCROLL FOR NAVIGATION =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// ===== MOBILE MENU TOGGLE =====
function createMobileMenu() {
    const navbar = document.querySelector('.navbar');
    const navMenu = document.querySelector('.nav-menu');
    
    // Only create mobile menu on small screens
    if (window.innerWidth <= 768) {
        // Check if menu button already exists
        if (!document.querySelector('.mobile-menu-btn')) {
            const menuBtn = document.createElement('button');
            menuBtn.className = 'mobile-menu-btn';
            menuBtn.innerHTML = '☰';
            menuBtn.style.cssText = `
                display: block;
                background: var(--earth-brown);
                color: white;
                border: none;
                padding: 0.5rem 1rem;
                font-size: 1.5rem;
                border-radius: 8px;
                cursor: pointer;
            `;
            
            menuBtn.addEventListener('click', () => {
                navMenu.classList.toggle('active');
            });
            
            navbar.querySelector('.container').appendChild(menuBtn);
            
            // Add mobile menu styles
            const mobileStyle = document.createElement('style');
            mobileStyle.textContent = `
                @media (max-width: 768px) {
                    .nav-menu {
                        display: none;
                        position: absolute;
                        top: 100%;
                        left: 0;
                        right: 0;
                        background: var(--primary-green);
                        padding: 1rem;
                    }
                    
                    .nav-menu.active {
                        display: flex;
                    }
                }
            `;
            document.head.appendChild(mobileStyle);
        }
    }
}

// ===== SCROLL ANIMATIONS =====
function handleScrollAnimations() {
    const elements = document.querySelectorAll('.tour-card, .food-card, .intro-content');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '0';
                entry.target.style.transform = 'translateY(20px)';
                entry.target.style.transition = 'all 0.6s ease-out';
                
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, 100);
                
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    
    elements.forEach(element => observer.observe(element));
}

// ===== INITIALIZE ON PAGE LOAD =====
document.addEventListener('DOMContentLoaded', () => {
    loadCart();
    createMobileMenu();
    handleScrollAnimations();
    
    // Add scroll effect to navbar
    let lastScroll = 0;
    window.addEventListener('scroll', () => {
        const navbar = document.querySelector('.navbar');
        const currentScroll = window.pageYOffset;
        
        if (currentScroll > 100) {
            navbar.style.boxShadow = '0 4px 20px rgba(0,0,0,0.3)';
        } else {
            navbar.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
        }
        
        lastScroll = currentScroll;
    });
});

// ===== HANDLE WINDOW RESIZE =====
window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
        const mobileBtn = document.querySelector('.mobile-menu-btn');
        if (mobileBtn) {
            mobileBtn.remove();
        }
        document.querySelector('.nav-menu').classList.remove('active');
    } else {
        createMobileMenu();
    }
});

// ===== CONSOLE WELCOME MESSAGE =====
console.log('%c🏔️ Tour Văn Hóa Vân Kiều - Pa Cô', 'font-size: 20px; font-weight: bold; color: #2d5016;');
console.log('%cBảo tồn văn hóa - Phát triển bền vững', 'font-size: 14px; color: #8b5a3c;');
console.log('%cWebsite được phát triển với ❤️ cho cộng đồng Vân Kiều - Pa Cô', 'font-size: 12px; color: #4a7c2c;');
