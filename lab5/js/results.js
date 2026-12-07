const resultsBody = document.querySelector('#results-body');
const resultsStatus = document.querySelector('#results-status');
const updateInterval = 5 * 60 * 1000;
let loading = false;


function displayResults(results) {
    const rows = document.createDocumentFragment();
    let started = 0;
    let completed = 0;
    let lessons = 0;

    for (const result of results) {
        const row = document.createElement('tr');
        const name = document.createElement('th');
        name.scope = 'row';
        name.textContent = result.course;
        row.append(name);

        let state = 'Не начат';
        if (result.completed === result.total) {
            state = 'Завершён';
            completed++;
        } else if (result.completed > 0) {
            state = 'В процессе';
        }
        if (result.completed > 0) started++;
        lessons += result.completed;

        const values = [
            result.completed + ' из ' + result.total,
            result.score === null ? 'Нет оценок' : result.score,
            state,
        ];
        for (const value of values) {
            const cell = document.createElement('td');
            cell.textContent = value;
            row.append(cell);
        }
        rows.append(row);
    }

    resultsBody.replaceChildren(rows);
    document.querySelector('#total-courses').textContent = results.length;
    document.querySelector('#started-courses').textContent = started;
    document.querySelector('#completed-courses').textContent = completed;
    document.querySelector('#completed-lessons').textContent = lessons;
    document.querySelector('#achievements').textContent = completed > 0
        ? 'Завершено курсов: ' + completed + '. Отличный результат!'
        : 'Заверши первый курс, чтобы получить достижение.';
}

async function loadResults() {
    if (loading) return;
    loading = true;
    resultsStatus.textContent = 'Загрузка результатов...';
    resultsStatus.className = '';

    try {
        const response = await fetch('http://localhost:8000/api/results', {
            cache: 'no-store',
        });
        if (!response.ok) {
            throw new Error('Код ответа сервера: ' + response.status);
        }
        const result = await response.json();
        if (!Array.isArray(result.data)) {
            throw new Error('Ожидался массив результатов.');
        }
        for (const item of result.data) {
            if (!item || typeof item.course !== 'string' ||
                !Number.isInteger(item.completed) || !Number.isInteger(item.total) ||
                item.completed < 0 || item.total <= 0 || item.completed > item.total ||
                (item.score !== null &&
                    (!Number.isFinite(item.score) || item.score < 0 || item.score > 100))) {
                throw new Error('В ответе сервера неверные данные курса.');
            }
        }
        displayResults(result.data);
        resultsStatus.textContent = result.data.length === 0
            ? 'Результатов пока нет.'
            : 'Обновлено в ' + new Date().toLocaleTimeString('ru-RU');
    } catch (error) {
        resultsStatus.textContent = 'Не удалось обновить результаты. ' + error.message;
        resultsStatus.className = 'application__status--error';
    } finally {
        loading = false;
    }
}

loadResults();
setInterval(loadResults, updateInterval);
