"use client";

import { useState } from 'react';
import { ShoppingCard } from '@/lib/types';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Star, ShoppingCart, Eye, Heart, Sparkles } from 'lucide-react';

interface ProductCardProps {
  product: ShoppingCard;
  onSelect: (product: ShoppingCard) => void;
  compact?: boolean;
  userQuery?: string; // The user's original query for context
}

export function ProductCard({ product, onSelect, compact = false, userQuery }: ProductCardProps) {
  const [showRecommendation, setShowRecommendation] = useState(false);
  const {
    title,
    description,
    price,
    images,
    rating,
    availability,
    specifications
  } = product;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect(product);
  };

  // Generate cute recommendation based on user query and product
  const generateRecommendation = () => {
    if (!userQuery) return null;
    
    const query = userQuery.toLowerCase();
    const productTitle = title.toLowerCase();
    const priceValue = price.current;
    
    // Cute recommendations based on different scenarios
    if (query.includes('wireless') && query.includes('headphone')) {
      if (priceValue < 100) {
        return "🎧 Perfect budget pick! Great sound without breaking the bank!";
      } else if (priceValue < 200) {
        return "🎵 Sweet spot! Premium features at a reasonable price!";
      } else {
        return "🌟 Top-tier choice! You'll love the premium audio experience!";
      }
    }
    
    if (query.includes('under') && query.includes('$200')) {
      return "💰 Great value! Fits your budget perfectly!";
    }
    
    if (query.includes('noise') || query.includes('canceling')) {
      return "🔇 Peace and quiet! Perfect for your busy lifestyle!";
    }
    
    if (query.includes('battery') || query.includes('life')) {
      return "🔋 Long-lasting! Never worry about charging again!";
    }
    
    if (rating.average >= 4.5) {
      return "⭐ Highly rated! Everyone loves this one!";
    }
    
    if (price.original && price.original > price.current) {
      return "🎉 On sale! You're getting a great deal!";
    }
    
    // Default cute recommendation
    return "✨ Perfect match! This is exactly what you're looking for!";
  };

  const recommendation = generateRecommendation();

  if (compact) {
    return (
      <Card 
        className="glass-card hover:shadow-lg transition-all duration-300 cursor-pointer group relative"
        onMouseEnter={() => setShowRecommendation(true)}
        onMouseLeave={() => setShowRecommendation(false)}
      >
        <CardContent className="p-4">
          <div className="flex gap-3">
            <img
              src={images[0]}
              alt={title}
              className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
            />
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-sm line-clamp-2 mb-1">{title}</h3>
              <div className="flex items-center justify-between">
                <p className="text-lg font-bold text-brand-600">
                  ${price.current}
                </p>
                <div className="flex items-center gap-1">
                  <Star className="w-3 h-3 text-yellow-400 fill-current" />
                  <span className="text-xs">{rating.average}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <Button
                  size="sm"
                  variant="glass"
                  onClick={handleAddToCart}
                  className="text-xs"
                >
                  <ShoppingCart className="w-3 h-3 mr-1" />
                  Add
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Eye className="w-3 h-3" />
                </Button>
              </div>
            </div>
          </div>
          
          {/* Hover Recommendation */}
          {showRecommendation && recommendation && (
            <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 -translate-y-full z-10">
              <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs px-3 py-2 rounded-lg shadow-lg whitespace-nowrap">
                <div className="flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  {recommendation}
                </div>
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-purple-500"></div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card 
      className="glass-card hover:shadow-xl transition-all duration-300 cursor-pointer group relative"
      onMouseEnter={() => setShowRecommendation(true)}
      onMouseLeave={() => setShowRecommendation(false)}
    >
      <CardHeader className="p-0">
        <div className="relative">
          <img
            src={images[0]}
            alt={title}
            className="w-full h-48 object-cover rounded-t-xl"
          />
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button size="sm" variant="ghost" className="bg-white/80 hover:bg-white">
              <Heart className="w-4 h-4" />
            </Button>
          </div>
          {price.original && price.original > price.current && (
            <div className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded">
              {Math.round(((price.original - price.current) / price.original) * 100)}% OFF
            </div>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="p-4">
        <div className="space-y-3">
          <div>
            <h3 className="font-semibold text-lg line-clamp-2 mb-1">{title}</h3>
            <p className="text-sm text-muted-foreground line-clamp-2">{description}</p>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-2xl font-bold text-brand-600">
                ${price.current}
              </p>
              {price.original && price.original > price.current && (
                <p className="text-sm text-muted-foreground line-through">
                  ${price.original}
                </p>
              )}
            </div>
            
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-yellow-400 fill-current" />
              <span className="text-sm font-medium">{rating.average}</span>
              <span className="text-xs text-muted-foreground">
                ({rating.count})
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className={`text-xs px-2 py-1 rounded ${
              availability.inStock 
                ? 'bg-green-100 text-green-800' 
                : 'bg-red-100 text-red-800'
            }`}>
              {availability.inStock ? 'In Stock' : 'Out of Stock'}
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="glass"
                onClick={handleAddToCart}
                disabled={!availability.inStock}
              >
                <ShoppingCart className="w-4 h-4 mr-1" />
                Add
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Eye className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Key specifications */}
          {specifications && Object.keys(specifications).length > 0 && (
            <div className="pt-3 border-t border-gray-200/50">
              <div className="grid grid-cols-2 gap-2 text-xs">
                {Object.entries(specifications).slice(0, 4).map(([key, value]) => (
                  <div key={key} className="flex justify-between">
                    <span className="text-muted-foreground capitalize">
                      {key.replace(/([A-Z])/g, ' $1').trim()}:
                    </span>
                    <span className="font-medium">{String(value)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        
        {/* Hover Recommendation */}
        {showRecommendation && recommendation && (
          <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 -translate-y-full z-10">
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm px-4 py-3 rounded-lg shadow-lg max-w-xs">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                <span>{recommendation}</span>
              </div>
              <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-6 border-r-6 border-t-6 border-transparent border-t-purple-500"></div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
} 