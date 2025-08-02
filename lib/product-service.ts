import { Product, ShoppingCard, ProductQuery, SearchResult } from './types';
import productsData from '../data/products.json';

export class ProductService {
  private products: Product[] = productsData.products;
  private currentLanguage: string = 'en';

  // Supported languages
  private supportedLanguages = ['en', 'es', 'fr', 'de', 'it', 'pt', 'ja', 'ko', 'zh', 'ar', 'et'];

  setLanguage(language: string) {
    if (this.supportedLanguages.includes(language)) {
      this.currentLanguage = language;
    }
  }

  getCurrentLanguage() {
    return this.currentLanguage;
  }

  getSupportedLanguages() {
    return this.supportedLanguages;
  }

  // Simple translation function (in a real app, you'd use a proper translation service)
  private translate(text: string, targetLanguage: string): string {
    if (targetLanguage === 'en') return text;
    
    // This is a simplified translation - in production, use a proper translation API
    const translations: Record<string, Record<string, string>> = {
      'es': {
        'wireless': 'inalámbrico',
        'headphones': 'auriculares',
        'noise canceling': 'cancelación de ruido',
        'battery life': 'duración de la batería',
        'bluetooth': 'bluetooth',
        'premium': 'premium',
        'affordable': 'asequible',
        'budget': 'presupuesto',
        'electronics': 'electrónicos',
        'in stock': 'en stock',
        'out of stock': 'agotado',
        'add to cart': 'agregar al carrito',
        'rating': 'calificación',
        'price': 'precio',
        'discount': 'descuento',
        'sale': 'oferta'
      },
      'fr': {
        'wireless': 'sans fil',
        'headphones': 'écouteurs',
        'noise canceling': 'réduction de bruit',
        'battery life': 'autonomie de la batterie',
        'bluetooth': 'bluetooth',
        'premium': 'premium',
        'affordable': 'abordable',
        'budget': 'budget',
        'electronics': 'électronique',
        'in stock': 'en stock',
        'out of stock': 'rupture de stock',
        'add to cart': 'ajouter au panier',
        'rating': 'évaluation',
        'price': 'prix',
        'discount': 'remise',
        'sale': 'solde'
      },
      'de': {
        'wireless': 'kabellos',
        'headphones': 'kopfhörer',
        'noise canceling': 'rauschunterdrückung',
        'battery life': 'akkulaufzeit',
        'bluetooth': 'bluetooth',
        'premium': 'premium',
        'affordable': 'erschwinglich',
        'budget': 'budget',
        'electronics': 'elektronik',
        'in stock': 'auf lager',
        'out of stock': 'nicht auf lager',
        'add to cart': 'zum warenkorb hinzufügen',
        'rating': 'bewertung',
        'price': 'preis',
        'discount': 'rabatt',
        'sale': 'verkauf'
      },
      'et': {
        'wireless': 'juhtmevaba',
        'headphones': 'kõrvaklapid',
        'noise canceling': 'müra tühistamine',
        'battery life': 'aku kestvus',
        'bluetooth': 'bluetooth',
        'premium': 'premium',
        'affordable': 'taskukohane',
        'budget': 'eelarve',
        'electronics': 'elektroonika',
        'in stock': 'laos',
        'out of stock': 'laost otsas',
        'add to cart': 'korvi lisada',
        'rating': 'hinnang',
        'price': 'hind',
        'discount': 'allahindlus',
        'sale': 'müük'
      }
    };

    const langTranslations = translations[targetLanguage];
    if (!langTranslations) return text;

    let translatedText = text;
    Object.entries(langTranslations).forEach(([en, translated]) => {
      const regex = new RegExp(en, 'gi');
      translatedText = translatedText.replace(regex, translated);
    });

    return translatedText;
  }

  // Translate product data
  private translateProduct(product: Product, targetLanguage: string): Product {
    if (targetLanguage === 'en') return product;

    return {
      ...product,
      title: this.translate(product.title, targetLanguage),
      description: this.translate(product.description, targetLanguage),
      category: this.translate(product.category, targetLanguage),
      brand: product.brand, // Brand names usually stay the same
      tags: product.tags.map(tag => this.translate(tag, targetLanguage)),
      specifications: Object.fromEntries(
        Object.entries(product.specifications).map(([key, value]) => [
          this.translate(key, targetLanguage),
          typeof value === 'string' ? this.translate(value, targetLanguage) : value
        ])
      ),
      availability: {
        ...product.availability,
        shipping: this.translate(product.availability.shipping, targetLanguage)
      }
    };
  }

  async searchProducts(query: ProductQuery): Promise<SearchResult> {
    const { searchTerm, category, priceRange, filters } = query;
    
    let filteredProducts = this.products.filter(product => {
      // Search term matching
      const searchMatch = product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));

      // Category filtering
      const categoryMatch = !category || product.category === category;

      // Price range filtering
      const priceMatch = !priceRange || 
        (product.price.current >= priceRange[0] && product.price.current <= priceRange[1]);

      return searchMatch && categoryMatch && priceMatch;
    });

    // Apply additional filters
    if (filters) {
      if (filters.brand) {
        filteredProducts = filteredProducts.filter(p => p.brand === filters.brand);
      }
      if (filters.inStock) {
        filteredProducts = filteredProducts.filter(p => p.availability.inStock);
      }
      if (filters.minRating) {
        filteredProducts = filteredProducts.filter(p => p.rating.average >= filters.minRating);
      }
    }

    // Translate products to current language
    const translatedProducts = filteredProducts.map(product => 
      this.translateProduct(product, this.currentLanguage)
    );

    // Convert to shopping cards
    const shoppingCards: ShoppingCard[] = translatedProducts.map(product => ({
      ...product,
      metadata: {
        source: 'sample-database',
        lastUpdated: new Date(),
        confidence: 0.95,
        language: this.currentLanguage
      }
    }));

    return {
      products: shoppingCards,
      totalFound: shoppingCards.length,
      searchParams: query
    };
  }

  async getProductById(id: string): Promise<Product | null> {
    const product = this.products.find(p => p.id === id);
    if (!product) return null;
    
    return this.translateProduct(product, this.currentLanguage);
  }

  async getProductsByCategory(category: string): Promise<Product[]> {
    const products = this.products.filter(p => p.category === category);
    return products.map(product => this.translateProduct(product, this.currentLanguage));
  }

  async getProductsByBrand(brand: string): Promise<Product[]> {
    const products = this.products.filter(p => p.brand === brand);
    return products.map(product => this.translateProduct(product, this.currentLanguage));
  }

  async getSimilarProducts(productId: string, limit: number = 5): Promise<Product[]> {
    const product = await this.getProductById(productId);
    if (!product) return [];

    // Find products with similar tags or category
    const similarProducts = this.products
      .filter(p => p.id !== productId)
      .filter(p => 
        p.category === product.category ||
        p.brand === product.brand ||
        p.tags.some(tag => product.tags.includes(tag))
      )
      .sort((a, b) => {
        // Sort by relevance (more matching tags = higher relevance)
        const aMatches = a.tags.filter(tag => product.tags.includes(tag)).length;
        const bMatches = b.tags.filter(tag => product.tags.includes(tag)).length;
        return bMatches - aMatches;
      })
      .slice(0, limit);

    return similarProducts.map(product => this.translateProduct(product, this.currentLanguage));
  }

  async getCategories(): Promise<string[]> {
    const categories = [...new Set(this.products.map(p => p.category))];
    return categories.map(category => this.translate(category, this.currentLanguage));
  }

  async getBrands(): Promise<string[]> {
    return [...new Set(this.products.map(p => p.brand))];
  }

  async getPriceRange(): Promise<{ min: number; max: number }> {
    const prices = this.products.map(p => p.price.current);
    return {
      min: Math.min(...prices),
      max: Math.max(...prices)
    };
  }

  async getTopRatedProducts(limit: number = 10): Promise<Product[]> {
    const products = this.products
      .sort((a, b) => b.rating.average - a.rating.average)
      .slice(0, limit);
    
    return products.map(product => this.translateProduct(product, this.currentLanguage));
  }

  async getOnSaleProducts(): Promise<Product[]> {
    const products = this.products.filter(p => p.price.original && p.price.original > p.price.current);
    return products.map(product => this.translateProduct(product, this.currentLanguage));
  }

  async getInStockProducts(): Promise<Product[]> {
    const products = this.products.filter(p => p.availability.inStock);
    return products.map(product => this.translateProduct(product, this.currentLanguage));
  }
}

export const productService = new ProductService(); 