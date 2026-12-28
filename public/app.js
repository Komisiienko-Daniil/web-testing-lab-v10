const form = document.querySelector('#webinar-form');
const input = document.querySelector('#webinar-title');
const counter = document.querySelector('#title-counter');
const statusEl = document.querySelector('#status');
const emptyState = document.querySelector('#empty-state');
const list = document.querySelector('#webinars');

const MAX_LENGTH = 100;

function setStatus(message, type = 'success') {
  statusEl.textContent = message;
  statusEl.className = message ? `status is-${type}` : 'status';
}

function updateCounter() {
  const trimmedLength = input.value.trim().length;
  counter.textContent = `${trimmedLength} / ${MAX_LENGTH}`;
}

async function api(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) {
    throw new Error(String(response.status));
  }
  return response.json();
}

const jsonRequest = (method, data) => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data),
});

async function render() {
  const webinars = await api('/api/webinars');
  list.replaceChildren();
  emptyState.hidden = webinars.length > 0;

  for (const webinar of webinars) {
    const li = document.createElement('li');
    li.className = webinar.done ? 'webinar-item is-done' : 'webinar-item';

    const label = document.createElement('span');
    label.className = 'webinar-text';
    // Використання textContent запобігає XSS-інтерпретації HTML у назві вебінару
    label.textContent = `${webinar.title} — ${webinar.done ? 'проведено' : 'заплановано'}`;
    li.append(label);

    if (!webinar.done) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-secondary';
      btn.textContent = `Позначити проведеним ${webinar.title}`;
      btn.addEventListener('click', async () => {
        try {
          await api(`/api/webinars/${webinar.id}`, jsonRequest('PATCH', { done: true }));
          await render();
          setStatus('Вебінар позначено як проведений', 'success');
        } catch {
          setStatus('Помилка оновлення статусу вебінару', 'error');
        }
      });
      li.append(btn);
    }

    list.append(li);
  }
}

input.addEventListener('input', updateCounter);

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  try {
    await api('/api/webinars', jsonRequest('POST', { title: input.value }));
    input.value = '';
    updateCounter();
    await render();
    setStatus('Вебінар додано', 'success');
  } catch (error) {
    if (error.message === '400') {
      setStatus('Некоректна назва вебінару (5–100 символів)', 'error');
    } else {
      setStatus('Помилка сервера', 'error');
    }
  }
});

updateCounter();
render().catch(() => {
  setStatus('Помилка завантаження списку вебінарів', 'error');
});
