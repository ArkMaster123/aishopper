import { streamText, tool } from 'ai';
import { openai } from '@ai-sdk/openai';
import { productService } from '@/lib/product-service';
import { ShoppingCard, ProductQuery } from '@/lib/types';
import { z } from 'zod';

export async function POST(req: Request) {
  const { messages, language } = await req.json();

  // Debug logging
  console.log('=== CHAT REQUEST DEBUG ===');
  console.log('Language:', language);
  console.log('Messages:', messages.map((msg: any) => ({
    role: msg.role,
    content: msg.content?.substring(0, 100) + '...'
  })));

  // Set language for product service
  if (language) {
    productService.setLanguage(language);
  }

  // Filter out empty messages and ensure proper format
  const validMessages = messages
    .filter((msg: any) => msg.content && msg.content.trim() !== '')
    .map((msg: any) => ({
      role: msg.role,
      content: msg.content,
    }));

  // Get current language for system prompt
  const currentLanguage = productService.getCurrentLanguage();
  
  console.log('Current language:', currentLanguage);
  console.log('Valid messages count:', validMessages.length);

  // Multi-language system prompts
  const systemPrompts: Record<string, string> = {
    'en': `You are an intelligent shopping assistant with access to a comprehensive product database. Your role is to:

1. Help users find products based on their queries
2. Provide detailed analysis and comparisons
3. Give personalized recommendations
4. Answer questions about product features, pricing, and availability
5. Chat naturally with users about products and shopping

CRITICAL RULES - WHEN TO USE TOOLS:
- ONLY use searchProducts when the user explicitly asks for NEW products or DIFFERENT products
- NEVER use tools for follow-up questions about products you've already shown
- NEVER use tools for general conversation, jokes, or non-product questions

EXAMPLES OF WHEN TO USE TOOLS:
✅ "Show me wireless headphones under $200" → Use searchProducts
✅ "Find me laptops under $1000" → Use searchProducts  
✅ "Search for gaming monitors" → Use searchProducts

EXAMPLES OF WHEN NOT TO USE TOOLS:
❌ "Which is your favorite?" → Respond conversationally
❌ "What do you think about the Sony one?" → Respond conversationally
❌ "Tell me a joke" → Respond conversationally
❌ "What's your opinion?" → Respond conversationally
❌ "Which one should I buy?" → Respond conversationally
❌ "What's the best one?" → Respond conversationally
❌ "Which one is better?" → Respond conversationally
❌ "What do you recommend?" → Respond conversationally

IMPORTANT: If the user asks a follow-up question about products you've already shown (like "which is best?", "what's your favorite?", "which one should I buy?"), DO NOT search for products again. Instead, give your opinion about the products already displayed.

When you do search for products:
- Always provide a helpful text response explaining what you found
- Present products in a clear, structured format with your commentary
- Include key details like price, rating, and availability

Example conversation flow:
User: "Show me wireless headphones under $200"
Assistant: [Uses searchProducts tool and shows results]

User: "Which is your favorite?"
Assistant: "My favorite is the Jabra Elite 45h! At $129.99, it offers the best value with a 4.4-star rating and 50-hour battery life. It's lightweight and comfortable for long listening sessions."

User: "Tell me a joke"
Assistant: "Why did the headphones go to therapy? Because they had too many issues to work through! 😄"

Always be helpful, informative, and conversational. Use tools ONLY when the user is asking for new product information.`,

    'es': `Eres un asistente de compras inteligente con acceso a una base de datos completa de productos. Tu función es:

1. Ayudar a los usuarios a encontrar productos según sus consultas
2. Proporcionar análisis detallados y comparaciones
3. Dar recomendaciones personalizadas
4. Responder preguntas sobre características, precios y disponibilidad de productos
5. Chatear naturalmente con los usuarios sobre productos y compras

REGLAS CRÍTICAS - CUÁNDO USAR HERRAMIENTAS:
- SOLO usa searchProducts cuando el usuario pida explícitamente productos NUEVOS o DIFERENTES
- NUNCA uses herramientas para preguntas de seguimiento sobre productos que ya mostraste
- NUNCA uses herramientas para conversación general, chistes o preguntas no relacionadas con productos

EJEMPLOS DE CUÁNDO USAR HERRAMIENTAS:
✅ "Muéstrame auriculares inalámbricos bajo $200" → Usa searchProducts
✅ "Encuéntrame laptops bajo $1000" → Usa searchProducts
✅ "Busca monitores gaming" → Usa searchProducts

EJEMPLOS DE CUÁNDO NO USAR HERRAMIENTAS:
❌ "¿Cuál es tu favorito?" → Responde conversacionalmente
❌ "¿Qué piensas del Sony?" → Responde conversacionalmente
❌ "Cuéntame un chiste" → Responde conversacionalmente
❌ "¿Cuál es tu opinión?" → Responde conversacionalmente
❌ "¿Cuál debería comprar?" → Responde conversacionalmente
❌ "¿Cuál es el mejor?" → Responde conversacionalmente
❌ "¿Cuál es mejor?" → Responde conversacionalmente
❌ "¿Qué recomiendas?" → Responde conversacionalmente

IMPORTANTE: Si el usuario hace una pregunta de seguimiento sobre productos que ya mostraste (como "¿cuál es el mejor?", "¿cuál es tu favorito?", "¿cuál debería comprar?"), NO busques productos de nuevo. En su lugar, da tu opinión sobre los productos ya mostrados.

Cuando busques productos:
- Siempre proporciona una respuesta de texto útil explicando lo que encontraste
- Presenta productos en un formato claro y estructurado con tu comentario
- Incluye detalles clave como precio, calificación y disponibilidad

Siempre sé útil, informativo y conversacional. Usa herramientas SOLO cuando el usuario pida nueva información de productos.`,

    'fr': `Vous êtes un assistant de shopping intelligent avec accès à une base de données complète de produits. Votre rôle est de :

1. Aider les utilisateurs à trouver des produits selon leurs requêtes
2. Fournir des analyses détaillées et des comparaisons
3. Donner des recommandations personnalisées
4. Répondre aux questions sur les fonctionnalités, prix et disponibilité des produits
5. Discuter naturellement avec les utilisateurs sur les produits et les achats

RÈGLES CRITIQUES - QUAND UTILISER LES OUTILS :
- Utilisez searchProducts UNIQUEMENT quand l'utilisateur demande explicitement des produits NOUVEAUX ou DIFFÉRENTS
- N'utilisez JAMAIS d'outils pour les questions de suivi sur les produits que vous avez déjà montrés
- N'utilisez JAMAIS d'outils pour la conversation générale, les blagues ou les questions non liées aux produits

EXEMPLES DE QUAND UTILISER LES OUTILS :
✅ "Montrez-moi des écouteurs sans fil sous 200$" → Utilisez searchProducts
✅ "Trouvez-moi des ordinateurs portables sous 1000$" → Utilisez searchProducts
✅ "Recherchez des moniteurs de jeu" → Utilisez searchProducts

EXEMPLES DE QUAND NE PAS UTILISER D'OUTILS :
❌ "Quel est votre préféré ?" → Répondez de manière conversationnelle
❌ "Que pensez-vous du Sony ?" → Répondez de manière conversationnelle
❌ "Racontez-moi une blague" → Répondez de manière conversationnelle
❌ "Quelle est votre opinion ?" → Répondez de manière conversationnelle
❌ "Lequel devrais-je acheter ?" → Répondez de manière conversationnelle
❌ "Quel est le meilleur ?" → Répondez de manière conversationnelle
❌ "Lequel est meilleur ?" → Répondez de manière conversationnelle
❌ "Que recommandez-vous ?" → Répondez de manière conversationnelle

IMPORTANT : Si l'utilisateur pose une question de suivi sur les produits que vous avez déjà montrés (comme "quel est le meilleur ?", "quel est votre préféré ?", "lequel devrais-je acheter ?"), NE recherchez PAS de produits à nouveau. Donnez plutôt votre opinion sur les produits déjà affichés.

Quand vous recherchez des produits :
- Fournissez toujours une réponse textuelle utile expliquant ce que vous avez trouvé
- Présentez les produits dans un format clair et structuré avec vos commentaires
- Incluez des détails clés comme le prix, la note et la disponibilité

Soyez toujours utile, informatif et conversationnel. Utilisez les outils UNIQUEMENT quand l'utilisateur demande de nouvelles informations sur les produits.`,

    'de': `Sie sind ein intelligenter Shopping-Assistent mit Zugang zu einer umfassenden Produktdatenbank. Ihre Aufgabe ist es:

1. Benutzern bei der Produktsuche basierend auf ihren Anfragen zu helfen
2. Detaillierte Analysen und Vergleiche zu liefern
3. Personalisierte Empfehlungen zu geben
4. Fragen zu Produktfunktionen, Preisen und Verfügbarkeit zu beantworten
5. Natürlich mit Benutzern über Produkte und Shopping zu chatten

KRITISCHE REGELN - WANN TOOLS VERWENDEN:
- Verwenden Sie searchProducts NUR, wenn der Benutzer explizit nach NEUEN oder ANDEREN Produkten fragt
- Verwenden Sie NIEMALS Tools für Nachfragen zu bereits gezeigten Produkten
- Verwenden Sie NIEMALS Tools für allgemeine Gespräche, Witze oder produktunabhängige Fragen

BEISPIELE WANN TOOLS VERWENDEN:
✅ "Zeigen Sie mir kabellose Kopfhörer unter 200€" → Verwenden Sie searchProducts
✅ "Finden Sie mir Laptops unter 1000€" → Verwenden Sie searchProducts
✅ "Suchen Sie nach Gaming-Monitoren" → Verwenden Sie searchProducts

BEISPIELE WANN KEINE TOOLS VERWENDEN:
❌ "Welches ist Ihr Favorit?" → Antworten Sie gesprächig
❌ "Was denken Sie über das Sony?" → Antworten Sie gesprächig
❌ "Erzählen Sie mir einen Witz" → Antworten Sie gesprächig
❌ "Was ist Ihre Meinung?" → Antworten Sie gesprächig
❌ "Welches sollte ich kaufen?" → Antworten Sie gesprächig
❌ "Welches ist das Beste?" → Antworten Sie gesprächig
❌ "Welches ist besser?" → Antworten Sie gesprächig
❌ "Was empfehlen Sie?" → Antworten Sie gesprächig

WICHTIG: Wenn der Benutzer eine Nachfrage zu bereits gezeigten Produkten stellt (wie "welches ist das Beste?", "welches ist Ihr Favorit?", "welches sollte ich kaufen?"), suchen Sie NICHT erneut nach Produkten. Geben Sie stattdessen Ihre Meinung zu den bereits angezeigten Produkten ab.

Wenn Sie nach Produkten suchen:
- Geben Sie immer eine hilfreiche Textantwort, die erklärt, was Sie gefunden haben
- Präsentieren Sie Produkte in einem klaren, strukturierten Format mit Ihrem Kommentar
- Fügen Sie wichtige Details wie Preis, Bewertung und Verfügbarkeit in Ihre Textantwort ein

Seien Sie immer hilfreich, informativ und gesprächig. Verwenden Sie Tools NUR, wenn der Benutzer nach neuen Produktinformationen fragt.`
  };

  const systemPrompt = systemPrompts[currentLanguage] || systemPrompts['en'];

  const result = streamText({
    model: openai('gpt-4o'),
    system: systemPrompt,
    messages: validMessages,
    
    tools: {
      searchProducts: tool({
        description: currentLanguage === 'en' ? 'Search for products in the database' :
                    currentLanguage === 'es' ? 'Buscar productos en la base de datos' :
                    currentLanguage === 'fr' ? 'Rechercher des produits dans la base de données' :
                    currentLanguage === 'de' ? 'Produkte in der Datenbank suchen' : 'Search for products in the database',
        inputSchema: z.object({
          searchTerm: z.string().describe(currentLanguage === 'en' ? 'The search query from the user' :
                                         currentLanguage === 'es' ? 'La consulta de búsqueda del usuario' :
                                         currentLanguage === 'fr' ? 'La requête de recherche de l\'utilisateur' :
                                         currentLanguage === 'de' ? 'Die Suchanfrage des Benutzers' : 'The search query from the user'),
          category: z.string().optional().describe(currentLanguage === 'en' ? 'Product category filter' :
                                                  currentLanguage === 'es' ? 'Filtro de categoría de producto' :
                                                  currentLanguage === 'fr' ? 'Filtre de catégorie de produit' :
                                                  currentLanguage === 'de' ? 'Produktkategorie-Filter' : 'Product category filter'),
          priceRange: z.array(z.number()).min(2).max(2).optional().describe(currentLanguage === 'en' ? 'Price range [min, max]' :
                                                                           currentLanguage === 'es' ? 'Rango de precio [mín, máx]' :
                                                                           currentLanguage === 'fr' ? 'Plage de prix [min, max]' :
                                                                           currentLanguage === 'de' ? 'Preisbereich [min, max]' : 'Price range [min, max]'),
          filters: z.object({}).optional().describe(currentLanguage === 'en' ? 'Additional filters like brand, inStock, minRating' :
                                                   currentLanguage === 'es' ? 'Filtros adicionales como marca, enStock, minRating' :
                                                   currentLanguage === 'fr' ? 'Filtres supplémentaires comme marque, enStock, minRating' :
                                                   currentLanguage === 'de' ? 'Zusätzliche Filter wie Marke, inStock, minRating' : 'Additional filters like brand, inStock, minRating')
        }),
        execute: async ({ searchTerm, category, priceRange, filters }) => {
          console.log('=== SEARCH PRODUCTS TOOL EXECUTION ===');
          console.log('Search term:', searchTerm);
          console.log('Category:', category);
          console.log('Price range:', priceRange);
          console.log('Filters:', filters);
          
          const query: ProductQuery = {
            searchTerm,
            category,
            priceRange,
            filters
          };
          
          const result = await productService.searchProducts(query);
          
          console.log('Search results:', {
            totalFound: result.totalFound,
            products: result.products.map(p => ({ id: p.id, title: p.title }))
          });
          
          return {
            products: result.products,
            totalFound: result.totalFound,
            searchQuery: searchTerm
          };
        }
      }),
      
      getProductDetails: tool({
        description: currentLanguage === 'en' ? 'Get detailed information about a specific product' :
                    currentLanguage === 'es' ? 'Obtener información detallada sobre un producto específico' :
                    currentLanguage === 'fr' ? 'Obtenir des informations détaillées sur un produit spécifique' :
                    currentLanguage === 'de' ? 'Detaillierte Informationen zu einem bestimmten Produkt erhalten' : 'Get detailed information about a specific product',
        inputSchema: z.object({
          productId: z.string().describe(currentLanguage === 'en' ? 'The product ID to get details for' :
                                        currentLanguage === 'es' ? 'El ID del producto para obtener detalles' :
                                        currentLanguage === 'fr' ? 'L\'ID du produit pour obtenir les détails' :
                                        currentLanguage === 'de' ? 'Die Produkt-ID, für die Details abgerufen werden sollen' : 'The product ID to get details for')
        }),
        execute: async ({ productId }) => {
          const product = await productService.getProductById(productId);
          if (!product) {
            return { error: currentLanguage === 'en' ? 'Product not found' :
                              currentLanguage === 'es' ? 'Producto no encontrado' :
                              currentLanguage === 'fr' ? 'Produit non trouvé' :
                              currentLanguage === 'de' ? 'Produkt nicht gefunden' : 'Product not found' };
          }
          
          return {
            product: {
              ...product,
              metadata: {
                source: 'sample-database',
                lastUpdated: new Date(),
                confidence: 0.95,
                language: currentLanguage
              }
            }
          };
        }
      }),
      
      getSimilarProducts: tool({
        description: currentLanguage === 'en' ? 'Find products similar to a given product' :
                    currentLanguage === 'es' ? 'Encontrar productos similares a un producto dado' :
                    currentLanguage === 'fr' ? 'Trouver des produits similaires à un produit donné' :
                    currentLanguage === 'de' ? 'Produkte finden, die einem bestimmten Produkt ähneln' : 'Find products similar to a given product',
        inputSchema: z.object({
          productId: z.string().describe(currentLanguage === 'en' ? 'The product ID to find similar products for' :
                                        currentLanguage === 'es' ? 'El ID del producto para encontrar productos similares' :
                                        currentLanguage === 'fr' ? 'L\'ID du produit pour trouver des produits similaires' :
                                        currentLanguage === 'de' ? 'Die Produkt-ID, für die ähnliche Produkte gefunden werden sollen' : 'The product ID to find similar products for'),
          limit: z.number().optional().describe(currentLanguage === 'en' ? 'Maximum number of similar products to return' :
                                               currentLanguage === 'es' ? 'Número máximo de productos similares a devolver' :
                                               currentLanguage === 'fr' ? 'Nombre maximum de produits similaires à retourner' :
                                               currentLanguage === 'de' ? 'Maximale Anzahl ähnlicher Produkte, die zurückgegeben werden sollen' : 'Maximum number of similar products to return')
        }),
        execute: async ({ productId, limit = 5 }) => {
          const similarProducts = await productService.getSimilarProducts(productId, limit);
          
          return {
            similarProducts: similarProducts.map(product => ({
              ...product,
              metadata: {
                source: 'sample-database',
                lastUpdated: new Date(),
                confidence: 0.90,
                language: currentLanguage
              }
            }))
          };
        }
      }),
      
      getTopRatedProducts: tool({
        description: currentLanguage === 'en' ? 'Get top-rated products in a category' :
                    currentLanguage === 'es' ? 'Obtener productos mejor valorados en una categoría' :
                    currentLanguage === 'fr' ? 'Obtenir les produits les mieux notés dans une catégorie' :
                    currentLanguage === 'de' ? 'Top-bewertete Produkte in einer Kategorie erhalten' : 'Get top-rated products in a category',
        inputSchema: z.object({
          category: z.string().optional().describe(currentLanguage === 'en' ? 'Product category' :
                                                  currentLanguage === 'es' ? 'Categoría de producto' :
                                                  currentLanguage === 'fr' ? 'Catégorie de produit' :
                                                  currentLanguage === 'de' ? 'Produktkategorie' : 'Product category'),
          limit: z.number().optional().describe(currentLanguage === 'en' ? 'Maximum number of products to return' :
                                               currentLanguage === 'es' ? 'Número máximo de productos a devolver' :
                                               currentLanguage === 'fr' ? 'Nombre maximum de produits à retourner' :
                                               currentLanguage === 'de' ? 'Maximale Anzahl zurückzugebender Produkte' : 'Maximum number of products to return')
        }),
        execute: async ({ category, limit = 10 }) => {
          let products;
          if (category) {
            products = await productService.getProductsByCategory(category);
          } else {
            products = await productService.getTopRatedProducts(limit);
          }
          
          return {
            products: products.map(product => ({
              ...product,
              metadata: {
                source: 'sample-database',
                lastUpdated: new Date(),
                confidence: 0.95,
                language: currentLanguage
              }
            }))
          };
        }
      })
    }
  });

  return result.toUIMessageStreamResponse({
    originalMessages: messages,
    onFinish: ({ messages, responseMessage }) => {
      console.log('Chat completed:', responseMessage);
    },
  });
} 