# Лабораторна робота № 8 — Тестування веб-додатків (Варіант 10: Вебінари)

Навчальний вебзастосунок **«Менеджер вебінарів»** для дисципліни «WEB-програмування» (Черкаський державний технологічний університет, кафедра комп’ютерних наук та системного аналізу).

- **Предметна область (Варіант 10):** Вебінари.
- **Правило валідації:** назва вебінару після `trim()` має містити від **5 до 100** кодових одиниць UTF-16 (`length`).
- **Стан ресурсу:** `done: false` («заплановано») → `done: true` («проведено»).
- **Зберігання даних:** оперативна пам’ять сервера (ізольований масив у фабриці `createApp()`).

## Структура проєкту

```text
web-testing-lab-v10/
├── .github/
│   └── workflows/
│       └── tests.yml          # CI-конвеєр GitHub Actions
├── e2e/
│   └── webinars.spec.js       # 4 наскрізні (E2E) тести Playwright
├── public/
│   ├── app.js                 # Клієнтська логіка (fetch, безпечний textContent)
│   ├── index.html             # Семантична розмітка інтерфейсу (lang="uk")
│   └── styles.css             # Доступні стилі (контраст, focus-visible, масштаб 200%)
├── tests/
│   ├── api.test.js            # 13 інтеграційних тестів Supertest
│   └── validation.test.js     # 23 модульні тести Vitest
├── .gitignore
├── app.js                     # Фабрика Express REST API (createApp)
├── package.json               # Маніфест Node.js ESM і npm-скрипти
├── playwright.config.js       # Конфігурація Playwright (Chromium, HTML-звіт, trace)
├── README.md                  # Інструкція із запуску та перевірки
├── server.js                  # Точка входу локального HTTP-сервера (127.0.0.1:3000)
├── validation.js              # Ізольована бізнес-логіка валідації назви
└── vitest.config.js           # Конфігурація Vitest (include: tests/**/*.test.js)
```

## Системні вимоги та залежності

- **Node.js** версії 22 LTS (або сумісної новішої LTS) та **npm**.
- **Git** (для CI/CD у GitHub Actions).
- Браузер **Chromium** (встановлюється через Playwright) та **Google Chrome** / **Chromium** для DevTools і Lighthouse.
- Залежність runtime: `express`.
- Залежності розробки: `vitest`, `supertest`, `@playwright/test`.

## Встановлення

1. Розпакуйте архів і перейдіть до каталогу проєкту:
   ```bash
   cd web-testing-lab-v10
   ```
2. Встановіть залежності та згенеруйте `package-lock.json` (обов’язково збережіть його у Git для роботи `npm ci` у CI):
   ```bash
   npm install
   ```
3. Встановіть браузер Chromium для Playwright (у Linux за потреби додайте `--with-deps`):
   ```bash
   npx playwright install chromium
   ```

## Запуск застосунку

```bash
npm start
```

Після запуску відкрийте у браузері: <http://127.0.0.1:3000>. Зупинка сервера — `Ctrl + C`.

## Запуск тестів

1. **Модульні та інтеграційні тести (Vitest + Supertest):**
   ```bash
   npm test
   ```
   Очікується виконання **36 тестів Vitest** (23 у `tests/validation.test.js` та 13 у `tests/api.test.js`). Разом із 4 наскрізними тестами Playwright проєкт містить **40 автоматизованих тестів**.
   *(Примітка: у пісочниці підготовки файлів середовища Node.js/npm/Chromium не було, тому фактичний прогін потрібно виконати локально.)*

2. **Наскрізні (E2E) тести (Playwright):**
   Перед запуском переконайтеся, що ручний сервер на порту `3000` зупинено (`reuseExistingServer: false`).
   ```bash
   npm run test:e2e
   ```
   Очікується виконання **4 сценаріїв** у `e2e/webinars.spec.js`.

3. **Перегляд HTML-звіту Playwright:**
   ```bash
   npm run test:e2e:report
   ```

## Перевірка дефекту BUG-01 (навчальна регресія)

1. Тимчасово змініть у файлі `validation.js` значення `MIN_TITLE_LENGTH` з `5` на `6`.
2. Запустіть `npm test` — зафіксуйте падіння перевірок на межі `5` символів (скріншот для звіту).
3. Поверніть `MIN_TITLE_LENGTH = 5` у `validation.js`.
4. Повторно виконайте `npm test` і `npm run test:e2e` для підтвердження виправлення та регресійної перевірки.

## Налаштування CI/CD (GitHub Actions)

```bash
git init -b main
git add .
git commit -m "Lab 8 Variant 10: Webinars manager and tests"
git remote add origin <URL-вашого-репозиторію>
git push -u origin main
```

Переконайтеся, що `package-lock.json` потрапив у коміт (він не доданий до `.gitignore`), і перевірте вкладку **Actions** у GitHub.

## API-маршрути

| Метод | Endpoint | Опис | Статуси |
|---|---|---|---|
| `GET` | `/api/webinars` | Список усіх вебінарів | `200` |
| `GET` | `/api/webinars/:id` | Один вебінар за `id` | `200` / `404` |
| `POST` | `/api/webinars` | Створення (`{ "title": "..." }`) | `201` / `400` |
| `PATCH` | `/api/webinars/:id` | Позначення проведеним (`{ "done": true }`) | `200` / `400` / `404` |
