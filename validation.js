export const MIN_TITLE_LENGTH = 5;
export const MAX_TITLE_LENGTH = 100;

/**
 * Нормалізує та валідує назву вебінару (Індивідуальний варіант 10).
 *
 * Правило: після видалення крайніх пробільних символів (trim)
 * назва повинна містити від 5 до 100 кодових одиниць UTF-16 включно.
 * Внутрішні пробіли зберігаються без змін.
 *
 * @param {unknown} value - Вхідне значення назви вебінару.
 * @returns {string | null} Нормалізований рядок або null, якщо дані некоректні.
 */
export function normalizeTitle(value) {
  if (typeof value !== 'string') return null;
  const title = value.trim();
  return title.length >= MIN_TITLE_LENGTH && title.length <= MAX_TITLE_LENGTH
    ? title
    : null;
}
