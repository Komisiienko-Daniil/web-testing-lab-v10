import { describe, it, expect } from 'vitest';
import {
  normalizeTitle,
  MIN_TITLE_LENGTH,
  MAX_TITLE_LENGTH,
} from '../validation.js';

describe('normalizeTitle (Варіант 10: Вебінари, 5–100 символів)', () => {
  it('експортує коректні межі довжини', () => {
    expect(MIN_TITLE_LENGTH).toBe(5);
    expect(MAX_TITLE_LENGTH).toBe(100);
  });

  // Аналіз граничних значень: нижче мінімуму та вище максимуму
  it.each([0, 1, 4, 101, 120])('відхиляє назву довжиною %i символів', (length) => {
    // Arrange
    const raw = 'a'.repeat(length);
    // Act
    const result = normalizeTitle(raw);
    // Assert
    expect(result).toBeNull();
  });

  // Аналіз граничних значень: допустимі межі та внутрішні точки
  it.each([5, 6, 50, 99, 100])('приймає назву довжиною %i символів', (length) => {
    // Arrange
    const raw = 'a'.repeat(length);
    // Act
    const result = normalizeTitle(raw);
    // Assert
    expect(result).toBe(raw);
  });

  it('видаляє крайні пробіли та повертає нормалізовану назву', () => {
    expect(normalizeTitle('  Вступ до Vitest  ')).toBe('Вступ до Vitest');
  });

  it('перевіряє мінімальну довжину саме після trim (4 символи у пробілах)', () => {
    expect(normalizeTitle('   Тест   ')).toBeNull();
  });

  it('перевіряє максимальну довжину 100 символів після trim', () => {
    const valid = 'б'.repeat(100);
    expect(normalizeTitle(`  ${valid}  `)).toBe(valid);
  });

  // Міні-завдання: внутрішній пробіл зберігається, оскільки String.prototype.trim()
  // видаляє пробільні символи лише з початку та кінця рядка, не змінюючи середину.
  it('зберігає внутрішні пробіли всередині назви вебінару', () => {
    expect(normalizeTitle('  Тестування REST API  ')).toBe('Тестування REST API');
  });

  it('підтримує кириличні символи у назві вебінару', () => {
    expect(normalizeTitle('Вебінар')).toBe('Вебінар');
  });

  // Класи еквівалентності: некоректні значення та не-рядкові типи
  it.each([
    ['лише пробіли', '     '],
    ['null', null],
    ['undefined', undefined],
    ['число', 42],
    ['булеве значення', true],
    ['обʼєкт', { title: 'Вебінар' }],
    ['масив', ['Вебінар']],
  ])('відхиляє некоректний вхід (%s)', (_, value) => {
    expect(normalizeTitle(value)).toBeNull();
  });
});
