// Sistema de Carrinho e Pedidos - NAÇÕES LANCHES
class CartManager {
    constructor() {
        this.cart = [];
        this.total = 0;
        this.whatsappNumber = '5519993571634'; // Número do WhatsApp
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateCartDisplay();
        console.log('CartManager initialized');
    }

    setupEventListeners() {
        // Event delegation for add to cart buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('btn-add-cart') || e.target.classList.contains('btn-add-small')) {
                e.preventDefault();
                e.stopPropagation();
                this.addToCart(e.target);
            }
        });

        // Carrinho flutuante
        const cartFloat = document.getElementById('cartFloat');
        if (cartFloat) {
            cartFloat.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Cart float clicked');
                this.openCartModal();
            });
        }

        // Setup modal events
        this.setupModalEvents();

        // Setup form events
        this.setupFormEvents();
    }

    addToCart(button) {
        const itemElement = button.closest('[data-item]');
        if (!itemElement) {
            console.error('Item element not found');
            return;
        }

        try {
            const itemData = JSON.parse(itemElement.getAttribute('data-item'));
            console.log('Adding to cart:', itemData);

            // Check if item already exists in cart
            const existingItemIndex = this.cart.findIndex(item => item.id === itemData.id);

            if (existingItemIndex >= 0) {
                this.cart[existingItemIndex].quantity += 1;
            } else {
                this.cart.push({
                    ...itemData,
                    quantity: 1
                });
            }

            this.updateCartDisplay();
            this.showToast('Item adicionado ao pedido! 🛒', 'success');
            this.animateAddToCart(button);

        } catch (error) {
            console.error('Erro ao adicionar item ao carrinho:', error);
            this.showToast('Erro ao adicionar item', 'error');
        }
    }

    removeFromCart(itemId) {
        this.cart = this.cart.filter(item => item.id !== itemId);
        this.updateCartDisplay();
        this.updateCartModal();
        this.showToast('Item removido do pedido', 'success');
    }

    updateQuantity(itemId, newQuantity) {
        const item = this.cart.find(item => item.id === itemId);
        if (item) {
            if (newQuantity <= 0) {
                this.removeFromCart(itemId);
            } else {
                item.quantity = newQuantity;
                this.updateCartDisplay();
                this.updateCartModal();
            }
        }
    }

    updateCartDisplay() {
        const cartCount = document.getElementById('cartCount');
        const cartTotal = document.getElementById('cartTotal');
        const cartFloat = document.getElementById('cartFloat');

        const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        const totalPrice = this.cart.reduce((sum, item) => sum + (item.preco * item.quantity), 0);

        if (cartCount) cartCount.textContent = totalItems;
        if (cartTotal) cartTotal.textContent = `R$ ${totalPrice.toFixed(2).replace('.', ',')}`;

        // Show/hide cart float
        if (cartFloat) {
            if (totalItems > 0) {
                cartFloat.classList.remove('hidden');
            } else {
                cartFloat.classList.add('hidden');
            }
        }

        this.total = totalPrice;
    }

    animateAddToCart(button) {
        button.style.transform = 'scale(0.95)';
        button.style.background = 'linear-gradient(135deg, #25D366 0%, #128C7E 100%)';
        button.textContent = 'Adicionado! ✓';

        setTimeout(() => {
            button.style.transform = '';
            button.style.background = '';
            button.textContent = 'Adicionar ao Pedido';
        }, 1000);
    }

    openCartModal() {
        const modal = document.getElementById('cartModal');
        if (modal) {
            this.updateCartModal();
            modal.style.display = 'block';
        }
    }

    updateCartModal() {
        const cartItems = document.getElementById('cartItems');
        const modalCartTotal = document.getElementById('modalCartTotal');

        if (!cartItems) return;

        if (this.cart.length === 0) {
            cartItems.innerHTML = '<p style="text-align: center; opacity: 0.7;">Seu carrinho está vazio</p>';
        } else {
            cartItems.innerHTML = this.cart.map(item => `
                <div class="cart-item">
                    <div class="cart-item-info">
                        <h4>${item.nome}</h4>
                        <p>R$ ${item.preco.toFixed(2).replace('.', ',')}</p>
                    </div>
                    <div class="cart-item-controls">
                        <button onclick="cartManager.updateQuantity('${item.id}', ${item.quantity - 1})">-</button>
                        <span>${item.quantity}</span>
                        <button onclick="cartManager.updateQuantity('${item.id}', ${item.quantity + 1})">+</button>
                        <button onclick="cartManager.removeFromCart('${item.id}')" style="color: #ff4444; margin-left: 10px;">🗑️</button>
                    </div>
                </div>
            `).join('');
        }

        if (modalCartTotal) {
            modalCartTotal.textContent = `R$ ${this.total.toFixed(2).replace('.', ',')}`;
        }
    }

    setupModalEvents() {
        // Cart Modal
        const cartModal = document.getElementById('cartModal');
        const closeCartModal = document.getElementById('closeCartModal');
        const proceedToOrder = document.getElementById('proceedToOrder');

        if (closeCartModal) {
            closeCartModal.addEventListener('click', () => {
                cartModal.style.display = 'none';
            });
        }

        if (proceedToOrder) {
            proceedToOrder.addEventListener('click', () => {
                if (this.cart.length === 0) {
                    this.showToast('Adicione itens ao carrinho primeiro', 'error');
                    return;
                }
                cartModal.style.display = 'none';
                this.openOrderModal();
            });
        }

        // Order Modal
        const orderModal = document.getElementById('orderModal');
        const closeOrderModal = document.getElementById('closeOrderModal');

        if (closeOrderModal) {
            closeOrderModal.addEventListener('click', () => {
                orderModal.style.display = 'none';
            });
        }

        // Close modals when clicking outside
        window.addEventListener('click', (event) => {
            if (event.target === cartModal) {
                cartModal.style.display = 'none';
            }
            if (event.target === orderModal) {
                orderModal.style.display = 'none';
            }
        });
    }

    openOrderModal() {
        const modal = document.getElementById('orderModal');
        if (modal) {
            this.updateOrderSummary();
            modal.style.display = 'block';
        }
    }

    updateOrderSummary() {
        const orderSummary = document.getElementById('orderSummary');
        const finalTotal = document.getElementById('finalTotal');

        if (orderSummary) {
            orderSummary.innerHTML = this.cart.map(item => `
                <div class="order-item">
                    <span>${item.nome} (${item.quantity}x)</span>
                    <span>R$ ${(item.preco * item.quantity).toFixed(2).replace('.', ',')}</span>
                </div>
            `).join('');
        }

        if (finalTotal) {
            finalTotal.textContent = `R$ ${this.total.toFixed(2).replace('.', ',')}`;
        }
    }

    setupFormEvents() {
        // Location radio buttons
        const locationRadios = document.querySelectorAll('input[name="location"]');
        const addressGroup = document.getElementById('addressGroup');

        locationRadios.forEach(radio => {
            radio.addEventListener('change', () => {
                if (radio.value === 'delivery') {
                    addressGroup.style.display = 'block';
                    document.getElementById('deliveryAddress').setAttribute('required', 'true');
                } else {
                    addressGroup.style.display = 'none';
                    document.getElementById('deliveryAddress').removeAttribute('required');
                }
            });
        });

        // Form submission
        const orderForm = document.getElementById('orderForm');
        if (orderForm) {
            orderForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.submitOrder();
            });
        }
    }

    submitOrder() {
        const customerName = document.getElementById('customerName').value;
        const location = document.querySelector('input[name="location"]:checked').value;
        const deliveryAddress = document.getElementById('deliveryAddress').value;

        if (!customerName) {
            this.showToast('Por favor, preencha o nome', 'error');
            return;
        }

        let locationText = '';
        if (location === 'local') {
            locationText = 'Consumo no Local';
        } else if (location === 'delivery') {
            if (!deliveryAddress) {
                this.showToast('Por favor, preencha o endereço para entrega', 'error');
                return;
            }
            locationText = `Entrega: ${deliveryAddress}`;
        }

        // Generate WhatsApp message
        const message = this.generateWhatsAppMessage(customerName, locationText);

        // Send to WhatsApp
        const whatsappURL = `https://wa.me/${this.whatsappNumber}?text=${encodeURIComponent(message)}`;
        window.open(whatsappURL, '_blank');

        // Clear cart and close modal
        this.cart = [];
        this.updateCartDisplay();
        document.getElementById('orderModal').style.display = 'none';
        this.showToast('Pedido enviado! Redirecionando para WhatsApp...', 'success');
    }

    generateWhatsAppMessage(customerName, locationText) {
        let message = `🍔 *PEDIDO NAÇÕES LANCHES*\n\n`;
        message += `👤 *Nome:* ${customerName}\n`;
        message += `📍 *Local:* ${locationText}\n\n`;
        message += `📋 *ITENS DO PEDIDO:*\n`;

        this.cart.forEach(item => {
            message += `${item.nome} (${item.quantity}x) - R$ ${(item.preco * item.quantity).toFixed(2).replace('.', ',')}\n`;
        });

        message += `\n💰 *VALOR TOTAL:* R$ ${this.total.toFixed(2).replace('.', ',')}\n\n`;
        message += `Obrigado por escolher a Nações Lanches! 🌎`;

        return message;
    }

    showToast(message, type = 'success') {
        const container = document.getElementById('toastContainer');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;

        container.appendChild(toast);

        // Remove toast after 3 seconds
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 3000);
    }
}

// Navigation System
class NavigationManager {
    constructor() {
        this.currentPage = 'internacionais';
        this.pages = ['internacionais', 'adicionais', 'porcoes', 'bebidas1', 'bebidas2'];
        this.init();
    }

    init() {
        this.setupTabNavigation();
        this.showPage(this.currentPage);
    }

    setupTabNavigation() {
        const tabs = document.querySelectorAll('.nav-tab');

        tabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                e.preventDefault();
                const targetPage = tab.getAttribute('data-page');

                if (targetPage && this.pages.includes(targetPage)) {
                    this.switchToPage(targetPage);
                }
            });
        });
    }

    switchToPage(pageId) {
        if (pageId === this.currentPage) return;

        // Update active tab
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelector(`[data-page="${pageId}"]`).classList.add('active');

        // Show page
        this.showPage(pageId);
        this.currentPage = pageId;
    }

    showPage(pageId) {
        // Hide all pages
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });

        // Show target page
        const targetPage = document.getElementById(pageId);
        if (targetPage) {
            targetPage.classList.add('active');
        }
    }
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.cartManager = new CartManager();
    window.navigationManager = new NavigationManager();

    console.log('All systems initialized');
});