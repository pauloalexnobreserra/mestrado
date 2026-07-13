// use server'

/**
 * @fileOverview Suggests Amazonian food alternatives for common food items.
 *
 * - suggestAmazonianSubstitutions - A function that suggests Amazonian food substitutions.
 * - SuggestAmazonianSubstitutionsInput - The input type for the suggestAmazonianSubstitutions function.
 * - SuggestAmazonianSubstitutionsOutput - The return type for the suggestAmazonianSubstitutions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestAmazonianSubstitutionsInputSchema = z.object({
  foodItem: z.string().describe('The common food item to find an Amazonian substitute for.'),
});

export type SuggestAmazonianSubstitutionsInput = z.infer<
  typeof SuggestAmazonianSubstitutionsInputSchema
>;

const SuggestAmazonianSubstitutionsOutputSchema = z.object({
  substitutions: z
    .array(z.string())
    .describe(
      'A list of Amazonian food alternatives that are more nutritious or offer unique health benefits.'
    ),
  reasoning: z
    .string()
    .describe(
      'Explanation of why the suggested substitutions are beneficial, including nutritional information.'
    ),
});

export type SuggestAmazonianSubstitutionsOutput = z.infer<
  typeof SuggestAmazonianSubstitutionsOutputSchema
>;

export async function suggestAmazonianSubstitutions(
  input: SuggestAmazonianSubstitutionsInput
): Promise<SuggestAmazonianSubstitutionsOutput> {
  return suggestAmazonianSubstitutionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestAmazonianSubstitutionsPrompt',
  input: {schema: SuggestAmazonianSubstitutionsInputSchema},
  output: {schema: SuggestAmazonianSubstitutionsOutputSchema},
  prompt: `Suggest Amazonian food alternatives for {{foodItem}} that are more nutritious or offer unique health benefits. Explain why these substitutions are beneficial, including nutritional information. Return a list of substitutions and a detailed explanation of their benefits.`,
});

const suggestAmazonianSubstitutionsFlow = ai.defineFlow(
  {
    name: 'suggestAmazonianSubstitutionsFlow',
    inputSchema: SuggestAmazonianSubstitutionsInputSchema,
    outputSchema: SuggestAmazonianSubstitutionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
