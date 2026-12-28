import { createApp } from './app.js';

const HOST = '127.0.0.1';
const PORT = Number(process.env.PORT) || 3000;

const app = createApp();
app.listen(PORT, HOST, () => {
  console.log(`Сервер «Менеджер вебінарів» запущено: http://${HOST}:${PORT}`);
});
