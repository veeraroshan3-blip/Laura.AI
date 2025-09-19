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
             <div className="relative mb-4 animate-pulse" style={{ animationDuration: '3s' }}>
              <h1 className="font-headline text-7xl md:text-8xl text-primary opacity-20"
                style={{
                  textShadow: '0 0 10px hsl(var(--primary) / 0.5), 0 0 20px hsl(var(--primary) / 0.3)'
                }}
              >
                LAURA
              </h1>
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
