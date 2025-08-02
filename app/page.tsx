import { ShoppingAssistant } from '@/components/shopping-assistant';

export default function Home() {
  return (
    <main className="min-h-screen p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="glass-heading text-4xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-brand-600 to-purple-600 bg-clip-text text-transparent">
            Smart Shopping Assistant
          </h1>
          <p className="glass-text text-lg md:text-xl max-w-2xl mx-auto">
            Your AI-powered shopping companion. Ask me about products, get recommendations, and discover amazing deals!
          </p>
        </div>

        {/* Main Chat Interface */}
        <ShoppingAssistant />
      </div>
    </main>
  );
} 