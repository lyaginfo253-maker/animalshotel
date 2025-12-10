// Главный файл скриптов для ветеринарной клиники
document.addEventListener('DOMContentLoaded', function() {
    console.log('Ветеринарная клиника - скрипт загружен');
    
    // Инициализируем приложение
    initVetClinicApp();
});

function initVetClinicApp() {
    console.log('Инициализация приложения...');
    
    // 1. Инициализируем хранилище
    initStorage();
    
    // 2. Настраиваем кнопку записи на прием
    setupAppointmentButton();
    
    // 3. Настраиваем другие элементы
    setupOtherFeatures();
}

// Инициализация хранилища
function initStorage() {
    if (!localStorage.getItem('vetAppointments')) {
        localStorage.setItem('vetAppointments', JSON.stringify([]));
        console.log('Хранилище записей создано');
    }
}

// Настройка кнопки записи
function setupAppointmentButton() {
    const submitBtn = document.getElementById('submitAppointment');
    
    if (submitBtn) {
        console.log('Кнопка "Записаться" найдена');
        
        submitBtn.addEventListener('click', function() {
            console.log('Нажата кнопка "Записаться"');
            processAppointment();
        });
        
        // Также обрабатываем нажатие Enter в полях формы
        const formInputs = document.querySelectorAll('#appointmentForm input, #appointmentForm select, #appointmentForm textarea');
        formInputs.forEach(input => {
            input.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    processAppointment();
                }
            });
        });
        
    } else {
        console.error('Кнопка "Записаться" НЕ НАЙДЕНА! Проверьте HTML');
    }
}

// Обработка записи на прием
function processAppointment() {
    console.log('Обработка записи...');
    
    // Получаем значения из формы
    const name = document.getElementById('appointmentName').value.trim();
    const phone = document.getElementById('appointmentPhone').value.trim();
    const date = document.getElementById('appointmentDate').value;
    const animal = document.getElementById('appointmentAnimal').value;
    const reason = document.getElementById('appointmentReason').value.trim();
    const doctor = document.getElementById('appointmentDoctor').value;
    
    console.log('Данные формы:', { name, phone, date, animal, reason, doctor });
    
    // Проверяем обязательные поля
    if (!name || !phone || !date || !animal) {
        console.log('Не все обязательные поля заполнены');
        showAlert('Пожалуйста, заполните все обязательные поля', 'warning');
        highlightInvalidFields(name, phone, date, animal);
        return;
    }
    
    // Проверяем формат телефона
    if (!isValidPhone(phone)) {
        console.log('Неверный формат телефона:', phone);
        showAlert('Пожалуйста, введите корректный номер телефона', 'warning');
        document.getElementById('appointmentPhone').classList.add('is-invalid');
        return;
    }
    
    // Проверяем дату (нельзя выбрать прошедшую дату)
    const selectedDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate < today) {
        console.log('Выбрана прошедшая дата:', date);
        showAlert('Пожалуйста, выберите будущую дату', 'warning');
        document.getElementById('appointmentDate').classList.add('is-invalid');
        return;
    }
    
    // Создаем объект записи
    const appointment = {
        id: Date.now(), // Уникальный ID на основе времени
        name: name,
        phone: phone,
        date: date,
        animalType: animal,
        animalName: getAnimalName(animal),
        reason: reason,
        doctor: doctor,
        doctorName: getDoctorName(doctor),
        timestamp: new Date().toLocaleString('ru-RU'),
        status: 'новая',
        source: window.location.pathname
    };
    
    console.log('Создана запись:', appointment);
    
    // Сохраняем запись
    saveAppointment(appointment);
    
    // Показываем успешное сообщение
    showAlert('✅ Запись успешно отправлена! Мы свяжемся с вами для подтверждения.', 'success');
    
    // Сбрасываем форму
    resetForm();
    
    // Закрываем модальное окно
    closeModal();
}

// Подсветка незаполненных полей
function highlightInvalidFields(name, phone, date, animal) {
    const fields = [
        { id: 'appointmentName', value: name },
        { id: 'appointmentPhone', value: phone },
        { id: 'appointmentDate', value: date },
        { id: 'appointmentAnimal', value: animal }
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

// Проверка телефона
function isValidPhone(phone) {
    // Простая проверка - минимум 10 цифр
    const digits = phone.replace(/\D/g, '');
    return digits.length >= 10;
}

// Получение названия животного
function getAnimalName(animalCode) {
    const animals = {
        'cat': 'Кошка',
        'dog': 'Собака',
        'other': 'Другое'
    };
    return animals[animalCode] || animalCode;
}

// Получение имени врача
function getDoctorName(doctorCode) {
    const doctors = {
        'ivanova': 'Иванова Анна',
        'petrov': 'Петров Сергей',
        'sidorova': 'Сидорова Мария',
        'kozlov': 'Козлов Дмитрий'
    };
    return doctors[doctorCode] || 'Любой врач';
}

// Сохранение записи в LocalStorage
function saveAppointment(appointment) {
    try {
        // Получаем текущие записи
        const appointments = JSON.parse(localStorage.getItem('vetAppointments')) || [];
        
        // Добавляем новую запись
        appointments.push(appointment);
        
        // Сохраняем обратно
        localStorage.setItem('vetAppointments', JSON.stringify(appointments));
        
        console.log('Запись сохранена в LocalStorage. Всего записей:', appointments.length);
        
        // Можно добавить отправку на сервер здесь
        // sendToServer(appointment);
        
    } catch (error) {
        console.error('Ошибка при сохранении записи:', error);
        showAlert('❌ Ошибка при сохранении записи', 'danger');
    }
}

// Сброс формы
function resetForm() {
    const form = document.getElementById('appointmentForm');
    if (form) {
        form.reset();
        
        // Убираем классы валидации
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.classList.remove('is-valid', 'is-invalid');
        });
        
        console.log('Форма сброшена');
    }
}

// Закрытие модального окна
function closeModal() {
    const modalElement = document.getElementById('appointmentModal');
    
    if (modalElement) {
        // Способ 1: Через Bootstrap API
        const modal = bootstrap.Modal.getInstance(modalElement);
        if (modal) {
            modal.hide();
            console.log('Модальное окно закрыто через Bootstrap');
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
            
            console.log('Модальное окно закрыто вручную');
        }
    }
}

// Показ уведомления
function showAlert(message, type = 'info') {
    console.log('Показ уведомления:', message);
    
    // Создаем элемент уведомления
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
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
    
    // Форма обратной связи
    setupContactForm();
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
}

// Форма обратной связи
function setupContactForm() {
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Простая обработка формы контактов
            const name = this.querySelector('input[type="text"]')?.value;
            const phone = this.querySelector('input[type="tel"]')?.value;
            
            if (name && phone) {
                showAlert('✅ Сообщение отправлено! Мы свяжемся с вами.', 'success');
                this.reset();
            } else {
                showAlert('Заполните обязательные поля', 'warning');
            }
        });
    }
}

// ====================================
// ФУНКЦИИ ДЛЯ ТЕСТИРОВАНИЯ
// ====================================

// Проверить все записи
window.checkAppointments = function() {
    const appointments = JSON.parse(localStorage.getItem('vetAppointments')) || [];
    console.log('Всего записей:', appointments.length);
    console.table(appointments);
    return appointments;
};

// Создать тестовую запись
window.createTestAppointment = function() {
    const testAppointment = {
        id: Date.now(),
        name: 'Тест Клиент',
        phone: '+7 (999) 999-99-99',
        date: new Date().toISOString().slice(0, 10),
        animalType: 'dog',
        animalName: 'Собака',
        reason: 'Тестовая запись из консоли',
        doctor: 'petrov',
        doctorName: 'Петров Сергей',
        timestamp: new Date().toLocaleString('ru-RU'),
        status: 'новая',
        source: 'test'
    };
    
    saveAppointment(testAppointment);
    showAlert('✅ Тестовая запись создана', 'success');
    console.log('Тестовая запись:', testAppointment);
};

// Очистить все записи
window.clearAppointments = function() {
    if (confirm('Удалить все записи?')) {
        localStorage.setItem('vetAppointments', JSON.stringify([]));
        console.log('Все записи удалены');
        showAlert('Все записи удалены', 'warning');
    }
};

// Заполнить форму тестовыми данными
window.fillTestForm = function() {
    document.getElementById('appointmentName').value = 'Иван Иванов';
    document.getElementById('appointmentPhone').value = '+7 (999) 123-45-67';
    document.getElementById('appointmentDate').value = new Date(Date.now() + 86400000).toISOString().slice(0, 10); // Завтра
    document.getElementById('appointmentAnimal').value = 'cat';
    document.getElementById('appointmentReason').value = 'Консультация';
    document.getElementById('appointmentDoctor').value = 'ivanova';
    
    console.log('Форма заполнена тестовыми данными');
    showAlert('Форма заполнена тестовыми данными', 'info');
};

console.log('Для тестирования используйте:');
console.log('- checkAppointments() - проверить записи');
console.log('- createTestAppointment() - создать тестовую запись');
console.log('- clearAppointments() - очистить все записи');
console.log('- fillTestForm() - заполнить форму тестовыми данными');