'use client';

import { AmazonFood } from '@/lib/data';
import React, { useEffect, useRef, useState } from 'react';
import { Card, CardContent } from './ui/card';
import { Loader2, AlertCircle } from 'lucide-react';

interface OptimizationGraphProps {
  foods: AmazonFood[];
  budget: number;
  caloricLimit: number;
  onApiReady?: (api: any) => void;
}

declare global {
  interface Window {
    GGBApplet: any;
  }
}

export function OptimizationGraph({ foods, budget, caloricLimit, onApiReady }: OptimizationGraphProps) {
  const appletContainer = useRef<HTMLDivElement>(null);
  const [isGgbLoading, setIsGgbLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (foods.length !== 2 || caloricLimit <= 0 || typeof window === 'undefined') {
      return;
    }

    let intervalId: NodeJS.Timeout;

    const initializeGeoGebra = () => {
      if (!window.GGBApplet || !appletContainer.current) {
        return;
      }

      appletContainer.current.innerHTML = '';
      setIsGgbLoading(true);
      setError(null);

      const food1 = foods[0];
      const food2 = foods[1];
      
      const price1 = food1.pricePerKg / 10;
      const price2 = food2.pricePerKg / 10;
      const cal1 = food1.nutrients.calories;
      const cal2 = food2.nutrients.calories;
      const p1 = food1.nutrients.protein;
      const p2 = food2.nutrients.protein;
      
      // Restrições Matemáticas
      const budgetConstraint = `${price1}*x + ${price2}*y <= ${budget}`;
      const calConstraint = `${cal1}*x + ${cal2}*y <= ${caloricLimit}`;
      
      // Cálculo de Interceptos para Zoom Inteligente
      const bX = budget / price1;
      const bY = budget / price2;
      const cX = caloricLimit / cal1;
      const cY = caloricLimit / cal2;

      // Define escala focando no 1º Quadrante (Não-Negatividade)
      const xMax = Math.max(bX, cX) * 1.2;
      const yMax = Math.max(bY, cY) * 1.2;
      const xMin = -xMax * 0.15;
      const yMin = -yMax * 0.15;

      const parameters = {
        "id": `ggbApplet_${Math.floor(Math.random() * 10000)}`,
        "width": 800,
        "height": 500,
        "showToolBar": false, 
        "showAlgebraInput": false, 
        "showMenuBar": false, 
        "enableLabelDrags": false,
        "useBrowserForJS": true,
        "language": "pt",
        "appName": "classic", 
        "appletOnLoad": (api: any) => {
          try {
            api.setAxesVisible(true, true);
            api.setGridVisible(true);
            
            // Foco no 1º Quadrante
            api.setCoordSystem(xMin, xMax, yMin, yMax);
            
            // Plotagem da Região Viável com Condição de Não-Negatividade
            api.evalCommand(`R1: ${budgetConstraint}`);
            api.evalCommand(`R2: ${calConstraint}`);
            api.evalCommand(`RegiaoViavel: (R1) && (R2) && x >= 0 && y >= 0`);
            
            // Estilização
            api.setColor('RegiaoViavel', 34, 197, 94); // Verde
            api.setFilling('RegiaoViavel', 0.3);
            api.setColor('R1', 239, 68, 68); // Vermelho (Orçamento)
            api.setLineThickness('R1', 3);
            api.setColor('R2', 59, 130, 246); // Azul (Calorias)
            api.setLineThickness('R2', 3);

            // Algoritmo Simplex: Encontrar a Solução Ótima real
            const candidates = [
              { x: 0, y: 0 },
              { x: bX, y: 0 },
              { x: cX, y: 0 },
              { x: 0, y: bY },
              { x: 0, y: cY },
            ];

            const det = price1 * cal2 - price2 * cal1;
            if (Math.abs(det) > 1e-9) {
              const ix = (budget * cal2 - caloricLimit * price2) / det;
              const iy = (caloricLimit * price1 - budget * cal1) / det;
              candidates.push({ x: ix, y: iy });
            }

            const EPS = 1e-7;
            let bestX = 0, bestY = 0, maxZ = -1;

            candidates.forEach(p => {
              if (p.x >= -EPS && p.y >= -EPS && 
                  (price1 * p.x + price2 * p.y) <= budget + EPS && 
                  (cal1 * p.x + cal2 * p.y) <= caloricLimit + EPS) {
                const z = p1 * p.x + p2 * p.y;
                if (z > maxZ) {
                  maxZ = z;
                  bestX = p.x;
                  bestY = p.y;
                }
              }
            });

            // Plota o Ponto Ótimo com destaque máximo
            if (maxZ >= 0) {
              api.evalCommand(`SolucaoOtima = (${bestX}, ${bestY})`);
              api.setPointStyle('SolucaoOtima', 0); // Estilo 0 é ponto circular preenchido
              api.setPointSize('SolucaoOtima', 10);
              api.setColor('SolucaoOtima', 180, 0, 0); // Vermelho Primário Forte
              api.setLabelVisible('SolucaoOtima', true);
              api.setLabelStyle('SolucaoOtima', 3); // Nome e Valor (X, Y)
              api.setCaption('SolucaoOtima', `Solução Ótima (Z = ${maxZ.toFixed(1)}g Prot)`);
            }
            
            // Rótulos de Eixos
            api.evalCommand(`Texto("${food1.name} (x1)", (${xMax * 0.75}, ${yMin * 0.5}))`);
            api.evalCommand(`Texto("${food2.name} (x2)", (${xMin * 0.9}, ${yMax * 0.9}))`);

            setIsGgbLoading(false);
            if (onApiReady) onApiReady(api);
          } catch (e) {
            console.error("GeoGebra Error:", e);
            setError("Erro na renderização do gráfico Simplex.");
            setIsGgbLoading(false);
          }
        },
      };

      try {
        const applet = new window.GGBApplet(parameters, '5.0');
        applet.inject(appletContainer.current);
      } catch (e) {
        setError("Falha ao carregar motor gráfico GeoGebra.");
        setIsGgbLoading(false);
      }
    };

    const checkAndInit = () => {
      if (window.GGBApplet) {
        initializeGeoGebra();
      } else {
        intervalId = setTimeout(checkAndInit, 1000);
      }
    };

    checkAndInit();

    return () => {
      if (intervalId) clearTimeout(intervalId);
    };
  }, [foods, budget, caloricLimit]);

  return (
    <Card className="w-full h-[550px] relative overflow-hidden bg-white shadow-inner border-2 border-primary/10">
      {isGgbLoading && !error && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/60 z-20 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-sm font-semibold text-primary">Localizando Solução Ótima...</p>
          </div>
        </div>
      )}
      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center gap-2">
          <AlertCircle className="h-10 w-10 text-destructive" />
          <p className="text-destructive font-bold">{error}</p>
        </div>
      )}
      <CardContent className="p-0 h-full flex items-center justify-center">
        <div 
          ref={appletContainer} 
          className="w-full h-full"
        />
      </CardContent>
    </Card>
  );
}
