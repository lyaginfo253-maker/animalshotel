// Главный файл скриптов для отеля животных
document.addEventListener('DOMContentLoaded', function() {
    console.log('ЗооОтель "Уютный Дом" - скрипт загружен');
    
    // Инициализируем приложение
    initPetHotelApp();
});

function initPetHotelApp() {
    console.log('Инициализация приложения отеля...');
    
    // 1. Инициализируем хранилище
    initStorage();
    
    // 2. Настраиваем кнопку бронирования
    function setupBookingButton() {
    const submitBtn = document.getElementById('submitBooking');
    
    if (submitBtn) {
        console.log('✅ Кнопка "Забронировать" найдена');
        
        submitBtn.addEventListener('click', function(e) {
            console.log('🖱️ Нажата кнопка "Забронировать"');
            processBooking();
        });
        
        // Обработка нажатия Enter в полях формы
        const formInputs = document.querySelectorAll('#bookingForm input, #bookingForm select, #bookingForm textarea');
        formInputs.forEach(input => {
            input.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    processBooking();
                }
            });
        });
        
    } else {
        console.error('❌ Кнопка "Забронировать" НЕ НАЙДЕНА!');
        console.error('Проверьте HTML: должен быть элемент с id="submitBooking"');
    }
}
    
    // 3. Настраиваем другие элементы
    setupOtherFeatures();
    
    console.log('✅ Приложение готово к работе');
}

// Инициализация хранилища
function initStorage() {
    if (!localStorage.getItem('petHotelBookings')) {
        localStorage.setItem('petHotelBookings', JSON.stringify([]));
        console.log('📦 Хранилище бронирований создано');
    }
}

// Настройка кнопки бронирования - ПРОСТАЯ И НАДЕЖНАЯ ВЕРСИЯ
function setupBookingButton() {
    const submitBtn = document.getElementById('submitBooking');
    
    if (submitBtn) {
        console.log('✅ Кнопка "Забронировать" найдена');
        
        submitBtn.addEventListener('click', function(e) {
            console.log('🖱️ Нажата кнопка "Забронировать"');
            processBooking();
        });
        
    } else {
        console.error('❌ Кнопка "Забронировать" НЕ НАЙДЕНА!');
        console.error('Проверьте HTML: должен быть элемент с id="submitBooking"');
    }
}

// Обработка бронирования - ПРОСТАЯ И НАДЕЖНАЯ ВЕРСИЯ
function processBooking() {
    console.log('🔄 Начало обработки бронирования');
    
    // Получаем значения из формы ПО ID (как в ветеринарной клинике)
    const name = document.getElementById('bookingName')?.value.trim();
    const phone = document.getElementById('bookingPhone')?.value.trim();
    const checkIn = document.getElementById('bookingCheckIn')?.value;
    const checkOut = document.getElementById('bookingCheckOut')?.value;
    const petType = document.getElementById('bookingPetType')?.value;
    const roomType = document.getElementById('bookingRoomType')?.value;
    const requests = document.getElementById('bookingRequests')?.value.trim();
    
    console.log('📝 Данные формы:', { 
        name, phone, checkIn, checkOut, petType, roomType, requests 
    });
    
    // Проверяем, что все элементы найдены
    if (!document.getElementById('bookingName')) {
        console.error('❌ Элемент bookingName не найден! Проверьте HTML');
        showAlert('Ошибка: форма не загрузилась', 'danger');
        return;
    }
    
    // Проверяем обязательные поля
    if (!name || !phone || !checkIn || !checkOut || !petType || !roomType) {
        console.log('⚠️ Не все обязательные поля заполнены');
        showAlert('Пожалуйста, заполните все обязательные поля', 'warning');
        highlightInvalidFields(name, phone, checkIn, checkOut, petType, roomType);
        return;
    }
    
    // Проверяем телефон (минимум 10 цифр)
    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 10) {
        console.log('⚠️ Неверный формат телефона:', phone);
        showAlert('Введите корректный номер телефона (минимум 10 цифр)', 'warning');
        document.getElementById('bookingPhone').classList.add('is-invalid');
        return;
    }
    
    // Проверяем даты
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (checkInDate < today) {
        console.log('⚠️ Дата заезда в прошлом:', checkIn);
        showAlert('Дата заезда не может быть в прошлом', 'warning');
        document.getElementById('bookingCheckIn').classList.add('is-invalid');
        return;
    }
    
    if (checkOutDate <= checkInDate) {
        console.log('⚠️ Дата выезда должна быть позже даты заезда');
        showAlert('Дата выезда должна быть позже даты заезда', 'warning');
        document.getElementById('bookingCheckOut').classList.add('is-invalid');
        return;
    }
    
    // Создаем объект бронирования
    const booking = {
        id: Date.now(), // Уникальный ID
        customerName: name,
        phone: phone,
        checkIn: checkIn,
        checkOut: checkOut,
        petType: petType,
        petName: getPetName(petType),
        roomType: roomType,
        roomName: getRoomName(roomType),
        specialRequests: requests,
        timestamp: new Date().toLocaleString('ru-RU'),
        status: 'новая',
        days: calculateDays(checkIn, checkOut),
        source: window.location.pathname
    };
    
    console.log('✅ Создано бронирование:', booking);
    
    // Сохраняем бронирование
    const success = saveBooking(booking);
    
    if (success) {
        // Показываем успешное сообщение
        showAlert('✅ Бронирование успешно создано! Мы свяжемся с вами для подтверждения.', 'success');
        
        // Сбрасываем форму
        resetForm();
        
        // Закрываем модальное окно
        closeModal();
        
        // Показываем в консоли
        console.log('🎉 Бронирование сохранено. ID:', booking.id);
    } else {
        showAlert('❌ Ошибка при сохранении бронирования', 'danger');
    }
}

// Подсветка незаполненных полей
function highlightInvalidFields(name, phone, checkIn, checkOut, petType, roomType) {
    const fields = [
        { id: 'bookingName', value: name },
        { id: 'bookingPhone', value: phone },
        { id: 'bookingCheckIn', value: checkIn },
        { id: 'bookingCheckOut', value: checkOut },
        { id: 'bookingPetType', value: petType },
        { id: 'bookingRoomType', value: roomType }
    ];
    
    fields.forEach(field => {
        const element = document.getElementById(field.id);
        if (element) {
            if (!field.value) {
                element.classList.add('is-invalid');
            } else {
                element.classList.remove('is-invalid');
                element.classList.add('is-valid');
            }
        }
    });
}

// Получение названия животного
function getPetName(petType) {
    const pets = {
        'dog': 'Собака',
        'cat': 'Кошка',
        'small': 'Мелкие животные',
        'bird': 'Птицы',
        'other': 'Другое'
    };
    return pets[petType] || petType;
}

// Получение названия номера
function getRoomName(roomType) {
    const rooms = {
        'standard': 'Стандарт',
        'comfort': 'Комфорт',
        'lux': 'Люкс'
    };
    return rooms[roomType] || roomType;
}

// Расчет количества дней
function calculateDays(checkIn, checkOut) {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diffTime = Math.abs(end - start);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

// Сохранение бронирования
function saveBooking(booking) {
    try {
        console.log('💾 Сохранение в localStorage...');
        
        // Получаем текущие бронирования
        const bookings = JSON.parse(localStorage.getItem('petHotelBookings')) || [];
        
        // Добавляем новое бронирование
        bookings.push(booking);
        
        // Сохраняем обратно
        localStorage.setItem('petHotelBookings', JSON.stringify(bookings));
        
        console.log('💾 Успешно сохранено. Всего бронирований:', bookings.length);
        
        return true;
    } catch (error) {
        console.error('❌ Ошибка при сохранении:', error);
        return false;
    }
}

// Сброс формы
function resetForm() {
    const form = document.getElementById('bookingForm');
    if (form) {
        form.reset();
        
        // Убираем классы валидации
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.classList.remove('is-valid', 'is-invalid');
        });
        
        console.log('🔄 Форма сброшена');
    }
}

// Закрытие модального окна
function closeModal() {
    const modalElement = document.getElementById('bookingModal');
    
    if (modalElement) {
        // Способ 1: Через Bootstrap API
        const modal = bootstrap.Modal.getInstance(modalElement);
        if (modal) {
            modal.hide();
            console.log('🔒 Модальное окно закрыто через Bootstrap');
        } else {
            // Способ 2: Вручную
            modalElement.classList.remove('show');
            modalElement.style.display = 'none';
            document.body.classList.remove('modal-open');
            
            // Удаляем backdrop
            const backdrop = document.querySelector('.modal-backdrop');
            if (backdrop) {
                backdrop.remove();
            }
            
            console.log('🔒 Модальное окно закрыто вручную');
        }
    }
}

// Показ уведомления
function showAlert(message, type = 'info') {
    // Удаляем старые уведомления
    document.querySelectorAll('.alert-notification').forEach(el => el.remove());
    
    // Создаем элемент уведомления
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-notification alert-dismissible fade show position-fixed`;
    alertDiv.style.cssText = `
        top: 20px;
        right: 20px;
        z-index: 9999;
        min-width: 300px;
        max-width: 400px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
    `;
    
    alertDiv.innerHTML = `
        <div class="d-flex align-items-center">
            <div class="flex-grow-1">${message}</div>
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;
    
    // Добавляем на страницу
    document.body.appendChild(alertDiv);
    
    // Автоматически скрываем через 5 секунд
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.remove();
        }
    }, 5000);
}

// Настройка других функций
function setupOtherFeatures() {
    // Плавная прокрутка
    setupSmoothScroll();
    
    // Анимации
    setupAnimations();
}

// Плавная прокрутка
function setupSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href !== '#') {
                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    });
}

// Анимации
function setupAnimations() {
    // Можно добавить анимации при скролле
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in-up');
            }
        });
    }, {
        threshold: 0.1
    });

    document.querySelectorAll('.service-card, .room-card').forEach(el => {
        observer.observe(el);
    });
}

// ====================================
// ФУНКЦИИ ДЛЯ ТЕСТИРОВАНИЯ
// ====================================

// Проверить все бронирования
window.checkBookings = function() {
    const bookings = JSON.parse(localStorage.getItem('petHotelBookings')) || [];
    console.log('📊 === ВСЕ БРОНИРОВАНИЯ ===');
    console.log('Всего бронирований:', bookings.length);
    
    if (bookings.length === 0) {
        console.log('📭 Бронирований нет');
    } else {
        bookings.forEach((booking, index) => {
            console.log(`\n📋 Бронирование #${index + 1}:`);
            console.log('  ID:', booking.id);
            console.log('  Имя:', booking.customerName);
            console.log('  Телефон:', booking.phone);
            console.log('  Даты:', booking.checkIn, '→', booking.checkOut, `(${booking.days} дн.)`);
            console.log('  Животное:', booking.petName);
            console.log('  Номер:', booking.roomName);
            console.log('  Статус:', booking.status);
            console.log('  Время:', booking.timestamp);
        });
    }
    
    return bookings;
};

// Создать тестовое бронирование
window.createTestBooking = function() {
    const today = new Date();
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);
    
    const testBooking = {
        id: Date.now(),
        customerName: 'Иван Тестовый',
        phone: '+7 (999) 123-45-67',
        checkIn: today.toISOString().slice(0, 10),
        checkOut: nextWeek.toISOString().slice(0, 10),
        petType: 'dog',
        petName: 'Собака',
        roomType: 'comfort',
        roomName: 'Комфорт',
        specialRequests: 'Тестовое бронирование для проверки',
        timestamp: new Date().toLocaleString('ru-RU'),
        status: 'новая',
        days: 7,
        source: 'test'
    };
    
    const success = saveBooking(testBooking);
    
    if (success) {
        showAlert('✅ Тестовое бронирование создано', 'success');
        console.log('✅ Тестовое бронирование создано');
        checkBookings();
    }
};

// Очистить все бронирования
window.clearBookings = function() {
    if (confirm('⚠️ Удалить ВСЕ бронирования?')) {
        localStorage.setItem('petHotelBookings', JSON.stringify([]));
        console.log('🗑️ Все бронирования удалены');
        showAlert('Все бронирования удалены', 'warning');
    }
};

// Заполнить форму тестовыми данными
window.fillTestForm = function() {
    const today = new Date();
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);
    
    document.getElementById('bookingName').value = 'Мария Иванова';
    document.getElementById('bookingPhone').value = '+7 (999) 555-44-33';
    document.getElementById('bookingCheckIn').value = today.toISOString().slice(0, 10);
    document.getElementById('bookingCheckOut').value = nextWeek.toISOString().slice(0, 10);
    document.getElementById('bookingPetType').value = 'cat';
    document.getElementById('bookingRoomType').value = 'lux';
    document.getElementById('bookingRequests').value = 'Кошка боится громких звуков';
    
    console.log('📝 Форма заполнена тестовыми данными');
    showAlert('Форма заполнена тестовыми данными', 'info');
};

// Тест сохранения
window.testSave = function() {
    console.log('🧪 Тест системы сохранения...');
    
    const testData = {
        id: Date.now(),
        test: 'test data'
    };
    
    try {
        localStorage.setItem('test', JSON.stringify(testData));
        const retrieved = JSON.parse(localStorage.getItem('test'));
        console.log('✅ localStorage работает:', retrieved);
        localStorage.removeItem('test');
        return true;
    } catch (error) {
        console.error('❌ localStorage не работает:', error);
        return false;
    }
};

console.log('🚀 Для тестирования используйте в консоли:');
console.log('   checkBookings() - проверить все бронирования');
console.log('   createTestBooking() - создать тестовое бронирование');
console.log('   clearBookings() - очистить все бронирования');
console.log('   fillTestForm() - заполнить форму тестовыми данными');
console.log('   testSave() - проверить работу localStorage');