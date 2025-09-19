'use client';

import { Button } from '@/components/ui/button';
import { Menu, Settings } from 'lucide-react';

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
          className="lg:hidden"
          onClick={onHistoryToggle}
        >
          <Menu className="h-7 w-7" />
          <span className="sr-only">Open History</span>
        </Button>
        <h1 className="text-5xl font-['Major_Mono_Display'] text-foreground" style={{
            textShadow: '0 0 5px hsl(var(--primary)), 0 0 10px hsl(var(--primary)), 0 0 20px hsl(var(--primary))'
        }}>LAURA</h1>
      </div>

      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden h-12 w-12"
        onClick={onSettingsToggle}
      >
        <Settings className="h-7 w-7" />
        <span className="sr-only">Open Settings</span>
      </Button>
    </div>
  );
}
