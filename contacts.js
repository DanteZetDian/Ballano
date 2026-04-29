// contacts.js - Логика страницы контактов

class ContactPage {
    constructor() {
        this.init();
    }
    
    init() {
        this.initFormValidation();
        this.initFileUpload();
        this.initFAQAccordion();
        this.initCopyToClipboard();
        this.initMap();
    }
    
    // Инициализация валидации формы
    initFormValidation() {
        const form = document.getElementById('contactForm');
        const phoneInput = document.getElementById('phone');
        const emailInput = document.getElementById('email');
        const messageInput = document.getElementById('message');
        
        // Маска для телефона
        if (phoneInput) {
            phoneInput.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\D/g, '');
                if (value.length > 0) {
                    value = value.match(/(\d{0,1})(\d{0,3})(\d{0,3})(\d{0,2})(\d{0,2})/);
                    value = !value[2] ? value[1] : '+7 (' + value[2] + ') ' + value[3] + (value[4] ? '-' + value[4] : '') + (value[5] ? '-' + value[5] : '');
                }
                e.target.value = value;
            });
        }
        
        // Валидация в реальном времени
        if (emailInput) {
            emailInput.addEventListener('blur', () => {
                this.validateEmail(emailInput);
            });
        }
        
        if (messageInput) {
            messageInput.addEventListener('blur', () => {
                this.validateMessage(messageInput);
            });
        }
        
        // Отправка формы
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                if (this.validateForm(form)) {
                    this.submitForm(form);
                }
            });
        }
    }
    
    // Валидация email
    validateEmail(input) {
        const errorElement = document.getElementById('emailError');
        const email = input.value.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        
        if (!email) {
            this.showError(input, errorElement, 'Email обязателен для заполнения');
            return false;
        } else if (!emailRegex.test(email)) {
            this.showError(input, errorElement, 'Введите корректный email');
            return false;
        } else {
            this.hideError(input, errorElement);
            return true;
        }
    }
    
    // Валидация сообщения
    validateMessage(input) {
        const errorElement = document.getElementById('messageError');
        const message = input.value.trim();
        
        if (!message) {
            this.showError(input, errorElement, 'Сообщение обязательно для заполнения');
            return false;
        } else if (message.length < 10) {
            this.showError(input, errorElement, 'Сообщение должно содержать не менее 10 символов');
            return false;
        } else {
            this.hideError(input, errorElement);
            return true;
        }
    }
    
    // Валидация всей формы
    validateForm(form) {
        const emailInput = document.getElementById('email');
        const messageInput = document.getElementById('message');
        
        const isEmailValid = this.validateEmail(emailInput);
        const isMessageValid = this.validateMessage(messageInput);
        
        return isEmailValid && isMessageValid;
    }
    
    // Показать ошибку
    showError(input, errorElement, message) {
        input.style.borderColor = '#ff6b6b';
        errorElement.textContent = message;
        errorElement.classList.add('show');
    }
    
    // Скрыть ошибку
    hideError(input, errorElement) {
        input.style.borderColor = '';
        errorElement.classList.remove('show');
    }
    
    // Отправка формы
    submitForm(form) {
        const formData = new FormData(form);
        const submitButton = form.querySelector('button[type="submit"]');
        const originalText = submitButton.textContent;
        
        // Показать состояние загрузки
        submitButton.textContent = 'Отправка...';
        submitButton.disabled = true;
        
        // Имитация отправки на сервер
        setTimeout(() => {
            // В реальном приложении здесь будет fetch запрос
            console.log('Форма отправлена:', Object.fromEntries(formData));
            
            // Показать сообщение об успехе
            this.showSuccessMessage();
            
            // Сбросить форму
            form.reset();
            this.clearFilePreview();
            
            // Восстановить кнопку
            submitButton.textContent = originalText;
            submitButton.disabled = false;
        }, 2000);
    }
    
    // Показать сообщение об успешной отправке
    showSuccessMessage() {
        // Создать и показать toast сообщение
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.textContent = 'Сообщение успешно отправлено! Мы свяжемся с вами в ближайшее время.';
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--accent-1);
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 10px;
            z-index: 1000;
            box-shadow: 0 5px 15px rgba(0,0,0,0.3);
            animation: slideIn 0.3s ease;
        `;
        
        document.body.appendChild(toast);
        
        // Удалить сообщение через 5 секунд
        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(toast);
            }, 300);
        }, 5000);
    }
    
    // Инициализация загрузки файлов
    initFileUpload() {
        const fileUploadArea = document.getElementById('fileUploadArea');
        const fileInput = document.getElementById('fileUpload');
        const filePreview = document.getElementById('filePreview');
        
        if (fileUploadArea && fileInput) {
            // Обработка перетаскивания файлов
            fileUploadArea.addEventListener('dragover', (e) => {
                e.preventDefault();
                fileUploadArea.style.borderColor = 'var(--accent-1)';
                fileUploadArea.style.background = 'rgba(139, 154, 70, 0.1)';
            });
            
            fileUploadArea.addEventListener('dragleave', (e) => {
                e.preventDefault();
                fileUploadArea.style.borderColor = '';
                fileUploadArea.style.background = '';
            });
            
            fileUploadArea.addEventListener('drop', (e) => {
                e.preventDefault();
                fileUploadArea.style.borderColor = '';
                fileUploadArea.style.background = '';
                
                if (e.dataTransfer.files.length) {
                    fileInput.files = e.dataTransfer.files;
                    this.updateFilePreview(fileInput.files);
                }
            });
            
            // Обработка выбора файлов через диалог
            fileInput.addEventListener('change', () => {
                this.updateFilePreview(fileInput.files);
            });
        }
    }
    
    // Обновление превью файлов
    updateFilePreview(files) {
        const filePreview = document.getElementById('filePreview');
        filePreview.innerHTML = '';
        
        if (files.length === 0) return;
        
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            
            // Проверка размера файла (до 5 МБ)
            if (file.size > 5 * 1024 * 1024) {
                alert(`Файл "${file.name}" превышает допустимый размер 5 МБ`);
                continue;
            }
            
            const fileItem = document.createElement('div');
            fileItem.className = 'file-preview-item';
            
            const fileName = document.createElement('span');
            fileName.textContent = file.name;
            
            const removeButton = document.createElement('span');
            removeButton.className = 'remove-file';
            removeButton.innerHTML = '<i class="fas fa-times"></i>';
            removeButton.addEventListener('click', () => {
                this.removeFile(i);
            });
            
            fileItem.appendChild(fileName);
            fileItem.appendChild(removeButton);
            filePreview.appendChild(fileItem);
        }
    }
    
    // Удаление файла из превью
    removeFile(index) {
        const fileInput = document.getElementById('fileUpload');
        const dt = new DataTransfer();
        const files = fileInput.files;
        
        for (let i = 0; i < files.length; i++) {
            if (i !== index) {
                dt.items.add(files[i]);
            }
        }
        
        fileInput.files = dt.files;
        this.updateFilePreview(fileInput.files);
    }
    
    // Очистка превью файлов
    clearFilePreview() {
        const filePreview = document.getElementById('filePreview');
        filePreview.innerHTML = '';
        
        const fileInput = document.getElementById('fileUpload');
        fileInput.value = '';
    }
    
    // Инициализация аккордеона FAQ
    initFAQAccordion() {
        const faqItems = document.querySelectorAll('.faq-item');
        
        faqItems.forEach(item => {
            const question = item.querySelector('.faq-question');
            
            question.addEventListener('click', () => {
                // Закрыть все остальные элементы
                faqItems.forEach(otherItem => {
                    if (otherItem !== item && otherItem.classList.contains('active')) {
                        otherItem.classList.remove('active');
                    }
                });
                
                // Переключить текущий элемент
                item.classList.toggle('active');
            });
        });
    }
    
    // Инициализация копирования в буфер обмена
    initCopyToClipboard() {
        // Копирование адреса
        const copyAddressBtn = document.getElementById('copyAddress');
        if (copyAddressBtn) {
            copyAddressBtn.addEventListener('click', () => {
                const address = 'Москва, ул. Тверская, д. 10';
                this.copyToClipboard(address, 'Адрес скопирован в буфер обмена');
            });
        }
        
        // Копирование реквизитов
        const copyRequisitesBtn = document.querySelector('.copy-requisites');
        if (copyRequisitesBtn) {
            copyRequisitesBtn.addEventListener('click', () => {
                const requisites = this.getRequisitesText();
                this.copyToClipboard(requisites, 'Реквизиты скопированы в буфер обмена');
            });
        }
    }
    
    // Получение текста реквизитов
    getRequisitesText() {
        return `ООО "Баллано"
ИНН: 7701234567
КПП: 770101001
ОГРН: 1234567890123
Банк: ПАО "Сбербанк"
БИК: 044525225
Р/с: 40702810123450101234
К/с: 30101810400000000225`;
    }
    
    // Копирование текста в буфер обмена
    copyToClipboard(text, successMessage) {
        navigator.clipboard.writeText(text).then(() => {
            this.showToast(successMessage, 'success');
        }).catch(() => {
            // Fallback для старых браузеров
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            this.showToast(successMessage, 'success');
        });
    }
    
    // Показать toast сообщение
    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast-message toast-${type}`;
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? 'var(--accent-1)' : 'var(--primary-bg)'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 10px;
            z-index: 1000;
            box-shadow: 0 5px 15px rgba(0,0,0,0.3);
            animation: slideIn 0.3s ease;
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(toast);
            }, 300);
        }, 3000);
    }
    
    // Инициализация карты
    initMap() {
        // В реальном приложении здесь будет инициализация Яндекс.Карт или Google Maps
        const mapElement = document.getElementById('contactMap');
        
        if (mapElement) {
            // Заглушка для карты
            const mapPlaceholder = mapElement.querySelector('.map-placeholder');
            
            // Имитация загрузки карты
            setTimeout(() => {
                mapPlaceholder.innerHTML = `
                    <div style="text-align: center; padding: 2rem;">
                        <i class="fas fa-map-marker-alt" style="font-size: 3rem; color: var(--accent-1); margin-bottom: 1rem;"></i>
                        <p>Карта загружена</p>
                        <p style="font-size: 0.9rem; opacity: 0.7;">Москва, ул. Тверская, д. 10</p>
                    </div>
                `;
                
                // Добавить обработчик для кнопки построения маршрута
                const getDirectionsBtn = document.getElementById('getDirections');
                if (getDirectionsBtn) {
                    getDirectionsBtn.addEventListener('click', () => {
                        window.open('https://yandex.ru/maps/?text=Москва, ул. Тверская, д. 10', '_blank');
                    });
                }
            }, 1500);
        }
    }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    new ContactPage();
});

// Добавление CSS анимаций для toast сообщений
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);