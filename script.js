// js/script.js

class BallanoApp {
    constructor() {
        this.cart = this.loadCart();
        this.products = [];
        this.chatOpen = false;
        this.loyaltyDiscount = this.calculateLoyaltyDiscount();
        this.init();
    }

    init() {
        this.updateCartCount();
        this.loadProducts();
        this.setupEventListeners();
        this.setupSmoothScroll();
        this.displayLoyaltyInfo();
    }

    // Система лояльности
    calculateLoyaltyDiscount() {
        const totalSpent = parseInt(localStorage.getItem('ballano-total-spent')) || 0;
        if (totalSpent >= 50000) return 7;
        if (totalSpent >= 25000) return 5;
        if (totalSpent >= 10000) return 3;
        if (totalSpent >= 5000) return 2;
        return 1;
    }

    displayLoyaltyInfo() {
        const totalSpent = parseInt(localStorage.getItem('ballano-total-spent')) || 0;
        const loyaltyInfo = document.createElement('div');
        loyaltyInfo.className = 'loyalty-banner';
        loyaltyInfo.innerHTML = `
            <div class="loyalty-content">
                <span class="loyalty-icon">🎁</span>
                <span class="loyalty-text">Ваша скидка: ${this.loyaltyDiscount}% | Всего покупок: ${totalSpent}₽</span>
            </div>
        `;
        
        loyaltyInfo.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            background: var(--gradient-2);
            color: white;
            padding: 0.5rem 1rem;
            text-align: center;
            font-size: 0.9rem;
            font-weight: bold;
            z-index: 1001;
            animation: slideDown 0.3s ease;
        `;

        // Добавляем только если есть скидка больше 1%
        if (this.loyaltyDiscount > 1) {
            document.body.appendChild(loyaltyInfo);
        }
    }

    // Загрузка товаров из CSV
    async loadProducts() {
        try {
            const response = await fetch('data/products.csv');
            const csvData = await response.text();
            this.products = this.parseCSV(csvData);
            this.displayFeaturedProducts();
        } catch (error) {
            console.error('Ошибка загрузки товаров:', error);
            this.loadSampleProducts();
        }
    }

    // Парсинг CSV
    parseCSV(csv) {
        const lines = csv.split('\n');
        const headers = lines[0].split(',');
        
        return lines.slice(1).map(line => {
            const values = line.split(',');
            const product = {};
            headers.forEach((header, index) => {
                product[header.trim()] = values[index] ? values[index].trim() : '';
            });
            return product;
        }).filter(product => product.id);
    }

    // Отображение featured товаров
    displayFeaturedProducts() {
        const hotProducts = this.products.filter(p => p.tags && p.tags.includes('hot')).slice(0, 4);
        const newProducts = this.products.filter(p => p.tags && p.tags.includes('new')).slice(0, 4);
        const saleProducts = this.products.filter(p => p.sale_price && p.sale_price < p.price).slice(0, 4);

        this.renderProducts(hotProducts, 'hot-products-grid');
        this.renderProducts(newProducts, 'new-products-grid');
        this.renderProducts(saleProducts, 'sale-products-grid');
    }

    // Рендер товаров в сетку
    renderProducts(products, containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        container.innerHTML = products.map(product => {
            const finalPrice = this.applyLoyaltyDiscount(product.sale_price || product.price);
            const isOnSale = product.sale_price !== null;
            
            return `
            <div class="product-card" data-id="${product.id}">
                <div class="product-image">
                    ${product.image ? 
                        `<img src="${product.image}" alt="${product.name}" style="width: 100%; height: 100%; object-fit: cover;">` : 
                        '🛍️ Изображение товара'
                    }
                </div>
                <div class="product-content">
                    ${product.tags && product.tags.includes('hot') ? '<span class="product-badge hot">🔥 Хит</span>' : ''}
                    ${product.tags && product.tags.includes('new') ? '<span class="product-badge new">🆕 Новинка</span>' : ''}
                    ${product.sale_price ? '<span class="product-badge sale">💎 Скидка</span>' : ''}
                    ${this.loyaltyDiscount > 1 ? `<span class="product-badge loyalty" style="background: var(--gradient-3);">🎁 +${this.loyaltyDiscount}%</span>` : ''}
                    
                    <h3 class="product-title">${product.name}</h3>
                    <div class="product-price">
                        ${finalPrice}₽
                        ${isOnSale ? `<span class="product-old-price">${product.sale_price}₽</span>` : ''}
                        ${!isOnSale && this.loyaltyDiscount > 1 ? `<span class="product-old-price">${product.price}₽</span>` : ''}
                    </div>
                    <p class="product-category">${product.category} • ${product.age_group}</p>
                    <button class="btn btn-primary add-to-cart" onclick="app.addToCart('${product.id}')">
                        В корзину
                    </button>
                </div>
            </div>
            `;
        }).join('');
    }

    applyLoyaltyDiscount(price) {
        const discounted = price * (1 - this.loyaltyDiscount / 100);
        return Math.round(discounted);
    }

    // Загрузка демо-товаров если CSV недоступен
    loadSampleProducts() {
        this.products = [
            {
                id: '1',
                name: 'Детский зимний комбинезон',
                price: '2990',
                sale_price: '2490',
                category: 'Одежда',
                age_group: '3-6 лет',
                tags: 'hot',
                image: ''
            },
            {
                id: '2',
                name: 'Хлопковая пижама',
                price: '1290',
                category: 'Одежда',
                age_group: '2-4 года',
                tags: 'new',
                image: ''
            },
            {
                id: '3',
                name: 'Школьный костюм',
                price: '3590',
                sale_price: '2790',
                category: 'Форма',
                age_group: '7-12 лет',
                tags: 'hot,sale',
                image: ''
            },
            {
                id: '4',
                name: 'Детское банное полотенце',
                price: '890',
                category: 'Банные',
                age_group: '0-16 лет',
                tags: 'new',
                image: ''
            },
            {
                id: '5',
                name: 'Пуховик женский',
                price: '4590',
                sale_price: '3890',
                category: 'Одежда',
                age_group: '16-45 лет',
                tags: 'sale',
                image: ''
            },
            {
                id: '6',
                name: 'Скатерть детская',
                price: '1290',
                category: 'Для дома',
                age_group: 'all',
                tags: 'new',
                image: ''
            },
            {
                id: '7',
                name: 'Джинсы детские',
                price: '1590',
                sale_price: '1290',
                category: 'Одежда',
                age_group: '4-8 лет',
                tags: 'hot,sale',
                image: ''
            },
            {
                id: '8',
                name: 'Футболка с принтом',
                price: '790',
                category: 'Одежда',
                age_group: '2-10 лет',
                tags: 'new',
                image: ''
            }
        ];

        this.displayFeaturedProducts();
    }

    // Корзина
    loadCart() {
        return JSON.parse(localStorage.getItem('ballano-cart')) || [];
    }

    saveCart() {
        localStorage.setItem('ballano-cart', JSON.stringify(this.cart));
    }

    addToCart(productId) {
        const product = this.products.find(p => p.id === productId);
        if (!product) return;

        const finalPrice = this.applyLoyaltyDiscount(product.sale_price || product.price);
        
        const cartItem = this.cart.find(item => item.id === productId);
        
        if (cartItem) {
            cartItem.quantity += 1;
        } else {
            this.cart.push({
                id: product.id,
                name: product.name,
                price: finalPrice,
                original_price: product.sale_price || product.price,
                quantity: 1,
                image: product.image
            });
        }

        this.saveCart();
        this.updateCartCount();
        this.showNotification('Товар добавлен в корзину!');
        
        // Обновляем общую сумму покупок для системы лояльности
        this.updateTotalSpent(finalPrice);
    }

    updateTotalSpent(amount) {
        const totalSpent = parseInt(localStorage.getItem('ballano-total-spent')) || 0;
        localStorage.setItem('ballano-total-spent', totalSpent + amount);
        
        // Пересчитываем скидку
        const newDiscount = this.calculateLoyaltyDiscount();
        if (newDiscount !== this.loyaltyDiscount) {
            this.loyaltyDiscount = newDiscount;
            this.displayLoyaltyInfo();
            this.displayFeaturedProducts(); // Перерисовываем товары с новой скидкой
        }
    }

    updateCartCount() {
        const countElement = document.getElementById('cart-count');
        if (countElement) {
            const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
            countElement.textContent = totalItems;
        }
    }

    showNotification(message) {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--gradient-2);
            color: white;
            padding: 1rem 2rem;
            border-radius: 10px;
            z-index: 10000;
            animation: slideIn 0.3s ease;
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
            backdrop-filter: blur(10px);
            border: 1px solid var(--glass-border);
            font-weight: bold;
        `;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 3000);
    }

    // Чат с поддержкой
    toggleChat() {
        const chatWindow = document.getElementById('chatWindow');
        this.chatOpen = !this.chatOpen;
        
        if (this.chatOpen) {
            chatWindow.classList.add('active');
        } else {
            chatWindow.classList.remove('active');
        }
    }

    sendQuickQuestion(question) {
        this.addMessage(question, 'user');
        
        // Имитация ответа поддержки
        setTimeout(() => {
            const responses = {
                'Есть ли доставка в мой город?': 'Доставляем по всей России! Укажите ваш город для уточнения сроков.',
                'Какой размер выбрать?': 'Рекомендуем смотреть размерную сетку для каждой модели. Есть таблицы по возрастам.',
                'Есть скидки для опта?': 'Да! Для оптовых заказов от 50 000₽ предоставляем специальные цены.'
            };
            
            const response = responses[question] || 'Спасибо за вопрос! Наш специалист скоро свяжется с вами.';
            this.addMessage(response, 'bot');
        }, 1000);
    }

    sendMessage() {
        const input = document.getElementById('chatInput');
        const message = input.value.trim();
        
        if (message) {
            this.addMessage(message, 'user');
            input.value = '';
            
            // Имитация ответа
            setTimeout(() => {
                this.addMessage('Понял ваш вопрос! Специалист свяжется в течение 5 минут.', 'bot');
            }, 1500);
        }
    }

    addMessage(text, sender) {
        const messagesContainer = document.getElementById('chatMessages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        
        if (sender === 'bot') {
            messageDiv.innerHTML = `
                <div class="message-avatar">👋</div>
                <div class="message-content">
                    <div class="message-text">${text}</div>
                </div>
            `;
        } else {
            messageDiv.innerHTML = `
                <div class="message-content" style="margin-left: auto; max-width: 80%;">
                    <div class="message-text" style="background: var(--accent-1); color: white;">${text}</div>
                </div>
            `;
        }
        
        messagesContainer.appendChild(messageDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    setupEventListeners() {
        // Enter для чата
        const chatInput = document.getElementById('chatInput');
        if (chatInput) {
            chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.sendMessage();
                }
            });
        }
        
        // Закрытие чата по клику вне области
        document.addEventListener('click', (e) => {
            const chatWindow = document.getElementById('chatWindow');
            const chatButton = document.querySelector('.chat-button');
            
            if (this.chatOpen && 
                !chatWindow.contains(e.target) && 
                !chatButton.contains(e.target)) {
                this.toggleChat();
            }
        });
    }

    setupSmoothScroll() {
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
    }
}

// Анимации CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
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
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    @keyframes slideDown {
        from {
            transform: translateY(-100%);
            opacity: 0;
        }
        to {
            transform: translateY(0);
            opacity: 1;
        }
    }
    
    .product-card {
        animation: fadeInUp 0.6s ease;
    }
    
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .loyalty-banner {
        animation: slideDown 0.3s ease;
    }
`;
document.head.appendChild(style);

// Инициализация приложения
const app = new BallanoApp();