'use client';

import { useChat } from '@/hooks/use-chat';
import { ScrollArea } from '@/components/ui/scroll-area';
import MessageBubble from './message-bubble';
import TypingIndicator from './typing-indicator';
import { useEffect, useRef } from 'react';
import Image from 'next/image';

export default function MessageList() {
  const { allConversations, currentChatId, isTyping } = useChat();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  
  const conversation = currentChatId ? allConversations[currentChatId] : [];

  useEffect(() => {
    if (scrollAreaRef.current) {
        const viewport = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]');
        if (viewport) {
            viewport.scrollTo({ top: viewport.scrollHeight, behavior: 'smooth' });
        }
    }
  }, [conversation, isTyping]);

  if (!conversation || conversation.length === 0) {
    return (
        <div className="flex-grow flex flex-col items-center justify-center text-center">
            <div className="w-24 h-24 relative mb-4">
              <div className="absolute inset-0 bg-primary rounded-full opacity-20 animate-pulse"></div>
              <div className="absolute inset-2 bg-primary rounded-full opacity-30 animate-pulse delay-200"></div>
              <div className="absolute inset-4 flex items-center justify-center bg-primary text-primary-foreground rounded-full text-4xl font-bold"
                style={{
                    textShadow: '0 0 5px hsl(var(--primary-foreground)), 0 0 10px hsl(var(--primary-foreground))'
                }}
              >
                L
              </div>
            </div>
            <h2 className="text-2xl font-bold text-foreground">How can I help you today?</h2>
        </div>
    );
  }

  return (
    <ScrollArea className="flex-grow mb-4" ref={scrollAreaRef}>
      <div className="p-4 space-y-6">
        {conversation.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
        {isTyping && <TypingIndicator />}
      </div>
    </ScrollArea>
  );
}
