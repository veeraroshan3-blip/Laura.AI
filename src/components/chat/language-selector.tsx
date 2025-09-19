'use client';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Languages } from 'lucide-react';
import { useChat } from '@/hooks/use-chat';
import { useToast } from '@/hooks/use-toast';

const LANGUAGES = [
  { value: 'English', label: 'English' },
  { value: 'Telugu', label: 'Telugu' },
  { value: 'Tamil', label: 'Tamil' },
];

export default function LanguageSelector() {
  const { targetLanguage, setTargetLanguage } = useChat();
  const { toast } = useToast();

  const handleLanguageChange = (lang: string) => {
    const newLang = targetLanguage === lang ? null : lang;
    setTargetLanguage(newLang);
    toast({
      title: 'Language Updated',
      description: newLang
        ? `AI responses will now be translated to ${newLang}.`
        : 'Live translation has been turned off.',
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
        <DropdownMenuRadioGroup
          value={targetLanguage || ''}
          onValueChange={handleLanguageChange}
        >
          {LANGUAGES.map(lang => (
            <DropdownMenuRadioItem key={lang.value} value={lang.value}>
              {lang.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
