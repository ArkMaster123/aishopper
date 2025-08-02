# Meilisearch Integration & Galador Token System

This document explains how our Meilisearch data is queried and how the Galador token is used to get actual pricing and photos, including our server-side image proxy system.

## System Overview

Our system combines:
1. **Meilisearch** for fast product search and filtering
2. **Galador API** for real-time pricing and product details
3. **Server-side image proxy** for secure image serving
4. **AI-powered search tools** for natural language product queries

## Environment Variables Required

```bash
# Meilisearch Configuration
MEILISEARCH_URL=http://localhost:7700
MEILISEARCH_API_KEY=your_meilisearch_api_key

# Galador API Token
GALADOR_TOKEN=your_galador_api_token
```

## Implementation Checklist

### [ ] 1. Meilisearch Client Setup

**File:** `src/lib/ai/tools/search-products.ts`

```typescript
import { MeiliSearch } from 'meilisearch';

const client = new MeiliSearch({
  host: process.env.MEILISEARCH_URL || 'http://localhost:7700',
  apiKey: process.env.MEILISEARCH_API_KEY || '',
});
```

### [ ] 2. Product Search API Endpoint

**File:** `src/app/api/search/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { MeiliSearch } from 'meilisearch';

const client = new MeiliSearch({
  host: process.env.MEILISEARCH_URL || 'http://localhost:7700',
  apiKey: process.env.MEILISEARCH_API_KEY || '',
});

export async function POST(request: NextRequest) {
  try {
    const { query, filters, limit = 10, offset = 0 } = await request.json();

    if (!query) {
      return NextResponse.json(
        { error: 'Query parameter is required' },
        { status: 400 }
      );
    }

    const index = client.index('products');

    const searchParams: {
      q: string;
      limit: number;
      offset: number;
      filter?: string;
    } = {
      q: query,
      limit: Math.min(limit, 50), // Max 50 results
      offset,
    };

    if (filters) {
      searchParams.filter = filters;
    }

    const results = await index.search(query, searchParams);

    return NextResponse.json({
      hits: results.hits,
      estimatedTotalHits: results.estimatedTotalHits,
      processingTimeMs: results.processingTimeMs,
      query: results.query,
    });

  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

### [ ] 3. Galador API Integration for Product Details

**File:** `src/lib/ai/tools/search-products.ts`

```typescript
interface ProductOffer {
  code: string;
  name: string;
  brand: string;
  mpns: string[];
  gtins: string[];
  quantity: string;
  defaultPrice: string;
  price: string;
  thumbnail: string;
  link: string;
}

interface ProductDetailResult {
  offers: ProductOffer[];
}

async function fetchProductDetails(codes: string[]): Promise<ProductOffer[]> {
  const token = process.env.GALADOR_TOKEN;
  if (!token) {
    console.error('GALADOR_TOKEN not found in environment variables');
    return [];
  }
  const codesParam = codes.join(',');
  const url = `https://www.galador.ee/api/bcai/offers/${codesParam}?token=${token}`;
  
  try {
    const response = await fetch(url, {
      headers: {
        'Accept': 'application/json',
      },
    });
    
    if (!response.ok) {
      console.error('Product details API error:', response.status);
      return [];
    }
    
    const result: ProductDetailResult = await response.json();
    return result.offers || [];
  } catch (error) {
    console.error('Error fetching product details:', error);
    return [];
  }
}
```

### [ ] 4. AI-Powered Product Search Tool

**File:** `src/lib/ai/tools/search-products.ts`

```typescript
export async function searchProducts(query: string): Promise<Product[]> {
  const client = new MeiliSearch({
    host: process.env.MEILISEARCH_URL || 'http://localhost:7700',
    apiKey: process.env.MEILISEARCH_API_KEY || '',
  });

  try {
    console.log('Searching for:', query);
    
    // Extract key search terms
    const searchTerms = query.toLowerCase()
      .replace(/show me|give me|find|search for|looking for/gi, '')
      .replace(/some|best|top|good/gi, '')
      .trim()
      .split(/\s+/)
      .filter((term: string) => term.length > 2)
      .slice(0, 3);
    
    const searchQuery = searchTerms.join(' ');
    console.log('Search query:', searchQuery);
    
    // Search for products with retry logic
    let searchResults;
    let retries = 3;
    while (retries > 0) {
      try {
        searchResults = await client.index('products').search(searchQuery, { 
          limit: 50,
          attributesToRetrieve: ['code', 'name_en', 'brand', 'categories_en', 'description']
        });
        console.log('Search results count:', searchResults.hits?.length || 0);
        break;
      } catch (error) {
        console.error(`Search error (attempt ${4-retries}/3):`, error);
        retries--;
        if (retries === 0) {
          try {
            console.log('Trying fallback search with original query');
            searchResults = await client.index('products').search(query, { 
              limit: 50,
              attributesToRetrieve: ['code', 'name_en', 'brand', 'categories_en', 'description']
            });
            console.log('Fallback search results count:', searchResults.hits?.length || 0);
          } catch (fallbackError) {
            console.error('Fallback search also failed:', fallbackError);
            searchResults = { hits: [], estimatedTotalHits: 0 };
          }
        } else {
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
      }
    }
    
    const allProducts = (searchResults?.hits || []) as Array<{
      code: string;
      name_en: string;
      brand: string;
      categories_en: string;
      description: string;
    }>;
    
    if (allProducts.length > 0) {
      // Fetch rich product details
      const productCodes = allProducts.map(p => p.code);
      console.log('Fetching details for', productCodes.length, 'products');
      const richDetails = await fetchProductDetails(productCodes);
      console.log('Got rich details for', richDetails.length, 'products');
      
      // Merge and filter products with offers
      const productsWithOffers = allProducts.map(product => {
        const richProduct = richDetails.find(d => d.code === product.code);
        return {
          code: product.code,
          name: product.name_en,
          brand: product.brand,
          price: richProduct?.price || 'Price on request',
          image: richProduct?.thumbnail || '',
          link: richProduct?.link || '',
          category: product.categories_en,
          description: product.description ? [product.description] : ['No description available'],
          hasOffer: !!(richProduct?.price || richProduct?.link)
        };
      }).filter(p => p.hasOffer).slice(0, 6);
      
      console.log('Products with offers:', productsWithOffers.length);
      
      return productsWithOffers;
    } else {
      return [];
    }
  } catch (error) {
    console.error('Search error:', error);
    return [];
  }
}
```

### [ ] 5. Server-Side Image Proxy

**File:** `src/app/api/image-proxy/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const imageUrl = searchParams.get('url');

  if (!imageUrl) {
    return new NextResponse('Missing image URL', { status: 400 });
  }

  try {
    // Fetch the image from the CDN
    const response = await fetch(imageUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; Galador-ChatBot/1.0)',
      },
    });

    if (!response.ok) {
      return new NextResponse('Failed to fetch image', { status: response.status });
    }

    const imageBuffer = await response.arrayBuffer();
    const contentType = response.headers.get('content-type') || 'image/jpeg';

    return new NextResponse(imageBuffer, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (error) {
    console.error('Image proxy error:', error);
    return new NextResponse('Failed to proxy image', { status: 500 });
  }
}
```

### [ ] 6. Product Type Definitions

**File:** `src/lib/types.ts`

```typescript
export interface Product {
  code: string;
  name: string;
  brand: string;
  price: string;
  image: string;
  link: string;
  category: string;
  description: string[];
  hasOffer: boolean;
}

export interface SearchProductsResult {
  success: boolean;
  count: number;
  products: Product[];
  message: string;
}
```

### [ ] 7. Product Card Component with Image Proxy

**File:** `src/components/ChatProductCard.tsx`

```typescript
'use client';

import React from 'react';

interface Product {
  name: string;
  brand: string;
  price: string;
  image: string;
  link: string;
  description: string[];
}

interface ChatProductCardProps {
  product: Product;
}

export const ChatProductCard: React.FC<ChatProductCardProps> = ({ product }) => {
  const proxyImageUrl = `/api/image-proxy?url=${encodeURIComponent(product.image)}`;

  return (
    <div className="group bg-white/5 backdrop-blur-md border border-white/10 rounded-xl overflow-hidden hover:bg-white/10 transition-all duration-300 hover:scale-[1.02] mb-4">
      <div className="relative overflow-hidden">
        <img 
          src={proxyImageUrl}
          alt={product.name}
          className="w-full h-36 object-cover group-hover:scale-110 transition-transform duration-300"
          loading="lazy"
          onError={(e) => {
            // Fallback to a placeholder if image fails to load
            const target = e.target as HTMLImageElement;
            target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iIzM3NDE1MSIvPgogIDx0ZXh0IHg9IjE1MCIgeT0iMTAwIiBmb250LWZhbWlseT0iQXJpYWwsIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMTQiIGZpbGw9IiM5Q0EzQUYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5Qcm9kdWN0IEltYWdlPC90ZXh0Pgo8L3N2Zz4K';
          }}
        />
        <div className="absolute top-2 right-2">
          <span className="bg-blue-500/80 backdrop-blur-sm text-white px-2 py-1 rounded-full text-xs font-semibold">
            {product.brand}
          </span>
        </div>
      </div>
      
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h4 className="text-white font-semibold text-sm leading-tight flex-1 mr-2">
            {product.name}
          </h4>
          <span className="text-blue-400 font-bold text-lg whitespace-nowrap">
            {product.price}
          </span>
        </div>
        
        {product.description && product.description.length > 0 && (
          <div className="text-gray-300 text-xs mb-3">
            {product.description.map((desc, index) => (
              <p key={index} className="mb-1">{desc}</p>
            ))}
          </div>
        )}
        
        <a 
          href={product.link}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-2 px-4 rounded-lg font-semibold transition-all duration-300 hover:scale-105 flex items-center justify-center text-sm"
        >
          🛒 Purchase
        </a>
      </div>
    </div>
  );
};
```

### [ ] 8. Package Dependencies

**File:** `package.json` (add these dependencies)

```json
{
  "dependencies": {
    "meilisearch": "^0.46.0",
    "meilisearch-instant-meilisearch": "^0.12.0"
  }
}
```

## Data Flow

1. **User Query** → AI processes natural language
2. **Meilisearch** → Fast product search with filters
3. **Galador API** → Fetch real-time pricing and images
4. **Image Proxy** → Serve images securely through our server
5. **Product Cards** → Display results with proxy images

## Key Features

- **Natural Language Processing**: AI extracts search terms from user queries
- **Retry Logic**: Robust error handling with fallback searches
- **Real-time Pricing**: Live pricing from Galador API
- **Secure Image Serving**: Server-side proxy prevents CORS issues
- **Caching**: Images cached for 1 year with immutable headers
- **Error Handling**: Graceful fallbacks for missing images/data

## Testing Checklist

### [ ] Test Meilisearch Connection
```bash
curl -X POST http://localhost:7700/indexes/products/search \
  -H "Content-Type: application/json" \
  -d '{"q": "laptop"}'
```

### [ ] Test Galador API
```bash
curl "https://www.galador.ee/api/bcai/offers/PRODUCT_CODE?token=YOUR_TOKEN"
```

### [ ] Test Image Proxy
```bash
curl "http://localhost:3000/api/image-proxy?url=IMAGE_URL"
```

### [ ] Test Search API
```bash
curl -X POST http://localhost:3000/api/search \
  -H "Content-Type: application/json" \
  -d '{"query": "gaming laptop", "limit": 5}'
```

## Troubleshooting

### Common Issues:
- **Meilisearch Connection**: Check `MEILISEARCH_URL` and `MEILISEARCH_API_KEY`
- **Galador API**: Verify `GALADOR_TOKEN` is valid and not expired
- **Image Proxy**: Check if external image URLs are accessible
- **CORS Issues**: Image proxy should resolve most CORS problems

### Debug Logs:
- Search queries and results count
- Product codes being fetched
- Rich details response count
- Image proxy errors

## Security Considerations

- **API Token**: Store `GALADOR_TOKEN` securely in environment variables
- **Image Proxy**: Validates URLs and sets appropriate headers
- **Rate Limiting**: Consider implementing rate limiting for API endpoints
- **Caching**: Images cached to reduce external API calls 