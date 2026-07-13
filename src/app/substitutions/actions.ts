'use server';

import { suggestAmazonianSubstitutions, SuggestAmazonianSubstitutionsOutput } from '@/ai/flows/suggest-amazonian-substitutions';
import { z } from 'zod';

interface FormState {
  substitutions: string[];
  reasoning: string;
  error: string | null;
}

const formSchema = z.object({
  foodItem: z.string().min(1, 'Por favor, insira um alimento.'),
});

export async function getSubstitutions(prevState: FormState, formData: FormData): Promise<FormState> {
  const validatedFields = formSchema.safeParse({
    foodItem: formData.get('foodItem'),
  });

  if (!validatedFields.success) {
    return {
      substitutions: [],
      reasoning: '',
      error: validatedFields.error.flatten().fieldErrors.foodItem?.[0] ?? 'Erro de validação.',
    };
  }

  try {
    const { foodItem } = validatedFields.data;
    const result: SuggestAmazonianSubstitutionsOutput = await suggestAmazonianSubstitutions({ foodItem });
    
    if (!result || !result.substitutions || result.substitutions.length === 0) {
      return {
        substitutions: [],
        reasoning: '',
        error: 'Não foi possível encontrar substituições para este alimento. Tente outro.'
      }
    }
    
    return {
      substitutions: result.substitutions,
      reasoning: result.reasoning,
      error: null,
    };
  } catch (error) {
    console.error(error);
    return {
      substitutions: [],
      reasoning: '',
      error: 'Ocorreu um erro ao se comunicar com a IA. Tente novamente mais tarde.',
    };
  }
}
