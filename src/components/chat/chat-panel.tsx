'use client';

import ChatHeader from './chat-header';
import MessageList from './message-list';
import ChatInputForm from './chat-input-form';
import { Button } from '@/components/ui/button';
import { Sparkles } from 'lucide-react';
import { useChat } from '@/hooks/use-chat';

interface ChatPanelProps {
  onHistoryToggle: () => void;
  onSettingsToggle: () => void;
}

export default function ChatPanel({
  onHistoryToggle,
  onSettingsToggle,
}: ChatPanelProps) {
  const { summarizeCurrentChat, currentChatId, allConversations } = useChat();
  const canSummarize = currentChatId && allConversations[currentChatId] && allConversations[currentChatId].length > 2;

  return (
    <div className="flex flex-col w-full h-full max-w-3xl mx-auto">
      <ChatHeader
        onHistoryToggle={onHistoryToggle}
        onSettingsToggle={onSettingsToggle}
      />
      
      {canSummarize && (
        <div className="w-full mb-2 text-right">
            <Button
                onClick={summarizeCurrentChat}
                size="sm"
                className="bg-primary/90 hover:bg-primary"
            >
                <Sparkles className="mr-2 h-5 w-5" />
                Summarize Conversation
            </Button>
        </div>
      )}

      <MessageList />
      <ChatInputForm />
    </div>
  );
}
