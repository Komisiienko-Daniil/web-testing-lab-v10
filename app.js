import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { normalizeTitle } from './validation.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Фабрика Express-застосунку «Менеджер вебінарів» (Варіант 10).
 *
 * Повертає новий екземпляр застосунку з ізольованим сховищем у пам'яті,
 * що гарантує незалежність інтеграційних тестів при виклику у beforeEach().
 */
export function createApp() {
  const app = express();
  const webinars = [];
  let nextId = 1;

  app.use(express.json({ limit: '20kb' }));
  app.use(express.static(path.join(__dirname, 'public')));

  // Отримання списку всіх вебінарів
  app.get('/api/webinars', (req, res) => {
    res.json(webinars);
  });

  // Отримання одного вебінару за ідентифікатором
  app.get('/api/webinars/:id', (req, res) => {
    const webinar = webinars.find((item) => String(item.id) === req.params.id);
    if (!webinar) {
      return res.status(404).json({ error: 'not_found' });
    }
    res.json(webinar);
  });

  // Додавання нового вебінару (назва: 5–100 символів після trim)
  app.post('/api/webinars', (req, res) => {
    const title = normalizeTitle(req.body?.title);
    if (!title) {
      return res.status(400).json({ error: 'invalid_title' });
    }

    const webinar = {
      id: nextId++,
      title,
      done: false,
    };
    webinars.push(webinar);
    res.status(201).json(webinar);
  });

  // Зміна стану вебінару: позначення як проведеного (done: true)
  app.patch('/api/webinars/:id', (req, res) => {
    const webinar = webinars.find((item) => String(item.id) === req.params.id);
    if (!webinar) {
      return res.status(404).json({ error: 'not_found' });
    }

    if (req.body?.done !== true) {
      return res.status(400).json({ error: 'invalid_done' });
    }

    webinar.done = true;
    res.json(webinar);
  });

  // Обробка невідомих API-маршрутів
  app.use('/api', (req, res) => {
    res.status(404).json({ error: 'route_not_found' });
  });

  // Обробка синтаксичних помилок JSON у тілі запиту та інших помилок сервера
  app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      return res.status(400).json({ error: 'invalid_json' });
    }
    console.error(err);
    res.status(500).json({ error: 'internal_error' });
  });

  return app;
}
