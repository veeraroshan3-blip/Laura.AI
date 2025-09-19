'use client';

import { useChat } from '@/hooks/use-chat';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Plus, Search } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import type { AllConversations } from '@/lib/types';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';

interface HistorySidebarProps {
  isSheet?: boolean;
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
}

function HistoryContent() {
  const { allConversations, currentChatId, loadChat, startNewChat, searchHistory } = useChat();
  const [searchQuery, setSearchQuery] = useState('');

  const handleNewChat = () => {
    startNewChat();
    // Assuming onOpenChange is passed for sheet to close it
    const props = (HistorySidebar as any).props as HistorySidebarProps;
    if (props.isSheet && props.onOpenChange) {
      props.onOpenChange(false);
    }
  }

  const displayedConversations = searchHistory(searchQuery);
  const sortedChatIds = Object.keys(displayedConversations).sort((a, b) => parseInt(b.split('_')[1]) - parseInt(a.split('_')[1]));

  return (
    <div className="p-4 flex flex-col h-full bg-transparent">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">History</h2>
      </div>
      <Button onClick={handleNewChat} className="mb-4">
        <Plus className="mr-2 h-5 w-5" />
        New Chat
      </Button>
      <div className="relative mb-4">
        <Search className="absolute left-2.5 top-2.5 h-5 w-5 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search history..."
          className="pl-9"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>
      <ScrollArea className="flex-grow">
        <div className="flex flex-col gap-2 pr-2">
            {sortedChatIds.map((chatId) => {
                const conversation = displayedConversations[chatId];
                if (!conversation) return null;
                const firstUserMessage = conversation.find(msg => msg.sender === 'user' && msg.content.text);
                const title = firstUserMessage ? firstUserMessage.content.text : "New Chat";
                return (
                    <button
                    key={chatId}
                    onClick={() => loadChat(chatId)}
                    className={cn(
                        'w-full text-left p-2 rounded-lg truncate text-sm transition-colors',
                        chatId === currentChatId
                        ? 'bg-muted text-foreground'
                        : 'hover:bg-muted/50'
                    )}
                    >
                    {title}
                    </button>
                );
            })}
        </div>
      </ScrollArea>
    </div>
  );
}

export default function HistorySidebar({
  isSheet = false,
  isOpen,
  onOpenChange,
}: HistorySidebarProps) {
  if (isSheet) {
    return (
      <Sheet open={isOpen} onOpenChange={onOpenChange}>
        <SheetContent side="left" className="p-0 w-72 sm:w-80 bg-black/40 backdrop-blur-lg border-r-white/20">
          <SheetHeader>
            <SheetTitle>
              <VisuallyHidden>Chat History</VisuallyHidden>
            </SheetTitle>
          </SheetHeader>
          <HistoryContent />
        </SheetContent>
      </Sheet>
    );
  }

  return <HistoryContent />;
}

// Pass props to the inner component for sheet specific logic
(HistorySidebar as any).props = {} as HistorySidebarProps;
