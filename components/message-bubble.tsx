"use client";

import { UIMessage } from '@ai-sdk/react';
import { ShoppingCard } from '@/lib/types';
import { ProductGrid } from './product-grid';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Star, ShoppingCart, TrendingUp, Loader2, User } from 'lucide-react';

interface MessageBubbleProps {
  message: UIMessage;
  onProductSelect: (product: ShoppingCard) => void;
  userQuery?: string; // The user's original query for context
}

export function MessageBubble({ message, onProductSelect, userQuery }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  // Extract text content from message parts
  const getMessageContent = (): string => {
    if (!message.parts) return message.content || '';
    
    return message.parts
      .filter(part => part.type === 'text')
      .map(part => (part as any).text)
      .join('');
  };

  // Extract products from tool results
  const extractProductsFromTools = (): ShoppingCard[] => {
    if (!message.parts) return [];
    
    const products: ShoppingCard[] = [];
    
    message.parts.forEach(part => {
      if (part.type === 'tool-searchProducts' || 
          part.type === 'tool-getProductDetails' || 
          part.type === 'tool-getSimilarProducts' || 
          part.type === 'tool-getTopRatedProducts') {
        
        if (part.state === 'output-available' && part.output) {
          const output = part.output as any;
          
          // Handle different tool outputs
          if (output.products && Array.isArray(output.products)) {
            products.push(...output.products);
          } else if (output.product) {
            products.push(output.product);
          } else if (output.similarProducts && Array.isArray(output.similarProducts)) {
            products.push(...output.similarProducts);
          }
        }
      }
    });
    
    return products;
  };

  const messageContent = getMessageContent();
  const products = extractProductsFromTools();

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[80%] ${isUser ? 'order-2' : 'order-1'}`}>
        <Card className={`glass-card p-4 ${isUser ? 'user-bubble' : 'assistant-bubble'}`}>
          <div className="flex items-start gap-3">
            {!isUser && (
              <div className="p-2 bg-brand-500/20 rounded-full flex-shrink-0">
                <TrendingUp className="w-4 h-4 text-brand-600" />
              </div>
            )}
            
            <div className="flex-1">
              {/* Display text content */}
              {messageContent && (
                <div className="prose prose-sm max-w-none">
                  <div className="whitespace-pre-wrap text-sm leading-relaxed">
                    {messageContent}
                  </div>
                </div>
              )}

              {/* Render message parts for tool calls and data */}
              {message.parts && message.parts.length > 0 && (
                <div className="mt-4 space-y-2">
                  {message.parts.map((part, index) => {
                    switch (part.type) {
                      case 'tool-searchProducts':
                      case 'tool-getProductDetails':
                      case 'tool-getSimilarProducts':
                      case 'tool-getTopRatedProducts':
                        switch (part.state) {
                          case 'input-streaming':
                            return (
                              <div key={index} className="flex items-center gap-2 text-muted-foreground">
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span className="text-sm">Searching products...</span>
                              </div>
                            );
                          case 'input-available':
                            return (
                              <div key={index} className="flex items-center gap-2 text-muted-foreground">
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span className="text-sm">Processing results...</span>
                              </div>
                            );
                          case 'output-available':
                            // Products are now handled by extractProductsFromTools()
                            return null;
                          case 'output-error':
                            return (
                              <div key={index} className="text-red-500 text-sm">
                                Error: {part.errorText}
                              </div>
                            );
                          default:
                            return null;
                        }
                      case 'dynamic-tool':
                        return (
                          <div key={index} className="text-sm text-muted-foreground">
                            <div>Tool: {part.toolName}</div>
                            {part.state === 'input-streaming' && (
                              <pre className="text-xs mt-1">{JSON.stringify(part.input, null, 2)}</pre>
                            )}
                            {part.state === 'output-available' && (
                              <pre className="text-xs mt-1">{JSON.stringify(part.output, null, 2)}</pre>
                            )}
                            {part.state === 'output-error' && (
                              <div className="text-red-500">Error: {part.errorText}</div>
                            )}
                          </div>
                        );
                      default:
                        return null;
                    }
                  })}
                </div>
              )}

              {/* Product Grid if products are found */}
              {products.length > 0 && (
                <div className="mt-4">
                  <ProductGrid 
                    products={products} 
                    onProductSelect={onProductSelect}
                    compact={true}
                    userQuery={userQuery}
                  />
                </div>
              )}

              {/* Action buttons for assistant messages */}
              {!isUser && products.length > 0 && (
                <div className="flex gap-2 mt-4">
                  <Button size="sm" variant="glass" className="text-xs">
                    <ShoppingCart className="w-3 h-3 mr-1" />
                    Add All
                  </Button>
                  <Button size="sm" variant="outline" className="text-xs">
                    Compare
                  </Button>
                </div>
              )}
            </div>

            {isUser && (
              <div className="p-2 bg-brand-500/20 rounded-full flex-shrink-0">
                <User className="w-4 h-4 text-brand-600" />
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
} 