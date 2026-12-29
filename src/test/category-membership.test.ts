import { describe, expect, it } from 'vitest';
import { countCategoryProducts } from '@/lib/category-membership';

describe('category product totals', () => {
  it('includes products linked to accessory categories without counting duplicates', () => {
    const products = [{ id: '1', category: 'chargers' }, { id: '2', category: 'accessories' }, { id: '3', category: 'audio' }];
    const links = [{ product_id: '1', category_id: 'charger-id' }, { product_id: '2', category_id: 'charger-id' }, { product_id: '3', category_id: 'audio-id' }];
    expect(countCategoryProducts({ id: 'charger-id', slug: 'chargers' }, products, links)).toBe(2);
  });
});