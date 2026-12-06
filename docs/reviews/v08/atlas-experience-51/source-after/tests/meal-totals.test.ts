import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateMealNutrition, validateNutritionRecord } from '../packages/domain/nutrition.ts';
import { mealTotalItem, isMealTotalItem } from '../apps/web/src/lib/meal-totals.ts';
import type { NutrientMeasurement } from '../packages/domain/nutrient-registry.ts';

const nutrients: NutrientMeasurement[] = [
    { id: 'kcal', nutrientId: 'energy', value: '742.5', unit: 'kcal', basis: 'mass', status: 'label' },
    { id: 'protein', nutrientId: 'protein', value: '48.6', unit: 'g', basis: 'mass', status: 'label' },
    { id: 'carbs', nutrientId: 'carbohydrate', value: '86.4', unit: 'g', basis: 'mass', status: 'label' },
    { id: 'fat', nutrientId: 'fat', value: '22.8', unit: 'g', basis: 'mass', status: 'label' },
];

test('One-off meal totals retain exact decimals through the native meal calculation and record', () => {
    const item = mealTotalItem('meal-1', 'v1', '午餐｜Salmon bowl・昼食', nutrients);
    const calculation = calculateMealNutrition({ items: [item] });
    const note = '完整午餐：185 g\n\nCooked grain / café 🪴\n\n日本語：昼食の記録。';
    const record = validateNutritionRecord({ schemaVersion: 1, name: item.food.name, date: '2026-12-06', timezone: 'Asia/Taipei', status: 'consumed', mealSlot: 'lunch', occurredAt: '2026-12-06T04:20:00.000Z', calculation, note });
    assert.deepEqual(['energy', 'protein', 'carbohydrate', 'fat'].map(key => record.calculation.totals[key].amount), ['742.5', '48.6', '86.4', '22.8']);
    assert.equal(record.note, note);
    assert.deepEqual(record.calculation.input.items[0].food.nutrients, nutrients);
    assert.equal(item.food.source.sourceId, 'meal-1');
    assert.equal(isMealTotalItem(item), true);
});

test('Editing direct totals retains embedded item and measurement IDs, and zero remains known', () => {
    const original = mealTotalItem('meal-1', 'v1', '午餐', nutrients);
    const edited = mealTotalItem('meal-1', 'v2', '午餐｜修改', nutrients.map(row => row.nutrientId === 'fat' ? { ...row, value: '0', status: 'zero' } : row), original);
    assert.equal(edited.id, original.id);
    assert.equal(edited.food.source.sourceId, original.food.source.sourceId);
    assert.deepEqual(edited.food.nutrients.map(row => row.id), original.food.nutrients.map(row => row.id));
    const calculation = calculateMealNutrition({ items: [edited] });
    assert.equal(calculation.totals.fat.amount, '0');
    assert.equal(calculation.totals.fat.complete, true);
    assert.equal(calculation.totals.fiber?.amount ?? null, null);
    assert.equal(original.food.nutrients.find(row => row.nutrientId === 'fat')?.value, '22.8');
});
