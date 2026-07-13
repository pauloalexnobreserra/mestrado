'use server';

import { explainNutritionalBenefits, ExplainNutritionalBenefitsOutput } from '@/ai/flows/explain-nutritional-benefits';

export async function getDetailedBenefits(foodNames: string[]): Promise<ExplainNutritionalBenefitsOutput | null> {
  try {
    return await explainNutritionalBenefits({ foods: foodNames });
  } catch (error) {
    console.error('Erro ao buscar benefícios:', error);
    return null;
  }
}
