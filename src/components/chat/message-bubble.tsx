'use client';

import Image from 'next/image';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useChat } from '@/hooks/use-chat';
import type { Message } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Languages, Sparkles, Volume2, Wand2 } from 'lucide-react';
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
    const trimmedLine = line.trim();
    // Handle headings (e.g., **🖼️ Image Overview**)
    if (trimmedLine.startsWith('**') && trimmedLine.endsWith('**')) {
        if (inList) {
            html += '</ul>';
            inList = false;
        }
        html += `<h3 class="font-semibold text-base mt-3 mb-1.5">${trimmedLine.substring(2, trimmedLine.length - 2)}</h3>`;
    }
    // Handle subheadings (e.g., *   **Main Subject:**)
    else if (trimmedLine.startsWith('*   **') && trimmedLine.includes(':**')) {
        if (inList) {
            html += '</ul>';
            inList = false;
        }
        const content = trimmedLine.substring(3).replace(/\*\*/g, '');
        html += `<p class="font-medium">${content}</p>`;
    }
    // Handle bullet points
    else if (trimmedLine.startsWith('* ')) {
      if (!inList) {
        html += '<ul class="space-y-1 pl-4">';
        inList = true;
      }
      html += `<li class="flex items-start"><span class="mr-2 mt-1">&#8226;</span><span>${line.substring(2)}</span></li>`;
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
  const { id, sender, content } = message;
  const isUser = sender === 'user';
  const { sendMessage, setEditModalState, playTextToSpeech, translateMessage } = useChat();

  const handleSuggestionClick = (suggestion: string) => {
    sendMessage(suggestion);
  };
  
  const handleTranslateClick = () => {
    if(content.text) {
        translateMessage(id, content.text);
    }
  }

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
            'group relative rounded-xl p-3 text-sm shadow-lg backdrop-blur-sm border',
            isUser
              ? 'bg-primary/80 text-primary-foreground border-primary/50'
              : 'bg-card glowing-border'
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

          <div className="absolute -bottom-3 -right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {content.text && !content.isSummary && (
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-full bg-accent hover:bg-accent/80 transition-all duration-300 hover:shadow-golden"
                    onClick={() => playTextToSpeech(content.text!)}
                >
                    <Volume2 className="h-5 w-5 text-accent-foreground" />
                </Button>
            )}
            {content.text && (
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-full bg-secondary hover:bg-secondary/80"
                    onClick={handleTranslateClick}
                >
                    <Languages className="h-5 w-5 text-secondary-foreground" />
                </Button>
            )}
          </div>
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
                        <Sparkles className="h-4 w-4 mr-1.5 text-golden"/>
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
                        <Wand2 className="h-4 w-4 mr-1.5"/>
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
