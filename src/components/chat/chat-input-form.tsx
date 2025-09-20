'use client';

import { useState, useRef, ChangeEvent, FormEvent } from 'react';
import { Paperclip, Send, Languages } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useChat } from '@/hooks/use-chat';
import FilePreview from './file-preview';
import { useToast } from '@/hooks/use-toast';

export default function ChatInputForm() {
  const { sendMessage, isTyping, handleTranslation, targetLanguage, sourceLanguage } = useChat();
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (isTyping || (!text.trim() && !file)) return;
    sendMessage(text, file ?? undefined);
    setText('');
    handleRemoveFile();
  };
  
  const onTranslate = async () => {
    if (!text.trim() || isTranslating) return;

    setIsTranslating(true);
    try {
        const translatedText = await handleTranslation({ text, targetLanguage });
        setText(translatedText);
        toast({
            title: 'Text Translated',
            description: `Message translated to ${targetLanguage}.`,
        });
    } catch(e) {
        toast({
            variant: 'destructive',
            title: 'Translation Failed',
            description: 'Could not translate the text. Please try again.',
        });
    } finally {
        setIsTranslating(false);
    }
  }

  const showTranslateButton = sourceLanguage !== targetLanguage && text.trim().length > 0;

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-2">
      {file && <FilePreview file={file} onRemove={handleRemoveFile} />}

      <div className="relative flex items-end gap-2">
        <div className="glowing-border absolute inset-0 bg-black/30 rounded-lg backdrop-blur-sm border z-0"></div>
        <div className="relative z-10 flex items-end gap-2 w-full">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="shrink-0"
            onClick={() => fileInputRef.current?.click()}
          >
            <Paperclip className="h-6 w-6" />
            <span className="sr-only">Attach file</span>
          </Button>
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*"
            onChange={handleFileChange}
          />
          <div className="flex-grow flex items-end">
            <Textarea
              placeholder="Ask LAURA a question..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  handleSubmit(e);
                }
              }}
              rows={1}
              className="flex-grow resize-none max-h-36 bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
            />
            <div className="flex items-center">
                {showTranslateButton && (
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={onTranslate}
                        disabled={isTranslating || isTyping}
                    >
                        <Languages className="mr-2"/>
                        Translate
                    </Button>
                )}
              <Button
                type="submit"
                disabled={isTyping || isTranslating || (!text.trim() && !file)}
              >
                Send
              </Button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
