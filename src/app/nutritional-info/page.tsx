'use client';

import { useState } from "react";
import { AppHeader } from "@/components/app-header";
import { Bar, BarChart, XAxis, YAxis, CartesianGrid } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartConfig } from "@/components/ui/chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { foods } from "@/lib/data";
import type { AmazonFood } from "@/lib/data";

const chartConfig = {
  value: {
    label: "Gramas",
  },
  protein: {
    label: "Proteína",
    color: "hsl(var(--chart-1))",
  },
  carbs: {
    label: "Carboidratos",
    color: "hsl(var(--chart-2))",
  },
  fat: {
    label: "Gordura",
    color: "hsl(var(--chart-3))",
  },
  fiber: {
    label: "Fibras",
    color: "hsl(var(--chart-4))",
  },
} satisfies ChartConfig;

export default function NutritionalInfoPage() {
  const [selectedFoodId, setSelectedFoodId] = useState<string>(foods[0].id);

  const selectedFood = foods.find(f => f.id === selectedFoodId);

  const chartData = selectedFood ? [
    { nutrient: 'Proteína', value: selectedFood.nutrients.protein, fill: 'var(--color-protein)' },
    { nutrient: 'Carbs', value: selectedFood.nutrients.carbs, fill: 'var(--color-carbs)' },
    { nutrient: 'Gordura', value: selectedFood.nutrients.fat, fill: 'var(--color-fat)' },
    { nutrient: 'Fibras', value: selectedFood.nutrients.fiber, fill: 'var(--color-fiber)' },
  ] : [];

  return (
    <div className="flex flex-col h-full">
      <AppHeader title="Informações Nutricionais" />
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Selecione um Alimento</CardTitle>
            <CardDescription>
              Escolha um alimento da lista para visualizar seus dados nutricionais por 100g.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Select value={selectedFoodId} onValueChange={setSelectedFoodId}>
              <SelectTrigger className="w-full md:w-[280px]">
                <SelectValue placeholder="Selecione um alimento" />
              </SelectTrigger>
              <SelectContent>
                {foods.map(food => (
                  <SelectItem key={food.id} value={food.id}>{food.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {selectedFood && (
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Informação Nutricional: {selectedFood.name}</CardTitle>
              <CardDescription>Valores aproximados por porção de 100g.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-3xl font-bold">{selectedFood.nutrients.calories} Kcal</div>
              <div className="h-[300px]">
                <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
                  <BarChart accessibilityLayer data={chartData} margin={{ left: -20, top: 10, right: 10 }}>
                    <CartesianGrid vertical={false} />
                    <YAxis
                      dataKey="value"
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                      tickFormatter={(value) => `${value}g`}
                    />
                    <XAxis
                      dataKey="nutrient"
                      tickLine={false}
                      tickMargin={10}
                      axisLine={false}
                    />
                     <ChartTooltip
                      cursor={false}
                      content={<ChartTooltipContent indicator="dot" />}
                    />
                    <Bar dataKey="value" radius={4} />
                  </BarChart>
                </ChartContainer>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
