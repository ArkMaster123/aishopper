"use client";

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Send, Mic } from 'lucide-react';

interface ChatInputProps {
  input: string;
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  isLoading: boolean;
  placeholder?: string;
}

export function ChatInput({ input, handleInputChange, handleSubmit, isLoading, placeholder }: ChatInputProps) {
  const [isRecording, setIsRecording] = useState(false);

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleFormSubmit} className="flex gap-2">
      <div className="flex-1 relative">
        <Input
          value={input}
          onChange={handleInputChange}
          placeholder={placeholder || "Ask me about products, compare options, or get recommendations..."}
          className="glass-input pr-12"
          disabled={isLoading}
        />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1"
          onClick={() => setIsRecording(!isRecording)}
        >
          <Mic className={`w-4 h-4 ${isRecording ? 'text-red-500' : 'text-muted-foreground'}`} />
        </Button>
      </div>
      <Button
        type="submit"
        disabled={!input.trim() || isLoading}
        className="glass-button"
      >
        <Send className="w-4 h-4" />
      </Button>
    </form>
  );
} 