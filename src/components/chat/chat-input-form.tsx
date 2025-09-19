'use client';

import { useState, useRef, ChangeEvent, FormEvent, useEffect, useMemo } from 'react';
import { Paperclip, Send, Mic, MicOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useChat } from '@/hooks/use-chat';
import FilePreview from './file-preview';
import { handleTranslation } from '@/lib/actions';
import { useDebounce } from '@/hooks/use-debounce';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function ChatInputForm() {
  const { sendMessage, isTyping, targetLanguage, sourceLanguage } = useChat();
  const [text, setText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const debouncedText = useDebounce(text, 500);
  const { toast } = useToast();

  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      const recognition = recognitionRef.current;
      
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setText(transcript);
        setIsListening(false);
      };

      recognition.onerror = (event: any) => {
        let errorMessage = 'An unknown speech recognition error occurred.';
        if (event.error === 'network') {
          errorMessage = 'Network error. Please check your internet connection.';
        } else if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          errorMessage = 'Microphone access denied. Please allow microphone access in your browser settings.';
        }
        toast({
            variant: 'destructive',
            title: 'Speech Recognition Error',
            description: errorMessage,
        });
        setIsListening(false);
      };

      recognition.onend = () => {
        if (isListening) {
            setIsListening(false);
        }
      };
    } else {
      console.warn("Speech recognition not supported in this browser.");
    }
  }, [toast, isListening]);

  const toggleListening = () => {
    if (!recognitionRef.current) {
        toast({
            variant: 'destructive',
            title: 'Unsupported Feature',
            description: 'Speech recognition is not supported in this browser.',
        });
        return;
    }
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };


  const showTranslation = useMemo(() => {
    return sourceLanguage !== targetLanguage;
  }, [sourceLanguage, targetLanguage]);

  useEffect(() => {
    if (debouncedText && showTranslation) {
      setIsTranslating(true);
      handleTranslation({ text: debouncedText, targetLanguage })
        .then(setTranslatedText)
        .catch(err => {
            console.error("Live translation failed:", err)
            setTranslatedText("Translation failed");
        })
        .finally(() => setIsTranslating(false));
    } else {
      setTranslatedText('');
    }
  }, [debouncedText, targetLanguage, showTranslation]);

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
  
  const handleSubmit = (event: FormEvent, sendTranslated = false) => {
    event.preventDefault();
    
    const messageToSend = sendTranslated ? translatedText : text;
    if (isTyping || (!messageToSend.trim() && !file)) return;
    
    sendMessage(messageToSend, file ?? undefined);
    setText('');
    setTranslatedText('');
    handleRemoveFile();
  };

  return (
    <form onSubmit={(e) => handleSubmit(e, false)} className="w-full space-y-2">
      {file && <FilePreview file={file} onRemove={handleRemoveFile} />}
      
      {showTranslation && text && (
        <div className="relative p-3 bg-black/20 border border-white/10 rounded-lg text-sm">
            <div className="absolute top-2 right-2 flex items-center gap-2">
                <span className="text-xs text-muted-foreground">{isTranslating ? 'Translating...' : `To ${targetLanguage}`}</span>
                <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-primary hover:bg-primary/20 hover:text-primary"
                    disabled={isTranslating || !translatedText}
                    onClick={(e) => handleSubmit(e, true)}
                >
                    <Send className="h-5 w-5" />
                    <span className="sr-only">Send Translated Text</span>
                </Button>
            </div>
            <p className="pr-24">{translatedText || '...'}</p>
        </div>
      )}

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
                    handleSubmit(e, false);
                  }
                }}
                rows={1}
                className="flex-grow resize-none max-h-36 bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
              />
              <div className="flex items-center">
                 <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className={cn(
                    "shrink-0 relative",
                    isListening && "text-primary"
                  )}
                  onClick={toggleListening}
                >
                  {isListening ? (
                    <>
                      <Mic className="h-6 w-6" />
                      <span className="absolute inset-0 flex items-center justify-center">
                          <span className="h-5 w-5 bg-primary/50 rounded-full animate-ping"></span>
                      </span>
                    </>
                  ) : (
                    <MicOff className="h-6 w-6 text-muted-foreground" />
                  )}
                  <span className="sr-only">{isListening ? 'Stop listening' : 'Start listening'}</span>
                </Button>
                <Button
                    type="submit"
                    disabled={isTyping || (!text.trim() && !file)}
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