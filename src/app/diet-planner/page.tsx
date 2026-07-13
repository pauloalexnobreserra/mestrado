'use client'

import { useState } from 'react';
import { AppHeader } from "@/components/app-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { foods, AmazonFood, NutrientInfo } from "@/lib/data";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';

type MealType = 'breakfast' | 'lunch' | 'dinner';
type MealPlan = {
  breakfast: AmazonFood[];
  lunch: AmazonFood[];
  dinner: AmazonFood[];
};

const mealTitles: Record<MealType, string> = {
  breakfast: 'Café da Manhã',
  lunch: 'Almoço',
  dinner: 'Jantar',
};

export default function DietPlannerPage() {
  const [mealPlan, setMealPlan] = useState<MealPlan>({
    breakfast: [],
    lunch: [],
    dinner: [],
  });

  const addFoodToMeal = (meal: MealType, foodId: string) => {
    if (!foodId) return;
    const foodToAdd = foods.find(f => f.id === foodId);
    if (foodToAdd) {
      setMealPlan(prev => ({
        ...prev,
        [meal]: [...prev[meal], foodToAdd],
      }));
    }
  };
  
  const removeFoodFromMeal = (meal: MealType, index: number) => {
    setMealPlan(prev => ({
      ...prev,
      [meal]: prev[meal].filter((_, i) => i !== index),
    }));
  };

  const calculateTotalNutrients = (): NutrientInfo => {
    const allFoods = [...mealPlan.breakfast, ...mealPlan.lunch, ...mealPlan.dinner];
    return allFoods.reduce((totals, food) => {
      return {
        calories: totals.calories + food.nutrients.calories,
        protein: totals.protein + food.nutrients.protein,
        carbs: totals.carbs + food.nutrients.carbs,
        fat: totals.fat + food.nutrients.fat,
        fiber: totals.fiber + food.nutrients.fiber,
      }
    }, { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 });
  };

  const totals = calculateTotalNutrients();

  const renderMealSection = (mealType: MealType) => (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">{mealTitles[mealType]}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2 min-h-16">
          {mealPlan[mealType].map((food, index) => (
            <div key={`${food.id}-${index}`} className="flex items-center justify-between p-2 rounded-md bg-muted/50">
              <span>{food.name}</span>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => removeFoodFromMeal(mealType, index)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
        <Select onValueChange={(foodId) => addFoodToMeal(mealType, foodId)} value="">
          <SelectTrigger>
            <SelectValue placeholder="Adicionar alimento..." />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {foods.map(food => (
                <SelectItem key={food.id} value={food.id}>
                  {food.name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </CardContent>
    </Card>
  );

  return (
    <div className="flex flex-col h-full">
      <AppHeader title="Criador de Dietas" />
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        <p className="text-muted-foreground">
          Monte seu plano alimentar diário com alimentos da Amazônia e acompanhe os totais de nutrientes.
        </p>
        <div className="grid lg:grid-cols-3 gap-6">
          {renderMealSection('breakfast')}
          {renderMealSection('lunch')}
          {renderMealSection('dinner')}
        </div>
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="font-headline">Totais Nutricionais do Dia</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
              <div>
                <p className="text-sm text-muted-foreground">Calorias</p>
                <p className="text-2xl font-bold">{totals.calories.toFixed(0)}</p>
                <p className="text-xs">Kcal</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Proteínas</p>
                <p className="text-2xl font-bold">{totals.protein.toFixed(1)}</p>
                <p className="text-xs">g</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Carboidratos</p>
                <p className="text-2xl font-bold">{totals.carbs.toFixed(1)}</p>
                <p className="text-xs">g</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Gorduras</p>
                <p className="text-2xl font-bold">{totals.fat.toFixed(1)}</p>
                <p className="text-xs">g</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Fibras</p>
                <p className="text-2xl font-bold">{totals.fiber.toFixed(1)}</p>
                <p className="text-xs">g</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
