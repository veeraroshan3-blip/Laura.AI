'use client';

import { Button } from '@/components/ui/button';
import { Languages, Menu, Settings } from 'lucide-react';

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
        <h1 className="text-2xl font-bold text-foreground" style={{ fontFamily: 'sans-serif' }}>LAURA</h1>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="h-12 w-12"
        >
          <Languages className="h-8 w-8" />
          <span className="sr-only">Language Translation</span>
        </Button>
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
