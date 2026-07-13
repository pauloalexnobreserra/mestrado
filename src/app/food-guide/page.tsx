import { AppHeader } from "@/components/app-header";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { foods } from "@/lib/data";

export default function FoodGuidePage() {
  return (
    <div className="flex flex-col h-full">
      <AppHeader title="Guia de Alimentos" />
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        <p className="text-muted-foreground">
          Conheça os superalimentos da Amazônia. Clique em cada item para expandir e ver mais detalhes.
        </p>
        <div className="space-y-4">
          {foods.map((food) => {
            return (
              <Card key={food.id} className="overflow-hidden">
                <CardHeader>
                  <div>
                    <CardTitle className="font-headline">{food.name}</CardTitle>
                    <CardDescription>{food.description}</CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <Accordion type="single" collapsible className="w-full">
                    <AccordionItem value="benefits">
                      <AccordionTrigger>Benefícios</AccordionTrigger>
                      <AccordionContent>
                        {food.benefits}
                      </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="cultivation">
                      <AccordionTrigger>Cultivo e Origem</AccordionTrigger>
                      <AccordionContent>
                        {food.cultivation}
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  );
}
