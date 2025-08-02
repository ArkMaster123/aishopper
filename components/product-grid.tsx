"use client";

import { ShoppingCard } from '@/lib/types';
import { ProductCard } from './product-card';
import { Card, CardContent } from '@/components/ui/card';

interface ProductGridProps {
  products: ShoppingCard[];
  onProductSelect: (product: ShoppingCard) => void;
  compact?: boolean;
  userQuery?: string; // The user's original query for context
}

export function ProductGrid({ products, onProductSelect, compact = false, userQuery }: ProductGridProps) {
  if (products.length === 0) {
    return null;
  }

  return (
    <div className={`grid gap-4 ${
      compact 
        ? 'grid-cols-1 sm:grid-cols-2' 
        : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
    }`}>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onSelect={onProductSelect}
          compact={compact}
          userQuery={userQuery}
        />
      ))}
    </div>
  );
} 