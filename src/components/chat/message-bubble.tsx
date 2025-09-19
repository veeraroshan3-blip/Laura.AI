'use client';

import Image from 'next/image';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useChat } from '@/hooks/use-chat';
import type { Message } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Sparkles, Volume2, Wand2 } from 'lucide-react';
import { memo } from 'react';

interface MessageBubbleProps {
  message: Message;
}

const formatResponse = (text: string) => {
  if (!text) return '';
  let formattedText = text
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  formattedText = formattedText.replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold">$1</strong>');
  
  const lines = formattedText.split('\n');
  let html = '';
  let inList = false;

  lines.forEach(line => {
    if (line.trim().startsWith('* ')) {
      if (!inList) {
        html += '<ul class="space-y-1">';
        inList = true;
      }
      html += `<li class="flex items-start"><span class="mr-2 mt-1.5">&#8226;</span><span>${line.substring(2)}</span></li>`;
    } else {
      if (inList) {
        html += '</ul>';
        inList = false;
      }
      html += line.trim() ? `<p>${line}</p>` : '';
    }
  });

  if (inList) html += '</ul>';
  return html;
};

function MessageBubble({ message }: MessageBubbleProps) {
  const { sender, content } = message;
  const isUser = sender === 'user';
  const { sendMessage, setEditModalState, playTextToSpeech } = useChat();

  const handleSuggestionClick = (suggestion: string) => {
    sendMessage(suggestion);
  };

  return (
    <div className={cn('flex items-start gap-3', isUser && 'justify-end')}>
      {!isUser && (
        <Avatar className="w-8 h-8 border">
          <AvatarImage src="/placeholder.svg" alt="L" />
          <AvatarFallback className="bg-primary text-primary-foreground text-lg font-bold">
            L
          </AvatarFallback>
        </Avatar>
      )}

      <div className="flex flex-col gap-2 max-w-sm md:max-w-md lg:max-w-lg">
        <div
          className={cn(
            'group relative rounded-xl p-3 text-sm shadow-lg backdrop-blur-sm border border-white/10',
            isUser
              ? 'bg-primary/80 text-primary-foreground'
              : 'bg-card'
          )}
        >
          {content.text && (
            <div
              className="prose prose-sm prose-invert max-w-none space-y-2 [&_p]:m-0"
              dangerouslySetInnerHTML={{ __html: formatResponse(content.text) }}
            />
          )}
          
          {(content.imageUrl || content.file?.dataUrl) && (
             <div className="mt-2 relative">
                <Image
                    src={content.imageUrl || content.file!.dataUrl}
                    alt={isUser ? "User Upload" : "Generated Image"}
                    width={400}
                    height={400}
                    className="rounded-lg object-contain max-w-full h-auto"
                />
             </div>
          )}

          {!isUser && content.text && !content.isSummary && (
            <Button
                variant="ghost"
                size="icon"
                className="absolute -bottom-3 -right-3 h-7 w-7 rounded-full opacity-0 group-hover:opacity-100 transition-opacity bg-accent hover:bg-accent/80"
                onClick={() => playTextToSpeech(content.text!)}
            >
                <Volume2 className="h-4 w-4 text-accent-foreground" />
            </Button>
          )}

        </div>
        
        {!isUser && (content.suggestions?.length || content.originalUserImage) && (
            <div className="flex flex-wrap gap-2">
                {content.suggestions?.slice(0, 3).map((suggestion, index) => (
                    <Button
                        key={index}
                        size="sm"
                        variant="outline"
                        className="rounded-full text-xs bg-black/20 border-white/20 hover:bg-white/10 backdrop-blur-sm transition-all duration-300 hover:border-golden hover:shadow-golden"
                        onClick={() => handleSuggestionClick(suggestion)}
                    >
                        <Sparkles className="h-3 w-3 mr-1.5 text-golden"/>
                        {suggestion}
                    </Button>
                ))}
                {content.originalUserImage && (
                    <Button
                        size="sm"
                        variant="outline"
                        className="rounded-full text-xs bg-accent/20 border-accent/50 hover:bg-accent/30"
                        onClick={() => setEditModalState({ isOpen: true, imageDataUrl: content.originalUserImage!.dataUrl })}
                    >
                        <Wand2 className="h-3 w-3 mr-1.5"/>
                        Edit this Image
                    </Button>
                )}
            </div>
        )}
      </div>
    </div>
  );
}

export default memo(MessageBubble);
