'use client';

import { Button } from '@/components/ui/button';
import { Menu, Settings } from 'lucide-react';
import LanguageSelector from './language-selector';

interface ChatHeaderProps {
  onHistoryToggle: () => void;
  onSettingsToggle: () => void;
}

export default function ChatHeader({
  onHistoryToggle,
  onSettingsToggle,
}: ChatHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden h-12 w-12"
          onClick={onHistoryToggle}
        >
          <Menu className="h-8 w-8" />
          <span className="sr-only">Open History</span>
        </Button>
        <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/20 border border-primary/50 shadow-lg">
            <span className="text-2xl font-bold text-primary" style={{ fontFamily: 'sans-serif' }}>
                L
            </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <LanguageSelector />
        <Button
          variant="ghost"
          size="icon"
          className="h-12 w-12"
          onClick={onSettingsToggle}
        >
          <Settings className="h-8 w-8" />
          <span className="sr-only">Open Settings</span>
        </Button>
      </div>
    </div>
  );
}
