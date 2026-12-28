import { beforeEach, describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

let app;

beforeEach(() => {
  app = createApp();
});

describe('Webinars REST API (Варіант 10)', () => {
  it('починається з порожнього списку вебінарів', async () => {
    const res = await request(app).get('/api/webinars').expect(200);
    expect(res.body).toEqual([]);
  });

  it('створює вебінар та повертає його у списку', async () => {
    const payload = { title: 'Тестування API у Node.js' };
    const created = await request(app)
      .post('/api/webinars')
      .send(payload)
      .expect(201);

    expect(created.body).toEqual({
      id: 1,
      title: 'Тестування API у Node.js',
      done: false,
    });

    const list = await request(app).get('/api/webinars').expect(200);
    expect(list.body).toEqual([created.body]);
  });

  it('видаляє крайні пробіли під час створення вебінару', async () => {
    const res = await request(app)
      .post('/api/webinars')
      .send({ title: '   Доступність вебсайтів   ' })
      .expect(201);

    expect(res.body.title).toBe('Доступність вебсайтів');
  });

  it('приймає граничні довжини назви 5 і 100 символів', async () => {
    const minTitle = 'а'.repeat(5);
    const maxTitle = 'б'.repeat(100);

    const r1 = await request(app).post('/api/webinars').send({ title: minTitle }).expect(201);
    const r2 = await request(app).post('/api/webinars').send({ title: maxTitle }).expect(201);

    expect(r1.body.title).toBe(minTitle);
    expect(r2.body.title).toBe(maxTitle);
  });

  it('повертає окремий вебінар за ідентифікатором', async () => {
    await request(app).post('/api/webinars').send({ title: 'Основи Playwright' }).expect(201);
    const res = await request(app).get('/api/webinars/1').expect(200);
    expect(res.body).toEqual({ id: 1, title: 'Основи Playwright', done: false });
  });

  it('повертає 404 при читанні неіснуючого вебінару', async () => {
    const res = await request(app).get('/api/webinars/999').expect(404);
    expect(res.body).toEqual({ error: 'not_found' });
  });

  it('відхиляє занадто коротку назву (4 символи) і не змінює стан', async () => {
    const res = await request(app)
      .post('/api/webinars')
      .send({ title: 'Тест' })
      .expect(400);

    expect(res.body).toEqual({ error: 'invalid_title' });
    const list = await request(app).get('/api/webinars').expect(200);
    expect(list.body).toEqual([]);
  });

  it('відхиляє занадто довгу назву (101 символ) і не змінює стан', async () => {
    const res = await request(app)
      .post('/api/webinars')
      .send({ title: 'в'.repeat(101) })
      .expect(400);

    expect(res.body).toEqual({ error: 'invalid_title' });
    const list = await request(app).get('/api/webinars').expect(200);
    expect(list.body).toEqual([]);
  });

  it('позначає вебінар як проведений (done: true)', async () => {
    await request(app).post('/api/webinars').send({ title: 'Вступ до CI/CD' }).expect(201);

    const updated = await request(app)
      .patch('/api/webinars/1')
      .send({ done: true })
      .expect(200);

    expect(updated.body.done).toBe(true);
    const check = await request(app).get('/api/webinars/1').expect(200);
    expect(check.body.done).toBe(true);
  });

  // Міні-завдання з методичних вказівок: перевірити PATCH з done: false -> 400
  // і переконатися, що стан вебінару залишився незмінним.
  it('відхиляє PATCH із done: false та не змінює стан вебінару', async () => {
    await request(app).post('/api/webinars').send({ title: 'Аудит Lighthouse' }).expect(201);

    const bad = await request(app)
      .patch('/api/webinars/1')
      .send({ done: false })
      .expect(400);

    expect(bad.body).toEqual({ error: 'invalid_done' });
    const afterBad = await request(app).get('/api/webinars/1').expect(200);
    expect(afterBad.body.done).toBe(false);

    // Додаткова перевірка: після проведення повторний PATCH { done: false } не скидає стан
    await request(app).patch('/api/webinars/1').send({ done: true }).expect(200);
    await request(app).patch('/api/webinars/1').send({ done: false }).expect(400);
    const stillDone = await request(app).get('/api/webinars/1').expect(200);
    expect(stillDone.body.done).toBe(true);
  });

  it('повертає 404 при оновленні неіснуючого вебінару', async () => {
    const res = await request(app)
      .patch('/api/webinars/999')
      .send({ done: true })
      .expect(404);

    expect(res.body).toEqual({ error: 'not_found' });
  });

  it('повертає 400 при некоректному синтаксисі JSON', async () => {
    const res = await request(app)
      .post('/api/webinars')
      .set('Content-Type', 'application/json')
      .send('{"title":"Зламаний JSON"')
      .expect(400);

    expect(res.body).toEqual({ error: 'invalid_json' });
  });

  it('повертає 404 для невідомого API-маршруту', async () => {
    const res = await request(app).get('/api/unknown').expect(404);
    expect(res.body).toEqual({ error: 'route_not_found' });
  });
});
