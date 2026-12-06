import type { MealIngredientInput } from '../../../../packages/domain/nutrition.ts';
import type { NutrientMeasurement } from '../../../../packages/domain/nutrient-registry.ts';

export function isMealTotalItem(item: MealIngredientInput) {
    return item.food.source.provider === 'manual-meal';
}

/** A one-off meal uses the existing embedded food snapshot and one-serving calculation. */
export function mealTotalItem(mealId: string, version: string, name: string, nutrients: NutrientMeasurement[], previous?: MealIngredientInput): MealIngredientInput {
    return {
        ...(previous || {}), id: previous?.id || mealId + ':totals',
        food: {
            ...(previous?.food || {}), schemaVersion: 1, name, version, foodType: 'dish', state: 'prepared',
            basis: { value: '1', unit: 'serving' }, nutrients,
            source: { ...(previous?.food.source || {}), provider: 'manual-meal', sourceId: previous?.food.source.sourceId || mealId, version },
        },
        quantity: { value: '1', unit: 'serving' }, inputMethod: 'manual',
    };
}
