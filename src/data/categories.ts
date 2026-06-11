export type CategoryId = 'electronics' | 'fashion' | 'home' | 'beauty' | 'sport' | 'kids' | 'auto' | 'books';

export interface Category {
  id: CategoryId;
  label: string;
  emoji: string;
}

export const CATEGORIES: Category[] = [
  { id: 'electronics', label: 'Электроника', emoji: '📱' },
  { id: 'fashion', label: 'Одежда', emoji: '👗' },
  { id: 'home', label: 'Дом', emoji: '🏠' },
  { id: 'beauty', label: 'Красота', emoji: '💄' },
  { id: 'sport', label: 'Спорт', emoji: '⚽' },
  { id: 'kids', label: 'Детям', emoji: '🧸' },
  { id: 'auto', label: 'Авто', emoji: '🚗' },
  { id: 'books', label: 'Книги', emoji: '📚' },
];
