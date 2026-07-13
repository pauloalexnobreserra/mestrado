'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Calculator, Dumbbell, TrendingUp, TrendingDown, Target } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

type Gender = 'male' | 'female';
type Goal = 'lose' | 'maintain' | 'gain';

export interface HealthValues {
  imc: number | null;
  tmb: number | null;
  mealCalorieGoal?: number | null;
}

interface HealthCalculatorsProps {
  onCalculatorsUpdate: (values: HealthValues) => void;
}

const activityLevels = [
  { value: '1.2', label: 'Sedentário (pouco ou nenhum exercício)' },
  { value: '1.375', label: 'Levemente ativo (1-3 dias/semana)' },
  { value: '1.55', label: 'Moderadamente ativo (3-5 dias/semana)' },
  { value: '1.725', label: 'Muito ativo (6-7 dias/semana)' },
  { value: '1.9', label: 'Super ativo (exercício intenso + trabalho físico)' },
];

export function HealthCalculators({ onCalculatorsUpdate }: HealthCalculatorsProps) {
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<Gender>('male');
  const [imc, setImc] = useState<number | null>(null);
  const [tmb, setTmb] = useState<number | null>(null);
  const [activityFactor, setActivityFactor] = useState(activityLevels[0].value);
  const [tdee, setTdee] = useState<number | null>(null);
  const [goal, setGoal] = useState<Goal>('maintain');

  const calculate = () => {
    const h = parseFloat(height.replace(',', '.'));
    const w = parseFloat(weight.replace(',', '.'));
    const a = parseInt(age, 10);
    const af = parseFloat(activityFactor);
    
    let newImc: number | null = null;
    let newTmb: number | null = null;
    let newTdee: number | null = null;
    let newMealCalorieGoal: number | null = null;

    if (h > 50 && w > 10) {
      const heightInMeters = h / 100;
      newImc = w / (heightInMeters * heightInMeters);
      setImc(newImc);
    } else {
      setImc(null);
    }

    if (h > 50 && w > 10 && a > 5) {
      let tmbValue: number;
      if (gender === 'male') {
        tmbValue = 88.362 + (13.397 * w) + (4.799 * h) - (5.677 * a);
      } else {
        tmbValue = 447.593 + (9.247 * w) + (3.098 * h) - (4.330 * a);
      }
      
      newTmb = Math.max(tmbValue, 500);
      setTmb(newTmb);
      
      const tdeeValue = newTmb * af;
      newTdee = tdeeValue;
      setTdee(tdeeValue);
      
      let goalTdee = tdeeValue;
      if (goal === 'lose') {
        goalTdee -= 500;
      } else if (goal === 'gain') {
        goalTdee += 500;
      }
      
      // Ajuste: Divisor de 3 para meta de refeição principal (Café, Almoço ou Jantar)
      newMealCalorieGoal = Math.max(400, Math.round(goalTdee / 3));

    } else {
      setTmb(null);
      setTdee(null);
    }

    onCalculatorsUpdate({ imc: newImc, tmb: newTmb, mealCalorieGoal: newMealCalorieGoal });
  };
  
  useEffect(() => {
    if (height && weight && age) {
        calculate();
    }
  }, [gender, height, weight, age, activityFactor, goal]);

  const getImcClassification = (imc: number | null): string => {
    if (imc === null) return '';
    if (imc < 18.5) return 'Abaixo do peso';
    if (imc < 24.9) return 'Peso normal';
    if (imc < 29.9) return 'Sobrepeso';
    if (imc < 34.9) return 'Obesidade Grau I';
    if (imc < 39.9) return 'Obesidade Grau II';
    return 'Obesidade Grau III';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
          <Calculator className="text-accent"/>
          Calculadoras de Saúde
        </CardTitle>
        <CardDescription>
          Preencha seus dados para calcular seu IMC e TMB. Os valores são atualizados automaticamente e aceitam vírgula.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="weight">Peso (kg)</Label>
                <Input id="weight" placeholder="Ex: 70,5" value={weight} onChange={(e) => setWeight(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="height">Altura (cm)</Label>
                <Input id="height" placeholder="Ex: 175" value={height} onChange={(e) => setHeight(e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="age">Idade</Label>
              <Input id="age" type="number" placeholder="Ex: 30" value={age} onChange={(e) => setAge(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Gênero</Label>
              <RadioGroup value={gender} onValueChange={(value: string) => setGender(value as Gender)} className="flex gap-4">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="male" id="male" />
                  <Label htmlFor="male">Masculino</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="female" id="female" />
                  <Label htmlFor="female">Feminino</Label>
                </div>
              </RadioGroup>
            </div>
          </div>

          <div className="space-y-4">
            <Card className="bg-muted/50">
              <CardHeader className="p-4">
                <CardTitle className="text-lg">Resultados Iniciais</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0 space-y-4">
                <div>
                  <h3 className="font-semibold text-sm">Seu IMC</h3>
                  {imc !== null ? (
                    <p className="text-2xl font-bold">
                      {imc.toFixed(2)} 
                      <span className="text-base font-normal text-muted-foreground ml-2">({getImcClassification(imc)})</span>
                    </p>
                  ) : <p className="text-muted-foreground text-sm">Preencha os dados corretamente</p>}
                </div>
                 <div>
                  <h3 className="font-semibold text-sm">Sua TMB (kcal/dia)</h3>
                   {tmb !== null ? (
                    <p className="text-2xl font-bold">{tmb.toFixed(0)}</p>
                  ) : <p className="text-muted-foreground text-sm">Preencha os dados corretamente</p>}
                  <p className="text-xs text-muted-foreground">Calorias que seu corpo gasta em repouso absoluto.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {tmb && tmb > 0 && (
          <div className="mt-8">
            <h3 className="text-lg font-semibold font-headline flex items-center gap-2 mb-4">
              <Dumbbell className="text-accent" />
              Metas Calóricas Diárias
            </h3>
            <div className="grid md:grid-cols-2 gap-8">
               <div className="space-y-4">
                <div>
                  <Label>Qual seu nível de atividade?</Label>
                  <Select value={activityFactor} onValueChange={setActivityFactor}>
                    <SelectTrigger id="activity-level">
                      <SelectValue placeholder="Selecione seu nível de atividade" />
                    </SelectTrigger>
                    <SelectContent>
                      {activityLevels.map(level => (
                        <SelectItem key={level.value} value={level.value}>{level.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-2">Seu Gasto Energético Total Diário (GET) é de aproximadamente <strong className="text-primary">{tdee?.toFixed(0)} kcal</strong>.</p>
                </div>
                <div>
                  <Label>Qual seu objetivo?</Label>
                  <RadioGroup value={goal} onValueChange={(v) => setGoal(v as Goal)} className="flex gap-4 mt-2">
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="lose" id="lose" />
                      <Label htmlFor="lose">Perder Peso</Label>
                    </div>
                     <div className="flex items-center space-x-2">
                      <RadioGroupItem value="maintain" id="maintain" />
                      <Label htmlFor="maintain">Manter Peso</Label>
                    </div>
                     <div className="flex items-center space-x-2">
                      <RadioGroupItem value="gain" id="gain" />
                      <Label htmlFor="gain">Ganhar Peso</Label>
                    </div>
                  </RadioGroup>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Suas metas calóricas diárias são:</Label>
                <div className="flex items-center gap-4 p-3 rounded-lg bg-blue-500/10">
                  <div className="p-2 bg-background rounded-md"><TrendingDown className="text-blue-500" /></div>
                  <div>
                    <h4 className="font-semibold">Perder Peso</h4>
                    <p className="text-sm text-muted-foreground">~ <strong className="text-blue-500">{(Math.max(tdee! - 500, 1200)).toFixed(0)} kcal</strong>/dia</p>
                  </div>
                </div>
                 <div className="flex items-center gap-4 p-3 rounded-lg bg-green-500/10">
                   <div className="p-2 bg-background rounded-md"><Target className="text-green-500" /></div>
                  <div>
                    <h4 className="font-semibold">Manter Peso</h4>
                    <p className="text-sm text-muted-foreground">~ <strong className="text-green-500">{tdee?.toFixed(0)} kcal</strong>/dia</p>
                  </div>
                </div>
                 <div className="flex items-center gap-4 p-3 rounded-lg bg-red-500/10">
                   <div className="p-2 bg-background rounded-md"><TrendingUp className="text-red-500" /></div>
                  <div>
                    <h4 className="font-semibold">Ganhar Peso</h4>
                    <p className="text-sm text-muted-foreground">~ <strong className="text-red-500">{(tdee! + 500).toFixed(0)} kcal</strong>/dia</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <Accordion type="single" collapsible className="w-full mt-6">
          <AccordionItem value="info">
            <AccordionTrigger className="text-sm">O que significam estes valores?</AccordionTrigger>
            <AccordionContent className="space-y-4 text-sm text-muted-foreground">
              <p>
                <strong>IMC (Índice de Massa Corporal):</strong> É uma medida internacional usada para calcular se uma pessoa está no peso ideal.
              </p>
              <p>
                <strong>TMB (Taxa Metabólica Basal):</strong> É a quantidade de calorias que seu corpo precisa para manter suas funções vitais em repouso absoluto.
              </p>
              <p>
                <strong>GET (Gasto Energético Total):</strong> É a quantidade total de calorias que você queima em um dia, incluindo todas as suas atividades físicas e mentais.
              </p>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
}
