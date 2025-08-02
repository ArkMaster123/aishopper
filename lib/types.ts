export interface Product {
  id: string;
  title: string;
  description: string;
  price: {
    current: number;
    original?: number;
    currency: string;
  };
  images: string[];
  rating: {
    average: number;
    count: number;
  };
  specifications: Record<string, any>;
  availability: {
    inStock: boolean;
    quantity?: number;
    shipping: string;
  };
  category: string;
  brand: string;
  tags: string[];
}

export interface ShoppingCard {
  id: string;
  title: string;
  description: string;
  price: {
    current: number;
    original?: number;
    currency: string;
  };
  images: string[];
  rating: {
    average: number;
    count: number;
  };
  specifications: Record<string, any>;
  availability: {
    inStock: boolean;
    quantity?: number;
    shipping: string;
  };
  metadata: {
    source: string;
    lastUpdated: Date;
    confidence: number;
  };
}

export interface AIAnalysis {
  summary: string;
  pros: string[];
  cons: string[];
  recommendations: string[];
  comparison?: {
    similarProducts: string[];
    priceAnalysis: string;
    marketPosition: string;
  };
  trends: {
    popularity: string;
    priceHistory: string;
    seasonality?: string;
  };
}

export interface UserContext {
  userPreferences: {
    budgetRange: [number, number];
    preferredCategories: string[];
    brandPreferences: string[];
    shippingPreference: string;
  };
  browsingHistory: string[];
  sessionData: {
    currentSearch: string;
    viewedProducts: string[];
    interactionCount: number;
  };
}

export interface ProductQuery {
  searchTerm: string;
  category?: string;
  priceRange?: number[];
  filters?: Record<string, any>;
}

export interface RawProductData {
  id: string;
  source: string;
  data: Record<string, any>;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  products?: ShoppingCard[];
  analysis?: AIAnalysis;
}

export interface SearchResult {
  products: ShoppingCard[];
  totalFound: number;
  searchParams: ProductQuery;
}

export interface AnalysisResult {
  analysis: AIAnalysis;
  productsAnalyzed: number;
  analysisType: 'comparison' | 'individual' | 'market';
} 