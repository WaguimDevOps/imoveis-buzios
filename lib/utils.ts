import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number, pretensao: string): string {
  const formattedPrice = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(price);

  switch (pretensao) {
    case 'Comprar':
      return formattedPrice;
    case 'Alugar':
      return `${formattedPrice}/mês`;
    case 'Temporada':
      return `${formattedPrice}/diária`;
    default:
      return formattedPrice;
  }
}