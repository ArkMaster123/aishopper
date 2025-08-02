"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Globe, ChevronDown } from 'lucide-react';

interface LanguageSelectorProps {
  currentLanguage: string;
  onLanguageChange: (language: string) => void;
  supportedLanguages: string[];
}

const languageNames: Record<string, string> = {
  'en': 'English',
  'es': 'Español',
  'fr': 'Français',
  'de': 'Deutsch',
  'it': 'Italiano',
  'pt': 'Português',
  'ja': '日本語',
  'ko': '한국어',
  'zh': '中文',
  'ar': 'العربية',
  'et': 'Eesti'
};

const languageFlags: Record<string, string> = {
  'en': '🇺🇸',
  'es': '🇪🇸',
  'fr': '🇫🇷',
  'de': '🇩🇪',
  'it': '🇮🇹',
  'pt': '🇵🇹',
  'ja': '🇯🇵',
  'ko': '🇰🇷',
  'zh': '🇨🇳',
  'ar': '🇸🇦',
  'et': '🇪🇪'
};

export function LanguageSelector({ currentLanguage, onLanguageChange, supportedLanguages }: LanguageSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleLanguageSelect = (language: string) => {
    onLanguageChange(language);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 text-sm"
      >
        <Globe className="w-4 h-4" />
        <span>{languageFlags[currentLanguage]} {languageNames[currentLanguage]}</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </Button>

      {isOpen && (
        <Card className="absolute top-full left-0 mt-2 z-50 min-w-[200px] glass-card">
          <CardContent className="p-2">
            <div className="space-y-1">
              {supportedLanguages.map((language) => (
                <Button
                  key={language}
                  variant={currentLanguage === language ? "default" : "ghost"}
                  size="sm"
                  onClick={() => handleLanguageSelect(language)}
                  className="w-full justify-start text-sm"
                >
                  <span className="mr-2">{languageFlags[language]}</span>
                  {languageNames[language]}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
} 