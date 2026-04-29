// Логика для страницы каталога
class CatalogManager {
    constructor() {
        this.products = [];
        this.filteredProducts = [];
        this.currentPage = 1;
        this.productsPerPage = 12;
        this.currentView = 'grid';
        this.filters = {
            price: { min: 0, max: 10000 },
            age: [],
            category: [],
            color: [],
            size: [],
            tag: [],
            brand: [],
            season: [],
            quickFilter: null
        };
        
        this.init();
    }

    async init() {
        await this.loadProducts();
        this.setupEventListeners();
        this.applyURLFilters();
        this.renderProducts();
        this.loadHotOffers();
    }

    async loadProducts() {
        try {
            // Пытаемся загрузить из CSV
            const response = await fetch('data/products.csv');
            if (response.ok) {
                const csvData = await response.text();
                this.products = this.parseCSV(csvData);
            } else {
                // Загружаем демо-данные если CSV недоступен
                this.loadSampleProducts();
            }
        } catch (error) {
            console.error('Ошибка загрузки товаров:', error);
            this.loadSampleProducts();
        }
    }

    parseCSV(csv) {
        const lines = csv.split('\n');
        const headers = lines[0].split(',').map(h => h.trim());
        
        return lines.slice(1)
            .filter(line => line.trim())
            .map(line => {
                const values = line.split(',').map(v => v.trim());
                const product = {};
                headers.forEach((header, index) => {
                    product[header] = values[index] || '';
                });
                
                // Преобразуем числовые поля
                product.price = parseInt(product.price) || 0;
                product.sale_price = product.sale_price ? parseInt(product.sale_price) : null;
                
                // Парсим массивы
                if (product.tags) {
                    product.tags = product.tags.split(';').map(tag => tag.trim());
                }
                if (product.sizes) {
                    product.sizes = product.sizes.split(';').map(size => size.trim());
                }
                if (product.colors) {
                    product.colors = product.colors.split(';').map(color => color.trim());
                }
                
                return product;
            });
    }

    loadSampleProducts() {
        this.products = [
            {
                id: '1',
                name: 'Детский зимний комбинезон Ballano',
                price: 2990,
                sale_price: 2490,
                category: 'clothing',
                age_group: '4-6',
                tags: ['hot', 'sale'],
                colors: ['blue', 'red'],
                sizes: ['104', '110', '116'],
                brand: 'ballano',
                season: 'winter',
                image: '',
                description: 'Теплый зимний комбинезон для активных игр на улице'
            },
            {
                id: '2',
                name: 'Хлопковая пижама с принтом',
                price: 1290,
                sale_price: null,
                category: 'clothing',
                age_group: '2-4',
                tags: ['new'],
                colors: ['pink', 'blue'],
                sizes: ['92', '98', '104'],
                brand: 'ballano',
                season: 'all',
                image: '',
                description: 'Мягкая хлопковая пижама для комфортного сна'
            },
            {
                id: '3',
                name: 'Школьный костюм классический',
                price: 3590,
                sale_price: 2790,
                category: 'uniform',
                age_group: '7-12',
                tags: ['hot', 'sale'],
                colors: ['blue', 'black', 'gray'],
                sizes: ['122', '128', '134', '140'],
                brand: 'ballano',
                season: 'all',
                image: '',
                description: 'Стильный школьный костюм для ежедневной носки'
            },
            {
                id: '4',
                name: 'Детские кроссовки спортивные',
                price: 1890,
                sale_price: 1590,
                category: 'shoes',
                age_group: '4-8',
                tags: ['sale'],
                colors: ['blue', 'black', 'red'],
                sizes: ['28', '29', '30', '31'],
                brand: 'ballano',
                season: 'all',
                image: '',
                description: 'Удобные кроссовки для активного отдыха'
            },
            {
                id: '5',
                name: 'Пуховик женский утепленный',
                price: 4590,
                sale_price: 3890,
                category: 'clothing',
                age_group: '16-45',
                tags: ['sale', 'new'],
                colors: ['black', 'beige', 'navy'],
                sizes: ['S', 'M', 'L', 'XL'],
                brand: 'ballano',
                season: 'winter',
                image: '',
                description: 'Стильный утепленный пуховик для холодной погоды'
            },
            {
                id: '6',
                name: 'Детское банное полотенце с капюшоном',
                price: 890,
                sale_price: null,
                category: 'bath',
                age_group: '0-16',
                tags: ['new'],
                colors: ['blue', 'pink', 'yellow'],
                sizes: ['one'],
                brand: 'ballano',
                season: 'all',
                image: '',
                description: 'Мягкое банное полотенце с милым капюшоном'
            },
            {
                id: '7',
                name: 'Джинсы детские с накладками',
                price: 1590,
                sale_price: 1290,
                category: 'clothing',
                age_group: '4-8',
                tags: ['hot', 'sale'],
                colors: ['blue', 'black'],
                sizes: ['104', '110', '116', '122'],
                brand: 'ballano',
                season: 'all',
                image: '',
                description: 'Стильные джинсы с модными накладками'
            },
            {
                id: '8',
                name: 'Футболка с принтом "Супергерой"',
                price: 790,
                sale_price: null,
                category: 'clothing',
                age_group: '2-10',
                tags: ['new'],
                colors: ['red', 'blue', 'black'],
                sizes: ['92', '98', '104', '110', '116'],
                brand: 'ballano',
                season: 'summer',
                image: '',
                description: 'Яркая футболка с любимыми супергероями'
            },
            {
                id: '9',
                name: 'Термобелье детское',
                price: 1290,
                sale_price: 990,
                category: 'clothing',
                age_group: '2-12',
                tags: ['hot'],
                colors: ['white', 'black'],
                sizes: ['92', '98', '104', '110', '116', '122'],
                brand: 'ballano',
                season: 'winter',
                image: '',
                description: 'Теплое термобелье для активных зимних прогулок'
            },
            {
                id: '10',
                name: 'Платье праздничное',
                price: 2190,
                sale_price: 1790,
                category: 'clothing',
                age_group: '3-8',
                tags: ['sale'],
                colors: ['pink', 'purple', 'white'],
                sizes: ['98', '104', '110', '116'],
                brand: 'ballano',
                season: 'all',
                image: '',
                description: 'Нарядное платье для особых occasions'
            },
            {
                id: '11',
                name: 'Спортивный костюм',
                price: 2490,
                sale_price: 1990,
                category: 'clothing',
                age_group: '6-14',
                tags: ['sale', 'new'],
                colors: ['blue', 'black', 'gray'],
                sizes: ['116', '122', '128', '134', '140'],
                brand: 'ballano',
                season: 'all',
                image: '',
                description: 'Удобный спортивный костюм для тренировок'
            },
            {
                id: '12',
                name: 'Шапка и шарф зимний набор',
                price: 890,
                sale_price: 690,
                category: 'clothing',
                age_group: '2-10',
                tags: ['sale'],
                colors: ['blue', 'pink', 'red'],
                sizes: ['one'],
                brand: 'ballano',
                season: 'winter',
                image: '',
                description: 'Теплый зимний набор для защиты от холода'
            }
        ];
    }

    setupEventListeners() {
        // Переключение вида
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
                e.currentTarget.classList.add('active');
                this.currentView = e.currentTarget.dataset.view;
                document.getElementById('productsGrid').dataset.view = this.currentView;
            });
        });

        // Сортировка
        document.getElementById('sortToggle').addEventListener('click', () => {
            this.showSortDropdown();
        });

        // Фильтры цены
        const minPriceInput = document.getElementById('minPrice');
        const maxPriceInput = document.getElementById('maxPrice');
        const rangeMin = document.getElementById('rangeMin');
        const rangeMax = document.getElementById('rangeMax');

        [minPriceInput, maxPriceInput, rangeMin, rangeMax].forEach(input => {
            input.addEventListener('input', () => {
                this.updatePriceFilters();
            });
        });

        // Чекбоксы фильтров
        document.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                this.updateFilters();
            });
        });

        // Быстрые фильтры
        document.querySelectorAll('.quick-filter').forEach(filter => {
            filter.addEventListener('click', (e) => {
                document.querySelectorAll('.quick-filter').forEach(f => f.classList.remove('active'));
                e.currentTarget.classList.add('active');
                this.filters.quickFilter = e.currentTarget.dataset.filter;
                this.applyFilters();
            });
        });

        // Сброс фильтров
        document.getElementById('clearFilters').addEventListener('click', () => {
            this.clearFilters();
        });

        // Мобильные фильтры
        document.getElementById('mobileFilterToggle').addEventListener('click', () => {
            document.getElementById('filtersSidebar').classList.toggle('active');
        });

        // Закрытие горячих предложений
        document.getElementById('closeHotOffers').addEventListener('click', () => {
            document.getElementById('floatingHotOffers').style.display = 'none';
        });

        // Закрытие модального окна
        document.getElementById('modalClose').addEventListener('click', () => {
            document.getElementById('quickViewModal').classList.remove('active');
        });

        // Пагинация
        document.addEventListener('click', (e) => {
            if (e.target.closest('.pagination-btn')) {
                const btn = e.target.closest('.pagination-btn');
                if (btn.classList.contains('prev')) {
                    this.previousPage();
                } else if (btn.classList.contains('next')) {
                    this.nextPage();
                }
            } else if (e.target.closest('.pagination-number')) {
                const page = parseInt(e.target.closest('.pagination-number').textContent);
                this.goToPage(page);
            }
        });

        // Закрытие фильтров при клике вне области на мобильных
        document.addEventListener('click', (e) => {
            const filtersSidebar = document.getElementById('filtersSidebar');
            const mobileToggle = document.getElementById('mobileFilterToggle');
            
            if (filtersSidebar.classList.contains('active') && 
                !filtersSidebar.contains(e.target) && 
                !mobileToggle.contains(e.target)) {
                filtersSidebar.classList.remove('active');
            }
        });
    }

    updatePriceFilters() {
        const minPrice = Math.min(
            parseInt(document.getElementById('minPrice').value) || 0,
            parseInt(document.getElementById('rangeMin').value)
        );
        const maxPrice = Math.max(
            parseInt(document.getElementById('maxPrice').value) || 10000,
            parseInt(document.getElementById('rangeMax').value)
        );

        this.filters.price = { min: minPrice, max: maxPrice };
        this.applyFilters();
    }

    updateFilters() {
        // Собираем все активные фильтры
        this.filters.age = this.getCheckedValues('age');
        this.filters.category = this.getCheckedValues('category');
        this.filters.color = this.getCheckedValues('color');
        this.filters.size = this.getCheckedValues('size');
        this.filters.tag = this.getCheckedValues('tag');
        this.filters.brand = this.getCheckedValues('brand');
        this.filters.season = this.getCheckedValues('season');

        this.applyFilters();
    }

    getCheckedValues(name) {
        const checkboxes = document.querySelectorAll(`input[name="${name}"]:checked`);
        return Array.from(checkboxes).map(cb => cb.value);
    }

    applyFilters() {
        this.filteredProducts = this.products.filter(product => {
            return (
                this.checkPrice(product) &&
                this.checkAge(product) &&
                this.checkCategory(product) &&
                this.checkColor(product) &&
                this.checkSize(product) &&
                this.checkTag(product) &&
                this.checkBrand(product) &&
                this.checkSeason(product) &&
                this.checkQuickFilter(product)
            );
        });

        this.currentPage = 1;
        this.renderProducts();
        this.updateURL();
    }

    checkPrice(product) {
        const price = product.sale_price || product.price;
        return price >= this.filters.price.min && price <= this.filters.price.max;
    }

    checkAge(product) {
        if (this.filters.age.length === 0) return true;
        return this.filters.age.includes(product.age_group);
    }

    checkCategory(product) {
        if (this.filters.category.length === 0) return true;
        return this.filters.category.includes(product.category);
    }

    checkColor(product) {
        if (this.filters.color.length === 0) return true;
        return this.filters.color.some(color => product.colors.includes(color));
    }

    checkSize(product) {
        if (this.filters.size.length === 0) return true;
        return this.filters.size.some(size => product.sizes.includes(size));
    }

    checkTag(product) {
        if (this.filters.tag.length === 0) return true;
        return this.filters.tag.some(tag => product.tags.includes(tag));
    }

    checkBrand(product) {
        if (this.filters.brand.length === 0) return true;
        return this.filters.brand.includes(product.brand);
    }

    checkSeason(product) {
        if (this.filters.season.length === 0) return true;
        return this.filters.season.includes(product.season);
    }

    checkQuickFilter(product) {
        if (!this.filters.quickFilter) return true;
        
        switch (this.filters.quickFilter) {
            case 'hot':
                return product.tags.includes('hot');
            case 'new':
                return product.tags.includes('new');
            case 'sale':
                return product.sale_price !== null;
            case 'fast-delivery':
                return true; // Все товары с быстрой доставкой
            default:
                return true;
        }
    }

    clearFilters() {
        // Сбрасываем все чекбоксы
        document.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
            checkbox.checked = false;
        });

        // Сбрасываем цену
        document.getElementById('minPrice').value = '0';
        document.getElementById('maxPrice').value = '10000';
        document.getElementById('rangeMin').value = '0';
        document.getElementById('rangeMax').value = '10000';

        // Сбрасываем быстрые фильтры
        document.querySelectorAll('.quick-filter').forEach(filter => {
            filter.classList.remove('active');
        });
        document.querySelector('.quick-filter[data-filter="hot"]').classList.add('active');

        // Сбрасываем фильтры
        this.filters = {
            price: { min: 0, max: 10000 },
            age: [],
            category: [],
            color: [],
            size: [],
            tag: [],
            brand: [],
            season: [],
            quickFilter: 'hot'
        };

        this.applyFilters();
    }

    renderProducts() {
        const grid = document.getElementById('productsGrid');
        const startIndex = (this.currentPage - 1) * this.productsPerPage;
        const endIndex = startIndex + this.productsPerPage;
        const productsToShow = this.filteredProducts.slice(startIndex, endIndex);

        // Обновляем счетчик
        document.getElementById('product-count').textContent = 
            `${this.filteredProducts.length} товаров`;

        if (productsToShow.length === 0) {
            grid.innerHTML = `
                <div class="no-products" style="grid-column: 1/-1; text-align: center; padding: 4rem;">
                    <h3>Товары не найдены</h3>
                    <p>Попробуйте изменить параметры фильтрации</p>
                    <button class="btn btn-primary" onclick="catalog.clearFilters()">
                        Сбросить фильтры
                    </button>
                </div>
            `;
        } else {
            grid.innerHTML = productsToShow.map(product => this.createProductCard(product)).join('');
        }

        this.setupProductInteractions();
        this.renderPagination();
    }

    createProductCard(product) {
        const isOnSale = product.sale_price !== null;
        const badges = product.tags.map(tag => {
            switch(tag) {
                case 'hot': return '<span class="product-badge hot">🔥 Хит</span>';
                case 'new': return '<span class="product-badge new">🆕 Новинка</span>';
                case 'sale': return '<span class="product-badge sale">💎 Скидка</span>';
                default: return '';
            }
        }).join('');

        return `
            <div class="product-card" data-id="${product.id}">
                <div class="product-image" onclick="catalog.showQuickView('${product.id}')">
                    ${product.image ? 
                        `<img src="${product.image}" alt="${product.name}">` : 
                        '🛍️ Изображение товара'
                    }
                    <div class="product-badges">
                        ${badges}
                    </div>
                    <button class="quick-view-btn" onclick="event.stopPropagation(); catalog.showQuickView('${product.id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                </div>
                <div class="product-content">
                    <h3 class="product-title" onclick="catalog.showQuickView('${product.id}')">${product.name}</h3>
                    <div class="product-price">
                        ${isOnSale ? `
                            ${product.sale_price}₽
                            <span class="product-old-price">${product.price}₽</span>
                        ` : `${product.price}₽`}
                    </div>
                    <div class="product-meta">
                        <span class="product-category">${this.getCategoryName(product.category)}</span>
                        <span class="product-age">${product.age_group} лет</span>
                    </div>
                    <div class="product-actions">
                        <button class="btn-cart" onclick="app.addToCart('${product.id}')">
                            <i class="fas fa-shopping-cart"></i>
                            В корзину
                        </button>
                        <button class="btn-favorite" onclick="catalog.toggleFavorite('${product.id}')">
                            <i class="far fa-heart"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    getCategoryName(category) {
        const categories = {
            'clothing': 'Одежда',
            'shoes': 'Обувь',
            'uniform': 'Форма',
            'home': 'Для дома',
            'bath': 'Банные'
        };
        return categories[category] || category;
    }

    setupProductInteractions() {
        // Обработчики для карточек товаров
        document.querySelectorAll('.product-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (!e.target.closest('.btn-cart') && !e.target.closest('.btn-favorite') && !e.target.closest('.quick-view-btn')) {
                    const productId = card.dataset.id;
                    this.showQuickView(productId);
                }
            });
        });
    }

    showQuickView(productId) {
        const product = this.products.find(p => p.id === productId);
        if (!product) return;

        const similarProducts = this.getSimilarProducts(product);
        const modalBody = document.getElementById('modalBody');

        modalBody.innerHTML = `
            <div class="quick-view-content">
                <div class="product-gallery">
                    <div class="main-image">
                        ${product.image ? 
                            `<img src="${product.image}" alt="${product.name}">` : 
                            '<div style="width: 100%; height: 400px; background: var(--gradient-1); display: flex; align-items: center; justify-content: center; color: white; border-radius: 15px;">🛍️ Изображение товара</div>'
                        }
                    </div>
                </div>
                <div class="product-details">
                    <h2>${product.name}</h2>
                    <div class="product-price-large">
                        ${product.sale_price ? `
                            <span class="current-price">${product.sale_price}₽</span>
                            <span class="old-price">${product.price}₽</span>
                            <span class="discount">-${Math.round((1 - product.sale_price/product.price) * 100)}%</span>
                        ` : `
                            <span class="current-price">${product.price}₽</span>
                        `}
                    </div>
                    
                    <div class="product-info">
                        <div class="info-item">
                            <strong>Категория:</strong>
                            <span>${this.getCategoryName(product.category)}</span>
                        </div>
                        <div class="info-item">
                            <strong>Возраст:</strong>
                            <span>${product.age_group} лет</span>
                        </div>
                        <div class="info-item">
                            <strong>Бренд:</strong>
                            <span>${product.brand}</span>
                        </div>
                        <div class="info-item">
                            <strong>Сезон:</strong>
                            <span>${this.getSeasonName(product.season)}</span>
                        </div>
                    </div>

                    ${product.colors && product.colors.length > 0 ? `
                        <div class="color-selection">
                            <strong>Цвета:</strong>
                            <div class="color-options">
                                ${product.colors.map(color => `
                                    <span class="color-dot" style="background: ${this.getColorValue(color)}" title="${this.getColorName(color)}"></span>
                                `).join('')}
                            </div>
                        </div>
                    ` : ''}

                    ${product.sizes && product.sizes.length > 0 ? `
                        <div class="size-selection">
                            <strong>Размеры:</strong>
                            <div class="size-options">
                                ${product.sizes.map(size => `
                                    <label class="size-option">
                                        <input type="radio" name="size" value="${size}">
                                        <span class="size-label">${size}</span>
                                    </label>
                                `).join('')}
                            </div>
                        </div>
                    ` : ''}

                    <div class="product-description">
                        <p>${product.description || 'Качественный товар от турецкого производителя.'}</p>
                    </div>

                    <div class="product-actions-large">
                        <button class="btn btn-primary" onclick="app.addToCart('${product.id}')">
                            <i class="fas fa-shopping-cart"></i>
                            Добавить в корзину
                        </button>
                        <button class="btn btn-secondary" onclick="catalog.toggleFavorite('${product.id}')">
                            <i class="far fa-heart"></i>
                            В избранное
                        </button>
                    </div>

                    ${similarProducts.length > 0 ? `
                        <div class="similar-products">
                            <h3>Похожие товары</h3>
                            <div class="similar-products-carousel">
                                ${similarProducts.map(similar => `
                                    <div class="similar-product" onclick="catalog.showQuickView('${similar.id}')">
                                        <div class="similar-image">
                                            ${similar.image ? 
                                                `<img src="${similar.image}" alt="${similar.name}">` : 
                                                '🛍️'
                                            }
                                        </div>
                                        <div class="similar-info">
                                            <h4>${similar.name}</h4>
                                            <div class="similar-price">
                                                ${similar.sale_price ? `
                                                    ${similar.sale_price}₽
                                                    <span class="similar-old-price">${similar.price}₽</span>
                                                ` : `${similar.price}₽`}
                                            </div>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;

        document.getElementById('quickViewModal').classList.add('active');
    }

    getSimilarProducts(product) {
        return this.products
            .filter(p => p.id !== product.id && 
                   (p.category === product.category || 
                    p.age_group === product.age_group ||
                    p.season === product.season))
            .slice(0, 4);
    }

    getColorValue(color) {
        const colors = {
            'red': '#FF6B6B',
            'blue': '#4ECDC4',
            'light-blue': '#45B7D1',
            'green': '#96CEB4',
            'yellow': '#FFEAA7',
            'purple': '#DDA0DD',
            'orange': '#FFA07A',
            'gray': '#778899',
            'pink': '#FFB6C1',
            'black': '#2C3E50',
            'white': '#FFFFFF',
            'beige': '#F5DEB3',
            'navy': '#34495E'
        };
        return colors[color] || '#CCCCCC';
    }

    getColorName(color) {
        const names = {
            'red': 'Красный',
            'blue': 'Синий',
            'light-blue': 'Голубой',
            'green': 'Зеленый',
            'yellow': 'Желтый',
            'purple': 'Фиолетовый',
            'orange': 'Оранжевый',
            'gray': 'Серый',
            'pink': 'Розовый',
            'black': 'Черный',
            'white': 'Белый',
            'beige': 'Бежевый',
            'navy': 'Темно-синий'
        };
        return names[color] || color;
    }

    getSeasonName(season) {
        const seasons = {
            'winter': 'Зима',
            'spring': 'Весна',
            'summer': 'Лето',
            'autumn': 'Осень',
            'all': 'Всесезонный'
        };
        return seasons[season] || season;
    }

    toggleFavorite(productId) {
        const favorites = JSON.parse(localStorage.getItem('ballano-favorites')) || [];
        const index = favorites.indexOf(productId);
        
        if (index > -1) {
            favorites.splice(index, 1);
        } else {
            favorites.push(productId);
        }
        
        localStorage.setItem('ballano-favorites', JSON.stringify(favorites));
        
        // Обновляем иконку
        const heartIcon = document.querySelector(`[onclick="catalog.toggleFavorite('${productId}')] i`);
        if (heartIcon) {
            if (index > -1) {
                heartIcon.className = 'far fa-heart';
                heartIcon.closest('.btn-favorite').classList.remove('active');
            } else {
                heartIcon.className = 'fas fa-heart';
                heartIcon.closest('.btn-favorite').classList.add('active');
            }
        }
    }

    loadHotOffers() {
        const hotProducts = this.products
            .filter(p => p.tags.includes('hot'))
            .slice(0, 5);

        const container = document.getElementById('hotOffersContent');
        container.innerHTML = hotProducts.map(product => `
            <div class="hot-offer-item" onclick="catalog.showQuickView('${product.id}')">
                <div class="hot-offer-image">
                    ${product.image ? 
                        `<img src="${product.image}" alt="${product.name}">` : 
                        '🔥'
                    }
                </div>
                <div class="hot-offer-info">
                    <div class="hot-offer-title">${product.name}</div>
                    <div class="hot-offer-price">
                        ${product.sale_price ? `
                            ${product.sale_price}₽
                            <span class="hot-offer-old-price">${product.price}₽</span>
                        ` : `${product.price}₽`}
                    </div>
                </div>
            </div>
        `).join('');
    }

    renderPagination() {
        const totalPages = Math.ceil(this.filteredProducts.length / this.productsPerPage);
        const pagination = document.getElementById('pagination');
        const numbersContainer = pagination.querySelector('.pagination-numbers');
        const prevBtn = pagination.querySelector('.prev');
        const nextBtn = pagination.querySelector('.next');

        // Обновляем состояние кнопок
        prevBtn.disabled = this.currentPage === 1;
        nextBtn.disabled = this.currentPage === totalPages;

        // Генерируем номера страниц
        numbersContainer.innerHTML = '';
        for (let i = 1; i <= totalPages; i++) {
            const pageBtn = document.createElement('button');
            pageBtn.className = `pagination-number ${i === this.currentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            numbersContainer.appendChild(pageBtn);
        }
    }

    previousPage() {
        if (this.currentPage > 1) {
            this.currentPage--;
            this.renderProducts();
        }
    }

    nextPage() {
        const totalPages = Math.ceil(this.filteredProducts.length / this.productsPerPage);
        if (this.currentPage < totalPages) {
            this.currentPage++;
            this.renderProducts();
        }
    }

    goToPage(page) {
        const totalPages = Math.ceil(this.filteredProducts.length / this.productsPerPage);
        if (page >= 1 && page <= totalPages) {
            this.currentPage = page;
            this.renderProducts();
        }
    }

    showSortDropdown() {
        // Реализация выпадающего списка сортировки
        const sortOptions = [
            { value: 'popular', label: 'По популярности' },
            { value: 'price-asc', label: 'По возрастанию цены' },
            { value: 'price-desc', label: 'По убыванию цены' },
            { value: 'new', label: 'По новизне' },
            { value: 'name', label: 'По названию' }
        ];

        // Простая реализация - можно улучшить кастомным dropdown
        const selected = sortOptions[0]; // По умолчанию
        document.querySelector('#sortToggle span').textContent = selected.label;
    }

    applyURLFilters() {
        const urlParams = new URLSearchParams(window.location.search);
        
        // Применяем фильтры из URL
        if (urlParams.has('age')) {
            const age = urlParams.get('age');
            const checkbox = document.querySelector(`input[name="age"][value="${age}"]`);
            if (checkbox) checkbox.checked = true;
        }
        
        if (urlParams.has('category')) {
            const category = urlParams.get('category');
            const checkbox = document.querySelector(`input[name="category"][value="${category}"]`);
            if (checkbox) checkbox.checked = true;
        }
        
        if (urlParams.has('season')) {
            const season = urlParams.get('season');
            const checkbox = document.querySelector(`input[name="season"][value="${season}"]`);
            if (checkbox) checkbox.checked = true;
        }
        
        if (urlParams.has('tag')) {
            const tag = urlParams.get('tag');
            const quickFilter = document.querySelector(`.quick-filter[data-filter="${tag}"]`);
            if (quickFilter) {
                document.querySelectorAll('.quick-filter').forEach(f => f.classList.remove('active'));
                quickFilter.classList.add('active');
                this.filters.quickFilter = tag;
            }
        }

        // Обновляем фильтры после применения URL параметров
        setTimeout(() => {
            this.updateFilters();
        }, 100);
    }

    updateURL() {
        const params = new URLSearchParams();
        
        if (this.filters.age.length === 1) params.set('age', this.filters.age[0]);
        if (this.filters.category.length === 1) params.set('category', this.filters.category[0]);
        if (this.filters.season.length === 1) params.set('season', this.filters.season[0]);
        if (this.filters.quickFilter) params.set('tag', this.filters.quickFilter);
        
        const newUrl = params.toString() ? `products.html?${params.toString()}` : 'products.html';
        window.history.replaceState({}, '', newUrl);
    }
}

// Инициализация каталога после загрузки DOM
document.addEventListener('DOMContentLoaded', () => {
    window.catalog = new CatalogManager();
});