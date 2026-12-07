class CourseApplication {
    constructor(name, email, course, consent) {
        this.name = name;
        this.email = email;
        this.course = course;
        this.consent = consent;
    }

    print() {
        console.group('Заявка на обучение в ЛЮМЕНАР');
        console.table({
            'Имя': this.name,
            'Почта': this.email,
            'Курс': this.course,
            'Согласие': this.consent ? 'Да' : 'Нет',
        });
        console.groupEnd();
    }
}

const form = document.querySelector('#application-form');
const statusElement = document.querySelector('#application-status');
const submitButton = form.querySelector('button[type="submit"]');

function showStatus(message, state) {
    statusElement.textContent = message;
    statusElement.className = 'application__status';
    if (state) {
        statusElement.classList.add(`application__status--${state}`);
    }
}


function validateField(field) {
    let message = '';
    if (field.name === 'name' &&
        (field.value.trim().length < 2 || field.value.trim().length > 80)) {
        message = 'Введите имя длиной от 2 до 80 символов.';
    }
    if (field.name === 'email' &&
        (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim()) ||
            field.validity.typeMismatch || field.value.length > 120)) {
        message = 'Введите корректную почту, например student@example.com.';
    }
    if (field.name === 'course' && !field.value) {
        message = 'Выберите курс.';
    }
    if (field.name === 'consent' && !field.checked) {
        message = 'Для отправки заявки нужно согласие на обработку данных.';
    }

    const hint = document.getElementById(field.getAttribute('aria-describedby'));
    hint.textContent = message;
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
    return message === '';
}

const fields = [form.elements.name, form.elements.email,
    form.elements.course, form.elements.consent];

for (const field of fields) {
    const eventName = field.type === 'checkbox' || field.tagName === 'SELECT'
        ? 'change' : 'input';
    field.addEventListener(eventName, () => validateField(field));
}

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submitButton.disabled) return;

    let firstInvalidField = null;
    for (const field of fields) {
        if (!validateField(field) && firstInvalidField === null) {
            firstInvalidField = field;
        }
    }
    if (firstInvalidField) {
        showStatus('Пожалуйста, исправьте ошибки в форме', 'error');
        firstInvalidField.focus();
        return;
    }

    const application = new CourseApplication(
        form.elements.name.value.trim(),
        form.elements.email.value.trim(),
        form.elements.course.value,
        form.elements.consent.checked,
    );
    application.print();
    submitButton.disabled = true;
    showStatus('Отправляем заявку...');

    try {
        const response = await fetch(form.action, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(application),
        });
        if (!response.ok) {
            throw new Error('Сервер отклонил заявку. Код ответа: ' + response.status);
        }
        const result = await response.json();
        if (typeof result.message !== 'string') {
            throw new Error('Сервер вернул неверное подтверждение.');
        }
        showStatus(result.message, 'success');
        form.reset();
        for (const field of fields) {
            field.removeAttribute('aria-invalid');
        }
    } catch (error) {
        showStatus('Не удалось отправить заявку. ' + error.message, 'error');
    } finally {
        submitButton.disabled = false;
    }
});
