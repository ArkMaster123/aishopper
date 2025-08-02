"use client";

import { useState } from 'react';
import { useChat, UIMessage } from '@ai-sdk/react';
import { ShoppingCard } from '@/lib/types';
import { ProductGrid } from './product-grid';
import { ChatInput } from './chat-input';
import { MessageBubble } from './message-bubble';
import { LanguageSelector } from './language-selector';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageCircle, ShoppingBag, Sparkles, Globe } from 'lucide-react';

export function ShoppingAssistant() {
  const [selectedProducts, setSelectedProducts] = useState<ShoppingCard[]>([]);
  const [input, setInput] = useState(""); // Local input state
  const [currentQuery, setCurrentQuery] = useState(""); // Track current user query
  const [currentLanguage, setCurrentLanguage] = useState("en"); // Track current language

  // Supported languages
  const supportedLanguages = ['en', 'es', 'fr', 'de', 'it', 'pt', 'ja', 'ko', 'zh', 'ar', 'et'];

  const { messages, sendMessage, isLoading } = useChat<UIMessage>({
    api: '/api/chat',
    body: {
      language: currentLanguage, // Pass language to API
    },
    onFinish: (message) => {
      // Handle any post-processing after chat completion
      console.log('Chat completed:', message);
    },
  });

  const handleProductSelect = (product: ShoppingCard) => {
    setSelectedProducts(prev => {
      const exists = prev.find(p => p.id === product.id);
      if (exists) {
        return prev.filter(p => p.id !== product.id);
      } else {
        return [...prev, product];
      }
    });
  };

  // Handle language change
  const handleLanguageChange = (language: string) => {
    setCurrentLanguage(language);
    // Clear current query when language changes
    setCurrentQuery("");
  };

  // Custom submit handler for chat input
  const onChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    // Store the current query for context
    setCurrentQuery(input);
    
    // Send message with proper format for AI SDK v5
    sendMessage({ content: input });
    setInput("");
  };

  // Get language-specific placeholders and text
  const getLanguageText = () => {
    const texts: Record<string, Record<string, string>> = {
      'en': {
        title: 'Shopping Assistant',
        subtitle: 'Ask me anything about products!',
        placeholder: 'Ask me about products, compare options, or get recommendations...',
        welcome: 'Welcome to your Shopping Assistant!',
        welcomeSubtitle: 'Try asking me about products, comparing options, or getting recommendations.',
        example1: '💡 "Show me wireless headphones under $200"',
        example2: '💡 "Compare the Sony and Bose headphones"',
        example3: '💡 "What are the best laptops for students?"',
        selectedProducts: 'Selected Products',
        noProducts: 'No products selected yet',
        noProductsSubtitle: 'Products you select will appear here',
        thinking: 'Thinking...',
        items: 'item',
        itemsPlural: 'items'
      },
      'es': {
        title: 'Asistente de Compras',
        subtitle: '¡Pregúntame cualquier cosa sobre productos!',
        placeholder: 'Pregúntame sobre productos, compara opciones o obtén recomendaciones...',
        welcome: '¡Bienvenido a tu Asistente de Compras!',
        welcomeSubtitle: 'Intenta preguntarme sobre productos, comparar opciones o obtener recomendaciones.',
        example1: '💡 "Muéstrame auriculares inalámbricos bajo $200"',
        example2: '💡 "Compara los auriculares Sony y Bose"',
        example3: '💡 "¿Cuáles son las mejores laptops para estudiantes?"',
        selectedProducts: 'Productos Seleccionados',
        noProducts: 'Aún no hay productos seleccionados',
        noProductsSubtitle: 'Los productos que selecciones aparecerán aquí',
        thinking: 'Pensando...',
        items: 'artículo',
        itemsPlural: 'artículos'
      },
      'fr': {
        title: 'Assistant de Shopping',
        subtitle: 'Demandez-moi n\'importe quoi sur les produits !',
        placeholder: 'Demandez-moi des produits, comparez des options ou obtenez des recommandations...',
        welcome: 'Bienvenue dans votre Assistant de Shopping !',
        welcomeSubtitle: 'Essayez de me demander des produits, de comparer des options ou d\'obtenir des recommandations.',
        example1: '💡 "Montrez-moi des écouteurs sans fil sous 200$"',
        example2: '💡 "Comparez les écouteurs Sony et Bose"',
        example3: '💡 "Quels sont les meilleurs ordinateurs portables pour les étudiants?"',
        selectedProducts: 'Produits Sélectionnés',
        noProducts: 'Aucun produit sélectionné pour le moment',
        noProductsSubtitle: 'Les produits que vous sélectionnez apparaîtront ici',
        thinking: 'Réflexion...',
        items: 'article',
        itemsPlural: 'articles'
      },
      'de': {
        title: 'Shopping-Assistent',
        subtitle: 'Fragen Sie mich alles über Produkte!',
        placeholder: 'Fragen Sie mich nach Produkten, vergleichen Sie Optionen oder erhalten Sie Empfehlungen...',
        welcome: 'Willkommen bei Ihrem Shopping-Assistenten!',
        welcomeSubtitle: 'Versuchen Sie, mich nach Produkten zu fragen, Optionen zu vergleichen oder Empfehlungen zu erhalten.',
        example1: '💡 "Zeigen Sie mir kabellose Kopfhörer unter 200$"',
        example2: '💡 "Vergleichen Sie die Sony und Bose Kopfhörer"',
        example3: '💡 "Was sind die besten Laptops für Studenten?"',
        selectedProducts: 'Ausgewählte Produkte',
        noProducts: 'Noch keine Produkte ausgewählt',
        noProductsSubtitle: 'Produkte, die Sie auswählen, erscheinen hier',
        thinking: 'Denke...',
        items: 'Artikel',
        itemsPlural: 'Artikel'
      },
      'et': {
        title: 'Ostude Assistent',
        subtitle: 'Küsi mulle midagi toodete kohta!',
        placeholder: 'Küsi mulle toodete kohta, võrdle valikuid või saa soovitusi...',
        welcome: 'Tere tulemast oma Ostude Assistenti!',
        welcomeSubtitle: 'Proovi küsida mulle toodete kohta, võrrelda valikuid või saada soovitusi.',
        example1: '💡 "Näita mulle juhtmevabaid kõrvaklappe alla $200"',
        example2: '💡 "Võrdle Sony ja Bose kõrvaklappe"',
        example3: '💡 "Millised on parimad sülearvutid õpilastele?"',
        selectedProducts: 'Valitud Tooted',
        noProducts: 'Tooteid pole veel valitud',
        noProductsSubtitle: 'Valitud tooted ilmuvad siia',
        thinking: 'Mõtlen...',
        items: 'toode',
        itemsPlural: 'toodet'
      }
    };

    return texts[currentLanguage] || texts['en'];
  };

  const languageText = getLanguageText();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[80vh]">
      {/* Chat Section */}
      <div className="lg:col-span-2 flex flex-col">
        <Card className="glass-card h-full flex flex-col">
          <CardContent className="flex-1 flex flex-col p-6">
            {/* Chat Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-brand-500/20 rounded-full">
                  <MessageCircle className="w-6 h-6 text-brand-600" />
                </div>
                <div>
                  <h2 className="font-semibold text-lg">{languageText.title}</h2>
                  <p className="text-sm text-muted-foreground">{languageText.subtitle}</p>
                </div>
              </div>
              
              {/* Language Selector */}
              <LanguageSelector
                currentLanguage={currentLanguage}
                onLanguageChange={handleLanguageChange}
                supportedLanguages={supportedLanguages}
              />
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4 mb-4">
              {messages.length === 0 && (
                <div className="text-center py-8">
                  <div className="p-4 bg-brand-500/10 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                    <Sparkles className="w-8 h-8 text-brand-600" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{languageText.welcome}</h3>
                  <p className="text-muted-foreground mb-4">
                    {languageText.welcomeSubtitle}
                  </p>
                  <div className="space-y-2 text-sm">
                    <p className="text-muted-foreground">{languageText.example1}</p>
                    <p className="text-muted-foreground">{languageText.example2}</p>
                    <p className="text-muted-foreground">{languageText.example3}</p>
                  </div>
                </div>
              )}
              
              {messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  onProductSelect={handleProductSelect}
                  userQuery={currentQuery}
                />
              ))}
              
              {isLoading && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-brand-500 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-brand-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-brand-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                  <span className="text-sm">{languageText.thinking}</span>
                </div>
              )}
            </div>

            {/* Chat Input */}
            <ChatInput
              input={input}
              handleInputChange={e => setInput(e.target.value)}
              handleSubmit={onChatSubmit}
              isLoading={isLoading}
              placeholder={languageText.placeholder}
            />
          </CardContent>
        </Card>
      </div>

      {/* Product Panel */}
      <div className="flex flex-col">
        <Card className="glass-card h-full flex flex-col">
          <CardContent className="flex-1 flex flex-col p-6">
            {/* Panel Header */}
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-purple-500/20 rounded-full">
                <ShoppingBag className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <h2 className="font-semibold text-lg">{languageText.selectedProducts}</h2>
                <p className="text-sm text-muted-foreground">
                  {selectedProducts.length} {selectedProducts.length === 1 ? languageText.items : languageText.itemsPlural} selected
                </p>
              </div>
            </div>

            {/* Products Grid */}
            <div className="flex-1 overflow-y-auto custom-scrollbar">
              {selectedProducts.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <ShoppingBag className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>{languageText.noProducts}</p>
                  <p className="text-sm">{languageText.noProductsSubtitle}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {selectedProducts.map((product) => (
                    <div key={product.id} className="glass-card p-4">
                      <div className="flex items-start gap-3">
                        <img
                          src={product.images[0]}
                          alt={product.title}
                          className="w-16 h-16 object-cover rounded-lg"
                        />
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-sm line-clamp-2">{product.title}</h3>
                          <p className="text-lg font-bold text-brand-600">
                            ${product.price.current}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <div className="flex items-center">
                              <span className="text-yellow-400">★</span>
                              <span className="text-sm ml-1">{product.rating.average}</span>
                            </div>
                            <span className="text-xs text-muted-foreground">
                              ({product.rating.count})
                            </span>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleProductSelect(product)}
                          className="text-red-500 hover:text-red-700"
                        >
                          Remove
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            {selectedProducts.length > 0 && (
              <div className="mt-4 space-y-2">
                <Button className="w-full" variant="glass">
                  Compare Products
                </Button>
                <Button className="w-full" variant="outline">
                  Get Analysis
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 