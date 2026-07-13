'use client';

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { AmazonFood } from "@/lib/data";
import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { FileText, ExternalLink, Sparkles, TrendingUp, Target, DollarSign, Zap, BarChart3, Info, MapPin } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { useToast } from "@/hooks/use-toast";
import { jsPDF } from "jspdf";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { ExplainNutritionalBenefitsOutput } from "@/ai/flows/explain-nutritional-benefits";
import { OptimizationGraph } from "./optimization-graph";

interface ProblemSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  budget: number;
  foods: AmazonFood[];
  caloricLimit: number | null;
  avatar: string | null;
  initialAiBenefits?: ExplainNutritionalBenefitsOutput | null;
}

type ModelValues = {
  objFunc: string[];
  budgetConstraint: string[];
  calConstraint: string[];
};

const initialModel: ModelValues = {
  objFunc: ['', ''],
  budgetConstraint: ['', '', ''],
  calConstraint: ['', '', ''],
};

export function ProblemSheet({ open, onOpenChange, budget, foods, caloricLimit, avatar, initialAiBenefits }: ProblemSheetProps) {
  const { toast } = useToast();
  const [modelVerified, setModelVerified] = useState(false);
  const [userModel, setUserModel] = useState<ModelValues>(initialModel);

  useEffect(() => {
    if (open) {
      setModelVerified(false);
      setUserModel(initialModel);
    }
  }, [open]);

  const handleModelChange = (type: keyof ModelValues, index: number, value: string) => {
    const newModel = { ...userModel };
    newModel[type][index] = value;
    setUserModel(newModel);
  };

  const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  
  const correctModel = useMemo(() => {
    if (foods.length !== 2 || !caloricLimit) return null;
    const food1 = foods[0];
    const food2 = foods[1];
    return {
      objFunc: [food1.nutrients.protein, food2.nutrients.protein],
      budgetConstraint: [food1.pricePerKg / 10, food2.pricePerKg / 10, budget],
      calConstraint: [food1.nutrients.calories, food2.nutrients.calories, caloricLimit],
    }
  }, [foods, budget, caloricLimit]);

  const checkModel = () => {
    if (!correctModel) return;
    const parseVal = (val: string) => {
      if (!val) return 0;
      return parseFloat(val.replace(',', '.')) || 0;
    };
    const EPSILON = 0.1;

    const isCorrect = 
      Math.abs(parseVal(userModel.objFunc[0]) - correctModel.objFunc[0]) < EPSILON &&
      Math.abs(parseVal(userModel.objFunc[1]) - correctModel.objFunc[1]) < EPSILON &&
      Math.abs(parseVal(userModel.budgetConstraint[0]) - correctModel.budgetConstraint[0]) < EPSILON &&
      Math.abs(parseVal(userModel.budgetConstraint[1]) - correctModel.budgetConstraint[1]) < EPSILON &&
      Math.abs(parseVal(userModel.budgetConstraint[2]) - correctModel.budgetConstraint[2]) < EPSILON &&
      Math.abs(parseVal(userModel.calConstraint[0]) - correctModel.calConstraint[0]) < EPSILON &&
      Math.abs(parseVal(userModel.calConstraint[1]) - correctModel.calConstraint[1]) < EPSILON &&
      Math.abs(parseVal(userModel.calConstraint[2]) - correctModel.calConstraint[2]) < EPSILON;

    if (isCorrect) {
      setModelVerified(true);
      toast({ title: 'Modelo Simplex Verificado!', description: 'Os coeficientes estão corretos. Analise a Região Viável no gráfico.' });
    } else {
      toast({ variant: 'destructive', title: 'Ajuste os valores', description: 'Revise os dados na ficha técnica.' });
    }
  };

  const optimalSolution = useMemo(() => {
    if (foods.length !== 2 || !caloricLimit || caloricLimit <= 0) return null;
    
    const f1 = foods[0], f2 = foods[1];
    const p1 = f1.nutrients.protein, p2 = f2.nutrients.protein;
    const cost1 = f1.pricePerKg / 10, cost2 = f2.pricePerKg / 10;
    const cal1 = f1.nutrients.calories, cal2 = f2.nutrients.calories;

    const candidates = [
      { x: 0, y: 0 },
      { x: budget / cost1, y: 0 },
      { x: caloricLimit / cal1, y: 0 },
      { x: 0, y: budget / cost2 },
      { x: 0, y: caloricLimit / cal2 },
    ];

    const det = cost1 * cal2 - cost2 * cal1;
    if (Math.abs(det) > 1e-9) {
      const ix = (budget * cal2 - caloricLimit * cost2) / det;
      const iy = (caloricLimit * cost1 - budget * cal1) / det;
      candidates.push({ x: ix, y: iy });
    }

    const EPS = 1e-7;
    const feasiblePoints = candidates.filter(p => 
      p.x >= -EPS && 
      p.y >= -EPS && 
      (cost1 * p.x + cost2 * p.y) <= budget + EPS && 
      (cal1 * p.x + cal2 * p.y) <= caloricLimit + EPS
    );

    let maxZ = -Infinity;
    let best = { x: 0, y: 0 };

    feasiblePoints.forEach(p => {
      const currentZ = p1 * p.x + p2 * p.y;
      if (currentZ > maxZ) {
        maxZ = currentZ;
        best = p;
      }
    });

    return {
      x1: Math.max(0, best.x),
      x2: Math.max(0, best.y),
      protein: Math.max(0, maxZ),
      cost: cost1 * best.x + cost2 * best.y,
      calories: cal1 * best.x + cal2 * best.y
    };
  }, [foods, budget, caloricLimit]);

  const getEngagingText = () => {
    const calorieStr = caloricLimit ? `${caloricLimit} kcal` : "seu limite";
    const budgetStr = formatCurrency(budget);
    const f1 = foods[0], f2 = foods[1];
    
    const goalText = "MISSÃO: Use o Simplex para MAXIMIZAR a PROTEÍNA total!";
    const constraintText = `LIMITES: ${budgetStr} de orçamento e ${calorieStr}.`;
    const dataText = `DADOS: ${f1.name} (x1) e ${f2.name} (x2).`;

    switch(avatar) {
      case 'Curumim': return `Ei! Vamos equilibrar os recursos da mata. ${goalText} ${constraintText}`;
      case 'Yara': return `A harmonia da vida exige inteligência. ${goalText} Respeite: ${constraintText}`;
      case 'Mestre Boto': return `Na cozinha da floresta, a matemática é o segredo! ${goalText} Ficha: ${dataText}`;
      default: return `${goalText} ${constraintText}`;
    }
  };

  const getSolutionText = () => {
    if (!optimalSolution) return "";
    const { x1, x2, protein } = optimalSolution;
    const f1 = foods[0].name, f2 = foods[1].name;
    const q1 = (x1 * 100).toFixed(0), q2 = (x2 * 100).toFixed(0);

    const base = `SOLUÇÃO ÓTIMA: Com ${q1}g de ${f1} e ${q2}g de ${f2}, atingimos ${protein.toFixed(1)}g de proteína!`;

    switch(avatar) {
      case 'Curumim': return `Mandou muito bem! ${base} É a nutrição máxima da floresta!`;
      case 'Yara': return `Equilíbrio perfeito! ${base} Você alcançou a harmonia nutricional.`;
      case 'Mestre Boto': return `Receita nota dez! ${base} Saúde em primeiro lugar!`;
      default: return base;
    }
  };

  const handleGeneratePDF = async () => {
    if (!optimalSolution) return;
    const doc = new jsPDF();
    doc.setFontSize(22); doc.setTextColor(0, 102, 51);
    doc.text("Relatório NutriAmazônia: Otimização", 105, 20, { align: "center" });
    
    doc.setFontSize(14); doc.setTextColor(0, 0, 0);
    doc.text("Resultados do Método Simplex", 20, 35);
    doc.setFontSize(11);
    doc.text(`Objetivo: Maximizar Proteína | Orçamento: ${formatCurrency(budget)} | Limite: ${caloricLimit} kcal`, 20, 42);
    
    doc.setFontSize(12); doc.setFont("helvetica", "bold");
    doc.text(`Proteína Total: ${optimalSolution.protein.toFixed(1)}g`, 20, 55);
    doc.text(`${foods[0].name}: ${(optimalSolution.x1 * 100).toFixed(0)}g`, 20, 62);
    doc.text(`${foods[1].name}: ${(optimalSolution.x2 * 100).toFixed(0)}g`, 20, 69);
    
    const blobUrl = doc.output('bloburl');
    window.open(blobUrl, '_blank');
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-xl lg:max-w-4xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="font-headline text-2xl flex items-center gap-2">
            <Target className="text-primary" /> Missão Simplex: {avatar}
          </SheetTitle>
          <SheetDescription>Encontre o ponto ótimo na Região Viável (x1, x2 ≥ 0).</SheetDescription>
        </SheetHeader>

        <div className="py-6 space-y-6">
          <Card className="bg-accent/10 border-accent/30 border-dashed">
            <CardContent className="p-4 flex gap-3 items-start italic text-accent-foreground font-medium">
              <Sparkles className="text-accent h-6 w-6 shrink-0 mt-1" />
              <p className="leading-relaxed">"{getEngagingText()}"</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-base font-headline flex items-center gap-2">
                <Info className="h-4 w-4 text-primary" /> Ficha Técnica dos Ingredientes (por 100g)
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader><TableRow><TableHead>Variável</TableHead><TableHead>Proteína (g)</TableHead><TableHead>Kcal</TableHead><TableHead>Custo</TableHead></TableRow></TableHeader>
                <TableBody>
                  {foods.map((f, i) => (
                    <TableRow key={f.id}>
                      <TableCell className="font-bold">x{i+1}: {f.name}</TableCell>
                      <TableCell className="text-primary font-bold">{f.nutrients.protein}</TableCell>
                      <TableCell>{f.nutrients.calories}</TableCell>
                      <TableCell>{formatCurrency(f.pricePerKg/10)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <CardTitle className="font-headline text-lg">Modelagem Matemática</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-primary flex items-center gap-2"><Zap className="h-4 w-4" /> Função Objetivo (Z)</label>
                <div className="flex items-center gap-2 p-2 bg-muted rounded-md flex-wrap">
                  <span>Z = </span>
                  <Input value={userModel.objFunc[0]} onChange={e => handleModelChange('objFunc', 0, e.target.value)} className="w-20 h-8" disabled={modelVerified} placeholder="p1" />
                  <span>· x1 +</span>
                  <Input value={userModel.objFunc[1]} onChange={e => handleModelChange('objFunc', 1, e.target.value)} className="w-20 h-8" disabled={modelVerified} placeholder="p2" />
                  <span>· x2</span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold flex items-center gap-2"><DollarSign className="h-4 w-4" /> Orçamento (≤ {formatCurrency(budget)})</label>
                 <div className="flex items-center gap-2 p-2 bg-muted rounded-md flex-wrap">
                  <Input value={userModel.budgetConstraint[0]} onChange={e => handleModelChange('budgetConstraint', 0, e.target.value)} className="w-20 h-8" disabled={modelVerified} />
                  <span>· x1 +</span>
                  <Input value={userModel.budgetConstraint[1]} onChange={e => handleModelChange('budgetConstraint', 1, e.target.value)} className="w-20 h-8" disabled={modelVerified} />
                  <span>· x2 ≤</span>
                  <Input value={userModel.budgetConstraint[2]} onChange={e => handleModelChange('budgetConstraint', 2, e.target.value)} className="w-20 h-8" disabled={modelVerified} />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold flex items-center gap-2"><Target className="h-4 w-4" /> Calorias (≤ {caloricLimit} kcal)</label>
                 <div className="flex items-center gap-2 p-2 bg-muted rounded-md flex-wrap">
                  <Input value={userModel.calConstraint[0]} onChange={e => handleModelChange('calConstraint', 0, e.target.value)} className="w-20 h-8" disabled={modelVerified} />
                  <span>· x1 +</span>
                  <Input value={userModel.calConstraint[1]} onChange={e => handleModelChange('calConstraint', 1, e.target.value)} className="w-20 h-8" disabled={modelVerified} />
                  <span>· x2 ≤</span>
                  <Input value={userModel.calConstraint[2]} onChange={e => handleModelChange('calConstraint', 2, e.target.value)} className="w-20 h-8" disabled={modelVerified} />
                </div>
              </div>
              {!modelVerified && <Button onClick={checkModel} className="w-full">Validar Modelo</Button>}
            </CardContent>
          </Card>

          {modelVerified && caloricLimit && (
             <Card className="border-2 border-primary/20 overflow-hidden">
              <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
                <div>
                  <CardTitle className="text-lg font-headline flex items-center gap-2">
                    <BarChart3 className="text-primary" /> Região Viável e Ponto Ótimo
                  </CardTitle>
                </div>
                <Button variant="outline" size="sm" onClick={() => window.open('https://www.geogebra.org/classic', '_blank')} className="gap-2">
                  <ExternalLink className="h-4 w-4" /> Praticar no GeoGebra
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-4 px-2 py-1 bg-muted/50 rounded-lg text-xs font-semibold">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded bg-green-500/30 border border-green-600"></div>
                    <span>Área Factível</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-0.5 bg-red-500"></div>
                    <span>Preço</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-0.5 bg-blue-500"></div>
                    <span>Energia</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-primary ring-4 ring-primary/20"></div>
                    <span>Ponto Ótimo (Z max)</span>
                  </div>
                </div>
                <OptimizationGraph foods={foods} budget={budget} caloricLimit={caloricLimit} />
              </CardContent>
            </Card>
          )}

          {modelVerified && optimalSolution && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <Card className="bg-primary/5 border-primary shadow-lg border-2">
                <CardHeader>
                  <CardTitle className="text-xl font-headline flex items-center gap-2 text-primary">
                    <TrendingUp className="text-primary" /> Vértice da Solução Máxima
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-lg font-medium italic text-foreground">"{getSolutionText()}"</p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-primary/20 text-center">
                    <div className="p-3 bg-white rounded-lg border shadow-sm">
                      <p className="text-[10px] text-muted-foreground uppercase font-bold">Proteína Total</p>
                      <p className="text-2xl font-bold text-primary">{optimalSolution.protein.toFixed(1)}g</p>
                    </div>
                    <div className="p-3 bg-white rounded-lg border shadow-sm">
                      <p className="text-[10px] text-muted-foreground uppercase font-bold">Investimento</p>
                      <p className="text-2xl font-bold text-primary">{formatCurrency(optimalSolution.cost)}</p>
                    </div>
                    <div className="p-3 bg-white rounded-lg border shadow-sm">
                      <p className="text-[10px] text-muted-foreground uppercase font-bold">Energia</p>
                      <p className="text-2xl font-bold text-primary">{optimalSolution.calories.toFixed(0)} kcal</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Button onClick={handleGeneratePDF} size="lg" className="w-full gap-2 bg-accent hover:bg-accent/90 text-accent-foreground font-bold shadow-xl">
                <FileText className="h-5 w-5" /> Baixar Relatório Técnico
              </Button>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
