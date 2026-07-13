import { PlaceHolderImages } from './placeholder-images';

export type NutrientInfo = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  vitaminC?: number; // in mg
  calcium?: number; // in mg
};

export type AmazonFood = {
  id: string;
  name: string;
  description: string;
  benefits: string;
  cultivation: string;
  nutrients: NutrientInfo;
  imageId: string;
  pricePerKg: number; // Preço em BRL por Kg
  originRegions: string; // Municípios do Amazonas onde é mais encontrado
};

// Todos os valores nutricionais são aproximados por porção de 100g para facilitar a modelagem
export const foods: AmazonFood[] = [
  {
    id: 'tapioca',
    name: 'Tapioca (Goma)',
    description: 'A base do café regional, feita a partir da fécula da mandioca.',
    benefits: 'Fonte rápida de energia, livre de glúten e de fácil digestão.',
    cultivation: 'Processada a partir da mandioca cultivada em roçados tradicionais.',
    nutrients: { calories: 240, protein: 0.5, carbs: 60.0, fat: 0.0, fiber: 0.5 },
    imageId: 'tapioca-regional',
    pricePerKg: 12.00,
    originRegions: 'Destaque em Manacapuru, Iranduba e Parintins.',
  },
  {
    id: 'tucuma-polpa',
    name: 'Tucumã (Lascado)',
    description: 'Fruto icônico de palmeira, com sabor amanteigado e cor alaranjada vibrante.',
    benefits: 'Extremamente rico em Vitamina A (betacaroteno) e gorduras boas.',
    cultivation: 'Extraído de palmeiras nativas que crescem em áreas de terra firme.',
    nutrients: { calories: 250, protein: 3.0, carbs: 10.0, fat: 22.0, fiber: 8.0 },
    imageId: 'tucuma-fruit',
    pricePerKg: 40.00,
    originRegions: 'Rio Preto da Eva, Presidente Figueiredo e Manaus.',
  },
  {
    id: 'queijo-coalho',
    name: 'Queijo Coalho',
    description: 'Queijo firme e saboroso, tradicionalmente assado na chapa.',
    benefits: 'Excelente fonte de proteínas e cálcio para o fortalecimento ósseo.',
    cultivation: 'Produção leiteira regional, muito presente no interior do estado.',
    nutrients: { calories: 320, protein: 24.0, carbs: 1.5, fat: 25.0, fiber: 0.0 },
    imageId: 'queijo-coalho-assado',
    pricePerKg: 55.00,
    originRegions: 'Autazes (Terra do Leite), Careiro Castanho e Parintins.',
  },
  {
    id: 'castanha-do-para',
    name: 'Castanha-do-Pará',
    description: 'A semente rainha da floresta, indispensável na mesa regional.',
    benefits: 'Riquíssima em selênio e gorduras saudáveis para o coração.',
    cultivation: 'Coletada de castanheiras gigantescas em áreas preservadas.',
    nutrients: { calories: 660, protein: 14.0, carbs: 12.0, fat: 66.0, fiber: 8.0 },
    imageId: 'brazil-nuts',
    pricePerKg: 65.00,
    originRegions: 'Maués, Humaitá, Lábrea e Parintins.',
  },
  {
    id: 'cuscuz-milho',
    name: 'Cuscuz de Milho',
    description: 'Flocos de milho cozidos no vapor, servidos quentes com manteiga.',
    benefits: 'Fonte de carboidratos complexos e fibras, garantindo saciedade.',
    cultivation: 'O milho é uma cultura de ciclo curto muito comum na várzea.',
    nutrients: { calories: 110, protein: 2.3, carbs: 23.0, fat: 0.5, fiber: 2.0 },
    imageId: 'cuscuz-tradicional',
    pricePerKg: 8.00,
    originRegions: 'Manaus (consumo); milho de Iranduba e Careiro.',
  },
  {
    id: 'banana-pacova',
    name: 'Banana Pacovã Cozida',
    description: 'A maior das bananas, consumida frita ou cozida no café da manhã.',
    benefits: 'Rica em potássio, ajuda a prevenir cãibras e controla a pressão.',
    cultivation: 'Cultivada em vasta escala por pequenos produtores ribeirinhos.',
    nutrients: { calories: 120, protein: 1.3, carbs: 31.0, fat: 0.4, fiber: 2.3 },
    imageId: 'banana-pacova-cozida',
    pricePerKg: 6.00,
    originRegions: 'Careiro da Várzea, Iranduba e Manacapuru.',
  },
  {
    id: 'pupunha-cozida',
    name: 'Pupunha Cozida',
    description: 'Fruto de palmeira consumido quente, geralmente com café preto.',
    benefits: 'Rica em energia e carboidratos, com boa presença de minerais.',
    cultivation: 'Colhida de palmeiras em sistemas agroflorestais sustentáveis.',
    nutrients: { calories: 160, protein: 2.5, carbs: 30.0, fat: 4.0, fiber: 4.5 },
    imageId: 'pupunha-cooked',
    pricePerKg: 15.00,
    originRegions: 'Rio Preto da Eva, Coari e Presidente Figueiredo.',
  },
  {
    id: 'acai-puro',
    name: 'Açaí (Vinho Médio)',
    description: 'O açaí puro, consumido por muitos amazonenses logo cedo.',
    benefits: 'Poderoso antioxidante e energético natural.',
    cultivation: 'Extrativismo sustentável em áreas de várzea e igapó.',
    nutrients: { calories: 60, protein: 1.0, carbs: 4.0, fat: 5.0, fiber: 2.0 },
    imageId: 'acai-bowl',
    pricePerKg: 20.00,
    originRegions: 'Codajás (Capital do Açaí), Coari e Anori.',
  },
];
