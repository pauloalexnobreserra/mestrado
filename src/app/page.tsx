'use client';

import { useState, useEffect } from 'react';
import { AppHeader } from "@/components/app-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from '@/components/ui/checkbox';
import { foods, AmazonFood } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Wallet, Target, User, ShieldCheck, Loader2 } from 'lucide-react';
import { HealthCalculators, HealthValues } from '@/components/health-calculators';
import { ProblemSheet } from '@/components/problem-sheet';
import { cn } from '@/lib/utils';
import { getDetailedBenefits } from '@/app/actions/nutrition-actions';
import { ExplainNutritionalBenefitsOutput } from '@/ai/flows/explain-nutritional-benefits';

const generateWallets = () => {
  // Valores inteiros coerentes com uma refeição (R$ 15 a R$ 60)
  const baseAmounts = [15, 20, 25, 30, 35, 40, 45, 50, 55, 60];
  return baseAmounts.map((amount, index) => ({
    id: `wallet-${index + 1}`,
    amount: amount, // Agora apenas valores inteiros
  })).sort(() => Math.random() - 0.5);
};

const characters = [
  { id: 'curumim', name: 'Curumim', description: 'Jovem explorador da floresta com sabedoria ancestral.' },
  { id: 'yara', name: 'Yara', description: 'Sábia conhecedora das plantas medicinais.' },
  { id: 'boto', name: 'Mestre Boto', description: 'Chef especialista em sabores e tradições locais.' },
];

export default function Home() {
  const [selectedAvatar, setSelectedAvatar] = useState<string | null>(null);
  const [selectedFoods, setSelectedFoods] = useState<string[]>([]);
  const [wallets, setWallets] = useState<{ id: string; amount: number }[]>([]);
  const [selectedWallet, setSelectedWallet] = useState<string | null>(null);
  const [problemOpen, setProblemOpen] = useState(false);
  const [problemData, setProblemData] = useState<{ budget: number; foods: AmazonFood[]; caloricLimit: number | null; avatar: string | null } | null>(null);
  const [healthData, setHealthData] = useState<HealthValues>({ tmb: null, imc: null });
  const [mealCalorieGoal, setMealCalorieGoal] = useState<number | null>(null);
  
  const [aiBenefits, setAiBenefits] = useState<ExplainNutritionalBenefitsOutput | null>(null);
  const [loadingBenefits, setLoadingBenefits] = useState(false);

  const { toast } = useToast();

  useEffect(() => {
    setWallets(generateWallets());
  }, []);

  // Busca benefícios quando 2 alimentos são selecionados
  useEffect(() => {
    if (selectedFoods.length === 2) {
      const names = foods.filter(f => selectedFoods.includes(f.id)).map(f => f.name);
      setLoadingBenefits(true);
      getDetailedBenefits(names).then(data => {
        setAiBenefits(data);
        setLoadingBenefits(false);
      }).catch(() => setLoadingBenefits(false));
    } else {
      setAiBenefits(null);
    }
  }, [selectedFoods]);

  const handleFoodSelection = (foodId: string) => {
    setSelectedFoods(prev => {
      if (prev.includes(foodId)) {
        return prev.filter(id => id !== foodId);
      }
      if (prev.length < 2) {
        return [...prev, foodId];
      }
      toast({
        variant: 'destructive',
        title: "Limite atingido",
        description: "Você só pode selecionar 2 alimentos.",
      })
      return prev;
    });
  };
  
  const handleHealthUpdate = (values: HealthValues) => {
    setHealthData({ imc: values.imc, tmb: values.tmb });
    setMealCalorieGoal(values.mealCalorieGoal ?? null);
  };

  const handleSubmit = () => {
    if (!selectedAvatar) {
      toast({ variant: "destructive", title: "Quem é seu guia?", description: "Escolha um personagem para te acompanhar." });
      return;
    }
    const wallet = wallets.find(w => w.id === selectedWallet);

    if (!wallet) {
      toast({ variant: "destructive", title: "Orçamento não definido", description: "Você precisa escolher uma carteira antes de continuar." });
      return;
    }
    if (selectedFoods.length !== 2) {
      toast({ variant: "destructive", title: "Seleção incompleta", description: "Você precisa escolher exatamente 2 alimentos." });
      return;
    }

    if (!mealCalorieGoal) {
      toast({ variant: "destructive", title: "Dados de saúde incompletos", description: "Preencha suas calculadoras de saúde para definir sua meta de calorias." });
      return;
    }
    
    const foodsForProblem = foods.filter(f => selectedFoods.includes(f.id));

    setProblemData({
      budget: wallet.amount,
      foods: foodsForProblem,
      caloricLimit: mealCalorieGoal,
      avatar: characters.find(c => c.id === selectedAvatar)?.name || null,
    });
    setProblemOpen(true);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: 0,
    }).format(value);
  }

  return (
    <div className="flex flex-col h-full">
      <AppHeader title="Planejamento Nutricional" className="bg-white/40 backdrop-blur-sm" />
      <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        <div className="text-center space-y-2 py-4">
          <h2 className="text-4xl font-headline font-bold text-primary drop-shadow-sm">Sua Jornada Nutricional</h2>
          <p className="text-muted-foreground max-w-3xl mx-auto text-lg leading-relaxed">
            Selecione seu guia e descubra o poder dos superalimentos amazônicos através da matemática.
          </p>
        </div>

        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
              <User className="text-primary" />
              Escolha seu Guia
            </CardTitle>
            <CardDescription>Quem irá te acompanhar nesta expedição matemática e nutricional?</CardDescription>
          </CardHeader>
          <CardContent>
            <RadioGroup value={selectedAvatar ?? ''} onValueChange={setSelectedAvatar} className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {characters.map((char) => (
                <Label
                  key={char.id}
                  htmlFor={char.id}
                  className={cn(
                    "relative flex flex-col items-center p-6 rounded-xl border-2 bg-white/50 hover:bg-white/80 transition-all cursor-pointer text-center",
                    selectedAvatar === char.id ? "border-primary ring-2 ring-primary bg-white/90 shadow-lg" : "border-transparent"
                  )}
                >
                  <RadioGroupItem value={char.id} id={char.id} className="sr-only" />
                  <h3 className="text-2xl font-bold text-primary">{char.name}</h3>
                  <p className="text-sm text-muted-foreground mt-2 px-2">{char.description}</p>
                </Label>
              ))}
            </RadioGroup>
          </CardContent>
        </Card>

        <div className="glass-card rounded-lg p-1">
          <HealthCalculators onCalculatorsUpdate={handleHealthUpdate} />
        </div>
        
        {mealCalorieGoal && (
          <Card className={cn("glass-card border-primary/50 text-center")}>
             <CardHeader>
                <CardTitle className="font-headline flex items-center justify-center gap-2 text-primary text-2xl">
                  <Target />
                  Seu Objetivo de Calorias por Refeição
                </CardTitle>
              </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-lg">Com base nos seus dados e objetivo pessoal, sua meta para esta refeição é:</p>
              <p className="text-5xl font-bold text-primary mt-4">{mealCalorieGoal} kcal</p>
            </CardContent>
          </Card>
        )}

        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
              <Wallet className="text-primary" />
              Escolha seu Orçamento
            </CardTitle>
            <CardDescription>Selecione uma carteira surpresa para suas compras.</CardDescription>
          </CardHeader>
          <CardContent>
            <RadioGroup value={selectedWallet ?? ''} onValueChange={setSelectedWallet} className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {wallets.map((wallet) => (
                <Label
                  key={wallet.id}
                  htmlFor={wallet.id}
                  className="flex flex-col items-center justify-center gap-3 p-4 rounded-lg border bg-white/50 hover:bg-white/80 transition-colors cursor-pointer data-[state=checked]:border-primary"
                >
                  <div className='relative'>
                    <div className="flex items-center justify-center w-20 h-20 rounded-full bg-primary/10">
                      <Wallet className="w-10 h-10 text-primary" />
                    </div>
                    <RadioGroupItem value={wallet.id} id={wallet.id} className="absolute top-1 right-1" />
                  </div>
                  <div className='text-center h-7 flex items-center justify-center'>
                    <p className="font-bold text-lg text-card-foreground">
                      {selectedWallet === wallet.id ? formatCurrency(wallet.amount) : '???'}
                    </p>
                  </div>
                </Label>
              ))}
            </RadioGroup>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="font-headline">Sabores da Amazônia</CardTitle>
            <CardDescription>Analise os dados nutricionais (por 100g) e selecione exatamente 2 ingredientes.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {foods.map((food) => (
                  <label
                    key={food.id}
                    className={cn(
                      "flex flex-col gap-3 p-4 rounded-lg border bg-white/50 hover:bg-white/80 transition-all cursor-pointer hover:scale-[1.02] shadow-sm",
                      selectedFoods.includes(food.id) ? "border-primary ring-1 ring-primary" : "border-border"
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <Checkbox
                        id={food.id}
                        checked={selectedFoods.includes(food.id)}
                        onCheckedChange={() => handleFoodSelection(food.id)}
                        disabled={selectedFoods.length >= 2 && !selectedFoods.includes(food.id)}
                        aria-label={`Selecionar ${food.name}`}
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-base text-primary">{food.name}</span>
                          <span className="text-xs font-bold bg-primary/10 text-primary px-2 py-1 rounded-full">
                            {formatCurrency(food.pricePerKg / 10)}/100g
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-1 pt-2 border-t border-primary/10">
                      <div className="flex flex-col items-center p-1 rounded bg-muted/30">
                        <span className="text-[10px] uppercase font-semibold text-muted-foreground">Prot</span>
                        <span className="text-sm font-bold text-foreground">{food.nutrients.protein}g</span>
                      </div>
                      <div className="flex flex-col items-center p-1 rounded bg-muted/30">
                        <span className="text-[10px] uppercase font-semibold text-muted-foreground">Carb</span>
                        <span className="text-sm font-bold text-foreground">{food.nutrients.carbs}g</span>
                      </div>
                      <div className="flex flex-col items-center p-1 rounded bg-muted/30">
                        <span className="text-[10px] uppercase font-semibold text-muted-foreground">Gord</span>
                        <span className="text-sm font-bold text-foreground">{food.nutrients.fat}g</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-muted-foreground mt-1 px-1">
                      <span>Calorias: <strong>{food.nutrients.calories} kcal</strong></span>
                      <span>Fibras: <strong>{food.nutrients.fiber}g</strong></span>
                    </div>
                  </label>
                ))}
              </div>

              {/* Seção de Vantagens Nutricionais (Aparece após selecionar 2) */}
              {(loadingBenefits || aiBenefits) && (
                <Card className="bg-primary/5 border-primary/20 border-dashed animate-in fade-in slide-in-from-bottom-2 duration-500">
                  <CardHeader className="p-4">
                    <CardTitle className="text-lg font-headline flex items-center gap-2 text-primary">
                      <ShieldCheck className="h-5 w-5" />
                      Vantagens Nutricionais dos Escolhidos
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {loadingBenefits ? (
                      <div className="flex items-center gap-2 text-muted-foreground py-4">
                        <Loader2 className="animate-spin h-5 w-5" />
                        <span>Buscando evidências científicas na floresta...</span>
                      </div>
                    ) : aiBenefits && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {aiBenefits.details.map((d, i) => (
                          <div key={i} className="bg-white/60 p-4 rounded-xl border border-primary/10 shadow-sm">
                            <h4 className="font-bold text-primary text-base mb-1">{d.name}</h4>
                            <p className="text-sm text-foreground/80 leading-relaxed mb-2">{d.scientificBenefit}</p>
                            <div className="flex items-center gap-1 text-[11px] font-bold text-accent-foreground uppercase tracking-wider">
                              <span className="bg-accent/20 px-2 py-0.5 rounded">Vitaminas: {d.vitaminRichness}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              <div className="flex justify-end pt-4">
                <Button onClick={handleSubmit} size="lg" className="shadow-lg px-8">
                  Confirmar e Ver Desafio ({selectedFoods.length}/2)
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
      {problemData && (
        <ProblemSheet
          open={problemOpen}
          onOpenChange={setProblemOpen}
          budget={problemData.budget}
          foods={problemData.foods}
          caloricLimit={problemData.caloricLimit}
          avatar={problemData.avatar}
          initialAiBenefits={aiBenefits}
        />
      )}
    </div>
  );
}
