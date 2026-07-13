'use server';

/**
 * @fileOverview Explica os benefícios nutricionais de alimentos da Amazônia.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExplainNutritionalBenefitsInputSchema = z.object({
  foods: z.array(z.string()).describe('Lista de nomes de alimentos para explicar os benefícios.'),
});

export type ExplainNutritionalBenefitsInput = z.infer<typeof ExplainNutritionalBenefitsInputSchema>;

const ExplainNutritionalBenefitsOutputSchema = z.object({
  intro: z.string().describe('Uma introdução sobre a importância desses alimentos na dieta.'),
  details: z.array(z.object({
    name: z.string().describe('Nome do alimento.'),
    scientificBenefit: z.string().describe('Explicação fidedigna e científica do benefício nutricional.'),
    vitaminRichness: z.string().describe('Principais vitaminas e minerais presentes.')
  })),
  conclusion: z.string().describe('Uma conclusão sobre como esses alimentos ajudam na saúde a longo prazo.'),
});

export type ExplainNutritionalBenefitsOutput = z.infer<typeof ExplainNutritionalBenefitsOutputSchema>;

export async function explainNutritionalBenefits(input: ExplainNutritionalBenefitsInput): Promise<ExplainNutritionalBenefitsOutput> {
  return explainNutritionalBenefitsFlow(input);
}

const explainNutritionalBenefitsFlow = ai.defineFlow(
  {
    name: 'explainNutritionalBenefitsFlow',
    inputSchema: ExplainNutritionalBenefitsInputSchema,
    outputSchema: ExplainNutritionalBenefitsOutputSchema,
  },
  async input => {
    const {output} = await ai.generate({
      prompt: `Você é um nutricionista especializado em biodiversidade amazônica. 
      Com base em fontes fidedignas (como estudos da EMBRAPA e tabelas nutricionais oficiais), 
      descreva detalhadamente as vantagens de ingerir os seguintes alimentos: {{#each foods}}{{{this}}}, {{/each}}.
      Foque na densidade de micronutrientes, compostos bioativos e impacto na saúde celular.`,
      input: input,
      output: {schema: ExplainNutritionalBenefitsOutputSchema}
    });
    return output!;
  }
);
