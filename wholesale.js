// Wholesale Page JavaScript - ИСПРАВЛЕННЫЙ

document.addEventListener('DOMContentLoaded', function() {
    // Инициализация калькулятора оптовых цен
    initCalculator();
    
    // Инициализация многошаговой формы
    initMultiStepForm();
    
    // Инициализация модальных окон
    initModals();
    
    // Инициализация взаимодействия с тарифами
    initPricing();
    
    // Инициализация анимаций при прокрутке
    initScrollAnimations();
});

// Калькулятор оптовых цен с кастомным ползунком - ИСПРАВЛЕН
function initCalculator() {
    const orderAmount = document.getElementById('order-amount');
    const amountValue = document.getElementById('amount-value');
    const category = document.getElementById('category');
    const region = document.getElementById('region');
    const discountValue = document.getElementById('discount-value');
    const savingValue = document.getElementById('saving-value');
    const totalValue = document.getElementById('total-value');
    const exportPdfBtn = document.getElementById('export-pdf');
    
    // Инициализация кастомного ползунка
    initCustomRange();
    
    // Пересчет при изменении категории или региона
    category.addEventListener('change', calculateDiscount);
    region.addEventListener('change', calculateDiscount);
    
    // Функция расчета скидки
    function calculateDiscount() {
        const amount = parseInt(orderAmount.value);
        const selectedCategory = category.value;
        const selectedRegion = region.value;
        
        // Базовая скидка в зависимости от суммы
        let discount = 0;
        if (amount >= 50000 && amount < 100000) discount = 15;
        else if (amount >= 100000 && amount < 200000) discount = 20;
        else if (amount >= 200000 && amount < 300000) discount = 25;
        else if (amount >= 300000 && amount < 400000) discount = 30;
        else if (amount >= 400000) discount = 35;
        
        // Корректировка скидки в зависимости от категории
        if (selectedCategory === 'shoes') discount += 2;
        if (selectedCategory === 'uniform') discount += 3;
        
        // Корректировка скидки в зависимости от региона
        if (selectedRegion === 'far-east') discount -= 2;
        if (selectedRegion === 'siberia') discount -= 1;
        
        // Ограничение скидки
        discount = Math.max(15, Math.min(40, discount));
        
        const saving = Math.round(amount * discount / 100);
        const total = amount - saving;
        
        // Обновление UI
        discountValue.textContent = `${discount}%`;
        savingValue.textContent = formatCurrency(saving);
        totalValue.textContent = formatCurrency(total);
    }
    
    // Функция для кастомного ползунка - ИСПРАВЛЕНА
    function initCustomRange() {
        const rangeInput = document.getElementById('order-amount');
        const rangeThumb = document.getElementById('range-thumb');
        const rangeFill = document.getElementById('range-fill');
        const amountValue = document.getElementById('amount-value');
        
        function updateRangeUI() {
            const value = rangeInput.value;
            const min = rangeInput.min;
            const max = rangeInput.max;
            const percentage = ((value - min) / (max - min)) * 100;
            
            // Обновление позиции бегунка и заполнения
            rangeThumb.style.left = `${percentage}%`;
            rangeFill.style.width = `${percentage}%`;
            
            // Обновление отображаемого значения
            amountValue.textContent = formatCurrency(parseInt(value));
            
            // Вызов расчета скидки
            calculateDiscount();
        }
        
        // Инициализация
        updateRangeUI();
        
        // Обработчики событий для input
        rangeInput.addEventListener('input', updateRangeUI);
        
        // Drag functionality для бегунка
        let isDragging = false;
        
        rangeThumb.addEventListener('mousedown', (e) => {
            isDragging = true;
            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp);
            e.preventDefault();
        });
        
        function onMouseMove(e) {
            if (!isDragging) return;
            
            const rangeContainer = document.querySelector('.range-container');
            const rect = rangeContainer.getBoundingClientRect();
            let percentage = ((e.clientX - rect.left) / rect.width) * 100;
            percentage = Math.max(0, Math.min(100, percentage));
            
            const value = Math.round((percentage / 100) * (rangeInput.max - rangeInput.min)) + parseInt(rangeInput.min);
            rangeInput.value = value;
            updateRangeUI();
        }
        
        function onMouseUp() {
            isDragging = false;
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        }
        
        // Touch events для мобильных устройств
        rangeThumb.addEventListener('touchstart', (e) => {
            isDragging = true;
            e.preventDefault();
            document.addEventListener('touchmove', onTouchMove);
            document.addEventListener('touchend', onTouchEnd);
        });
        
        function onTouchMove(e) {
            if (!isDragging) return;
            e.preventDefault();
            
            const rangeContainer = document.querySelector('.range-container');
            const rect = rangeContainer.getBoundingClientRect();
            let percentage = ((e.touches[0].clientX - rect.left) / rect.width) * 100;
            percentage = Math.max(0, Math.min(100, percentage));
            
            const value = Math.round((percentage / 100) * (rangeInput.max - rangeInput.min)) + parseInt(rangeInput.min);
            rangeInput.value = value;
            updateRangeUI();
        }
        
        function onTouchEnd() {
            isDragging = false;
            document.removeEventListener('touchmove', onTouchMove);
            document.removeEventListener('touchend', onTouchEnd);
        }
    }
    
    // Экспорт расчета в PDF
    exportPdfBtn.addEventListener('click', function() {
        const amount = parseInt(orderAmount.value);
        const discount = discountValue.textContent;
        const saving = savingValue.textContent;
        const total = totalValue.textContent;
        const selectedCategory = category.options[category.selectedIndex].text;
        const selectedRegion = region.options[region.selectedIndex].text;
        
        // В реальном приложении здесь был бы вызов API для генерации PDF
        alert(`Расчет экспортирован в PDF:\n\nКатегория: ${selectedCategory}\nСумма заказа: ${formatCurrency(amount)}\nРегион: ${selectedRegion}\nСкидка: ${discount}\nЭкономия: ${saving}\nИтоговая сумма: ${total}`);
    });
    
    // Инициализация начального расчета
    calculateDiscount();
}

// Многошаговая форма заявки
function initMultiStepForm() {
    const form = document.getElementById('wholesale-application');
    const steps = document.querySelectorAll('.form-step');
    const progressFill = document.getElementById('progress-fill');
    const progressSteps = document.querySelectorAll('.progress-step');
    const nextButtons = document.querySelectorAll('.btn-next');
    const prevButtons = document.querySelectorAll('.btn-prev');
    let currentStep = 1;
    
    // Валидация ИНН
    const innInput = document.getElementById('inn');
    innInput.addEventListener('blur', validateINN);
    
    function validateINN() {
        const inn = innInput.value.trim();
        const innRegex = /^\d{10}$|^\d{12}$/;
        
        if (!innRegex.test(inn)) {
            showError(innInput, 'ИНН должен содержать 10 или 12 цифр');
            return false;
        } else {
            clearError(innInput);
            return true;
        }
    }
    
    // Переход к следующему шагу
    nextButtons.forEach(button => {
        button.addEventListener('click', function() {
            const nextStep = parseInt(this.getAttribute('data-next'));
            
            // Валидация текущего шага перед переходом
            if (validateStep(currentStep)) {
                goToStep(nextStep);
            }
        });
    });
    
    // Возврат к предыдущему шагу
    prevButtons.forEach(button => {
        button.addEventListener('click', function() {
            const prevStep = parseInt(this.getAttribute('data-prev'));
            goToStep(prevStep);
        });
    });
    
    // Функция перехода к определенному шагу
    function goToStep(step) {
        // Скрыть все шаги
        steps.forEach(s => s.classList.remove('active'));
        progressSteps.forEach(s => s.classList.remove('active'));
        
        // Показать целевой шаг
        document.getElementById(`step-${step}`).classList.add('active');
        document.querySelector(`.progress-step[data-step="${step}"]`).classList.add('active');
        
        // Обновить прогресс-бар
        const progressPercentage = (step - 1) / (steps.length - 1) * 100;
        progressFill.style.width = `${progressPercentage}%`;
        
        currentStep = step;
    }
    
    // Валидация шага формы
    function validateStep(step) {
        const currentStepElement = document.getElementById(`step-${step}`);
        const requiredInputs = currentStepElement.querySelectorAll('[required]');
        let isValid = true;
        
        requiredInputs.forEach(input => {
            if (!input.value.trim()) {
                showError(input, 'Это поле обязательно для заполнения');
                isValid = false;
            } else {
                clearError(input);
            }
        });
        
        // Специфическая валидация для шага 1 (ИНН)
        if (step === 1) {
            isValid = validateINN() && isValid;
        }
        
        return isValid;
    }
    
    // Показать ошибку поля
    function showError(input, message) {
        clearError(input);
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'form-error';
        errorDiv.textContent = message;
        errorDiv.style.color = '#e74c3c';
        errorDiv.style.fontSize = '0.8rem';
        errorDiv.style.marginTop = '5px';
        
        input.parentNode.appendChild(errorDiv);
        input.style.borderColor = '#e74c3c';
    }
    
    // Очистить ошибку поля
    function clearError(input) {
        const errorDiv = input.parentNode.querySelector('.form-error');
        if (errorDiv) {
            errorDiv.remove();
        }
        input.style.borderColor = '';
    }
    
    // Обработка отправки формы
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (validateStep(currentStep)) {
            // Сбор данных формы
            const formData = new FormData(form);
            const data = Object.fromEntries(formData);
            
            // В реальном приложении здесь был бы AJAX-запрос к серверу
            console.log('Данные формы:', data);
            
            // Показать сообщение об успехе
            showSuccessMessage();
            
            // Сохранить данные в localStorage (как черновик)
            saveDraft(data);
        }
    });
    
    // Показать сообщение об успешной отправке
    function showSuccessMessage() {
        const formContainer = document.querySelector('.application-form');
        formContainer.innerHTML = `
            <div class="success-message" style="text-align: center; padding: 60px 20px;">
                <div class="success-icon" style="font-size: 4rem; color: #8B9A46; margin-bottom: 20px;">
                    <i class="fas fa-check-circle"></i>
                </div>
                <h3 style="color: #0A0F2D; margin-bottom: 15px;">Заявка успешно отправлена!</h3>
                <p style="color: rgba(10, 15, 45, 0.8); margin-bottom: 30px;">
                    Наш менеджер свяжется с вами в течение 1 рабочего дня для уточнения деталей и подготовки коммерческого предложения.
                </p>
                <button class="btn btn-primary" onclick="location.reload()">Отправить новую заявку</button>
            </div>
        `;
    }
    
    // Сохранение черновика в localStorage
    function saveDraft(data) {
        try {
            localStorage.setItem('wholesale_draft', JSON.stringify(data));
        } catch (e) {
            console.error('Не удалось сохранить черновик:', e);
        }
    }
    
    // Загрузка черновика из localStorage
    function loadDraft() {
        try {
            const draft = localStorage.getItem('wholesale_draft');
            if (draft) {
                const data = JSON.parse(draft);
                
                // Заполнение полей формы данными из черновика
                Object.keys(data).forEach(key => {
                    const input = form.querySelector(`[name="${key}"]`);
                    if (input) {
                        if (input.type === 'checkbox') {
                            input.checked = data[key].includes(input.value);
                        } else {
                            input.value = data[key];
                        }
                    }
                });
                
                // Показать уведомление о загруженном черновике
                showDraftNotification();
            }
        } catch (e) {
            console.error('Не удалось загрузить черновик:', e);
        }
    }
    
    // Показать уведомление о загруженном черновике
    function showDraftNotification() {
        const notification = document.createElement('div');
        notification.className = 'draft-notification';
        notification.innerHTML = `
            <div style="background: #e3f2fd; border: 1px solid #2196f3; border-radius: 8px; padding: 15px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center;">
                <span>Загружена неотправленная заявка. Вы можете продолжить заполнение.</span>
                <button id="clear-draft" style="background: none; border: none; color: #2196f3; cursor: pointer; font-weight: bold;">Очистить</button>
            </div>
        `;
        
        form.parentNode.insertBefore(notification, form);
        
        document.getElementById('clear-draft').addEventListener('click', function() {
            localStorage.removeItem('wholesale_draft');
            location.reload();
        });
    }
    
    // Загрузить черновик при загрузке страницы
    loadDraft();
}

// Инициализация модальных окон
function initModals() {
    const calculatorModal = document.getElementById('calculator-modal');
    const openCalculatorBtn = document.getElementById('open-calculator');
    const closeModalBtn = document.querySelector('.modal-close');
    const getPriceBtn = document.getElementById('get-price');
    
    // Открытие модального окна калькулятора
    if (openCalculatorBtn) {
        openCalculatorBtn.addEventListener('click', function() {
            calculatorModal.style.display = 'block';
            document.body.style.overflow = 'hidden';
        });
    }
    
    // Закрытие модального окна
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', function() {
            calculatorModal.style.display = 'none';
            document.body.style.overflow = 'auto';
        });
    }
    
    // Закрытие при клике вне модального окна
    window.addEventListener('click', function(e) {
        if (e.target === calculatorModal) {
            calculatorModal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    });
    
    // Получение прайс-листа
    if (getPriceBtn) {
        getPriceBtn.addEventListener('click', function() {
            // В реальном приложении здесь был бы запрос к серверу для скачивания файла
            alert('Прайс-лист отправлен на вашу электронную почту. Проверьте папку "Входящие" или "Спам".');
        });
    }
}

// Инициализация взаимодействия с тарифами
function initPricing() {
    const pricingButtons = document.querySelectorAll('.pricing-column button');
    
    pricingButtons.forEach(button => {
        button.addEventListener('click', function() {
            const plan = this.getAttribute('data-plan');
            
            // Прокрутка к форме заявки
            document.querySelector('.wholesale-form').scrollIntoView({
                behavior: 'smooth'
            });
            
            // Установка выбранного тарифа в форму
            setTimeout(() => {
                // В реальном приложении здесь была бы логика предзаполнения формы
                alert(`Выбран тариф: ${plan.toUpperCase()}. Теперь заполните заявку для получения коммерческого предложения.`);
            }, 1000);
        });
    });
}

// Вспомогательная функция для форматирования валюты
function formatCurrency(amount) {
    return new Intl.NumberFormat('ru-RU', {
        style: 'currency',
        currency: 'RUB',
        minimumFractionDigits: 0
    }).format(amount);
}

// Анимации при прокрутке
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Наблюдаемые элементы
    const animatedElements = document.querySelectorAll('.benefit-card, .pricing-column, .step, .case-study');
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        observer.observe(el);
    });
}