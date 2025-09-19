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
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={onHistoryToggle}
      >
        <Menu className="h-6 w-6" />
        <span className="sr-only">Open History</span>
      </Button>
      <div className="lg:hidden w-8"></div> {/* Spacer for mobile */}

      <h1 className="text-4xl font-extrabold text-foreground text-center" style={{
          textShadow: '0 0 5px hsl(var(--primary)), 0 0 10px hsl(var(--primary)), 0 0 20px hsl(var(--primary))'
      }}>LAURA</h1>

      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={onSettingsToggle}
      >
        <Settings className="h-6 w-6" />
        <span className="sr-only">Open Settings</span>
      </Button>
      <div className="lg:hidden w-8"></div> {/* Spacer for mobile */}
    </div>
  );
}
