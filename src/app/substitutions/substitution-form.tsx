'use client';
import { useFormState, useFormStatus } from 'react-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { getSubstitutions } from './actions';
import { Loader2, Wand2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const initialState = {
  substitutions: [] as string[],
  reasoning: '',
  error: null as string | null,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-[120px]">
      {pending ? <Loader2 className="animate-spin" /> : 'Sugerir'}
    </Button>
  );
}

export function SubstitutionForm() {
  const [state, formAction] = useFormState(getSubstitutions, initialState);

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2">
            <Wand2 className="text-accent" />
            Substituições Inteligentes com IA
          </CardTitle>
          <CardDescription>
            Digite um alimento comum (ex: batata, arroz branco, açúcar) e nossa IA irá sugerir alternativas mais nutritivas da Amazônia.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="flex items-center gap-4">
            <Input
              name="foodItem"
              placeholder="Ex: Arroz branco"
              required
              className="flex-1"
              key={state.substitutions.join('')} // Reset input on success
            />
            <SubmitButton />
          </form>
        </CardContent>
      </Card>
      
      {state.error && (
        <Alert variant="destructive">
          <AlertTitle>Erro</AlertTitle>
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      {state.substitutions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Sugestões para você</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Alternativas Amazônicas:</h3>
              <ul className="list-disc list-inside space-y-1">
                {state.substitutions.map((sub, index) => (
                  <li key={index} className="font-medium text-primary">{sub}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Por que são melhores?</h3>
              <p className="text-muted-foreground whitespace-pre-line">{state.reasoning}</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
