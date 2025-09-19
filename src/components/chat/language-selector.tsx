'use client';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Languages, ArrowRight } from 'lucide-react';
import { useChat } from '@/hooks/use-chat';
import { useToast } from '@/hooks/use-toast';

const LANGUAGES = ['English', 'Telugu', 'Tamil'];

export default function LanguageSelector() {
  const {
    sourceLanguage,
    setSourceLanguage,
    targetLanguage,
    setTargetLanguage,
  } = useChat();
  const { toast } = useToast();

  const handleSourceChange = (lang: string) => {
    if (lang === targetLanguage) {
      // Swap languages if selecting the same as target
      setTargetLanguage(sourceLanguage);
    }
    setSourceLanguage(lang);
    toast({
      title: 'Source Language Updated',
      description: `Set to ${lang}.`,
    });
  };

  const handleTargetChange = (lang: string) => {
    if (lang === sourceLanguage) {
      // Swap languages if selecting the same as source
      setSourceLanguage(targetLanguage);
    }
    setTargetLanguage(lang);
    toast({
      title: 'Target Language Updated',
      description: `Set to ${lang}.`,
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-12 w-12">
          <Languages className="h-8 w-8" />
          <span className="sr-only">Language Translation</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Translate</DropdownMenuLabel>
        <div className="flex items-center justify-around p-2">
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>{sourceLanguage}</DropdownMenuSubTrigger>
            <DropdownMenuPortal>
              <DropdownMenuSubContent>
                <DropdownMenuLabel>From</DropdownMenuLabel>
                {LANGUAGES.map(lang => (
                  <DropdownMenuItem
                    key={`src-${lang}`}
                    onClick={() => handleSourceChange(lang)}
                  >
                    {lang}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuPortal>
          </DropdownMenuSub>

          <ArrowRight className="h-4 w-4" />

          <DropdownMenuSub>
            <DropdownMenuSubTrigger>{targetLanguage}</DropdownMenuSubTrigger>
            <DropdownMenuPortal>
              <DropdownMenuSubContent>
                <DropdownMenuLabel>To</DropdownMenuLabel>
                {LANGUAGES.map(lang => (
                  <DropdownMenuItem
                    key={`tgt-${lang}`}
                    onClick={() => handleTargetChange(lang)}
                  >
                    {lang}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuPortal>
          </DropdownMenuSub>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
