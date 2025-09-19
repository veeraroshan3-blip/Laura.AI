'use client';

import { useState, useRef, ChangeEvent, FormEvent, useEffect, useMemo } from 'react';
import { Paperclip, Send, Languages, Mic, MicOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useChat } from '@/hooks/use-chat';
import FilePreview from './file-preview';
import { handleTranslation } from '@/lib/actions';
import { useDebounce } from '@/hooks/use-debounce';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

// SpeechRecognition setup
const SpeechRecognition =
  (typeof window !== 'undefined' && window.SpeechRecognition) ||
  (typeof window !== 'undefined' && (window as any).webkitSpeechRecognition);

export default function ChatInputForm() {
  const { sendMessage, isTyping, targetLanguage, sourceLanguage } = useChat();
  const [text, setText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const debouncedText = useDebounce(text, 500);

  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any | null>(null);
  const [isSpeechSupported, setIsSpeechSupported] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setIsSpeechSupported(!!SpeechRecognition);
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US'; // This could be made dynamic later

    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((result: any) => result[0])
        .map((result: any) => result.transcript)
        .join('');
      setText(transcript);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      let errorMessage = 'An unknown speech recognition error occurred.';
      if (event.error === 'network') {
        errorMessage = 'Network error. Please check your internet connection.';
      } else if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        errorMessage = 'Microphone access denied. Please allow microphone permissions in your browser settings.';
      }
      toast({
        variant: 'destructive',
        title: 'Speech Recognition Failed',
        description: errorMessage,
      });
      setIsListening(false);
    };
    
    recognitionRef.current = recognition;
  }, [toast]);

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
  
  const handleListen = () => {
    if (!isSpeechSupported) {
      toast({
        variant: 'destructive',
        title: 'Speech Recognition Not Supported',
        description: 'Your browser does not support the Web Speech API.',
      });
      return;
    }
    if (isListening) {
      recognitionRef.current?.stop();
      if(text.trim()) {
         handleSubmit(new Event('submit') as any, false);
      }
    } else {
      setText('');
      try {
        recognitionRef.current?.start();
      } catch (e: any) {
        toast({
            variant: 'destructive',
            title: 'Could not start listening',
            description: e.message,
        });
        setIsListening(false);
        return;
      }
    }
    setIsListening(!isListening);
  }

  const handleSubmit = (event: FormEvent, sendTranslated = false) => {
    event.preventDefault();
    if(isListening) {
        recognitionRef.current?.stop();
        setIsListening(false);
    }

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
        <div className="absolute inset-0 bg-black/30 rounded-lg backdrop-blur-sm border border-white/10 z-0"></div>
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
                placeholder={isListening ? "Listening..." : "Ask LAURA a question..."}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    handleSubmit(e, false);
                  }
                }}
                rows={1}
                className="flex-grow resize-none max-h-36 rounded-r-none bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                disabled={isListening}
              />
              <div className="flex items-center">
                {isSpeechSupported && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className={cn("h-10 w-10 rounded-l-none", isListening ? 'text-destructive animate-pulse' : 'text-primary')}
                        onClick={handleListen}
                    >
                        {isListening ? <Mic className="h-6 w-6"/> : <Mic className="h-6 w-6" />}
                        <span className="sr-only">{isListening ? 'Stop listening' : 'Start listening'}</span>
                    </Button>
                )}
                <Button
                    type="submit"
                    className="rounded-l-none"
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
