'use client';

import {
  createContext,
  ReactNode,
  useCallback,
  useEffect,
  useState,
} from 'react';
import type {
  AllConversations,
  ChatContextType,
  Conversation,
  FileData,
  Message,
} from '@/lib/types';
import {
  editImage,
  getSuggestions,
  handleImageGeneration,
  handleQuery,
  handleSummarize,
  handleTranslation as translateTextAction,
  TranslateTextInput,
} from '@/lib/actions';
import { fileToDataURL } from '@/lib/file-utils';
import { useToast } from '@/hooks/use-toast';

export const ChatContext = createContext<ChatContextType | null>(null);

const IMAGE_GENERATION_KEYWORDS = [
  'draw',
  'generate',
  'create an image',
  'show me a picture of',
  'make a picture of',
];

export function ChatProvider({ children }: { children: ReactNode }) {
  const [allConversations, setAllConversations] = useState<AllConversations>(
    {}
  );
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [editModalState, setEditModalState] = useState({
    isOpen: false,
    imageDataUrl: null as string | null,
  });
  const [sourceLanguage, setSourceLanguage] = useState<string>('English');
  const [targetLanguage, setTargetLanguage] = useState<string>('English');
  const { toast } = useToast();

  const saveToLocalStorage = (
    conversations: AllConversations,
    chatId: string | null
  ) => {
    try {
      // Create a version of conversations with image data stripped out
      const conversationsForStorage: AllConversations = {};
      for (const id in conversations) {
        conversationsForStorage[id] = conversations[id].map((message) => {
          const newMessage = { ...message, content: { ...message.content } };
          if (newMessage.content.file) {
            newMessage.content.file = { ...newMessage.content.file, dataUrl: '' };
          }
          if (newMessage.content.imageUrl) {
            newMessage.content.imageUrl = undefined;
          }
          if (newMessage.content.originalUserImage) {
            newMessage.content.originalUserImage = { ...newMessage.content.originalUserImage, dataUrl: ''};
          }
          return newMessage;
        });
      }

      localStorage.setItem('lauraAllConversations', JSON.stringify(conversationsForStorage));
      if (chatId) {
        localStorage.setItem('lauraCurrentChatId', chatId);
      }
    } catch (error) {
      console.error('Failed to save to localStorage:', error);
      toast({
        variant: 'destructive',
        title: 'Storage Error',
        description: 'Could not save chat history. Storage might be full.',
      });
    }
  };

  const addMessageToCurrentChat = useCallback(
    (message: Message) => {
      if (!currentChatId) return;

      setAllConversations(prev => {
        const updatedConversations = { ...prev };
        const currentConversation = updatedConversations[currentChatId]
          ? [...updatedConversations[currentChatId], message]
          : [message];
        updatedConversations[currentChatId] = currentConversation;
        saveToLocalStorage(updatedConversations, currentChatId);
        return updatedConversations;
      });
    },
    [currentChatId]
  );
  
  const startNewChat = useCallback(() => {
    const newChatId = `chat_${Date.now()}`;
    const welcomeMessage: Message = {
      id: `msg_${Date.now()}`,
      sender: 'ai',
      content: { text: "Hi there! I'm LAURA. How can I help you today?" },
    };
    const newConversations = { ...allConversations, [newChatId]: [welcomeMessage] };
    setAllConversations(newConversations);
    setCurrentChatId(newChatId);
    saveToLocalStorage(newConversations, newChatId);
  }, [allConversations]);


  useEffect(() => {
    try {
      const savedChats = localStorage.getItem('lauraAllConversations');
      const savedChatId = localStorage.getItem('lauraCurrentChatId');
      const loadedConversations = savedChats ? JSON.parse(savedChats) : {};

      if (Object.keys(loadedConversations).length > 0 && savedChatId && loadedConversations[savedChatId]) {
        setAllConversations(loadedConversations);
        setCurrentChatId(savedChatId);
      } else {
        startNewChat();
      }
    } catch (error) {
      console.error('Failed to load from localStorage:', error);
      startNewChat();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run only on mount

  const loadChat = (chatId: string) => {
    if (allConversations[chatId]) {
      setCurrentChatId(chatId);
      saveToLocalStorage(allConversations, chatId);
    }
  };

  const sendMessage = async (text: string, file?: File) => {
    if ((!text || text.trim() === '') && !file) return;
    if (!currentChatId) {
      // This case should ideally not happen if startNewChat is called on load
      startNewChat();
      // Need to defer the rest of the send logic to ensure state is updated.
      // A simple but effective way is a short timeout.
      setTimeout(() => sendMessage(text, file), 50);
      return;
    }

    const userMessageId = `msg_${Date.now()}`;
    let fileData: FileData | undefined = undefined;
    if (file) {
      fileData = {
        name: file.name,
        type: file.type,
        dataUrl: await fileToDataURL(file),
      };
    }

    addMessageToCurrentChat({
      id: userMessageId,
      sender: 'user',
      content: { text, file: fileData },
    });

    setIsTyping(true);

    try {
      const isImageRequest = IMAGE_GENERATION_KEYWORDS.some(keyword =>
        text.toLowerCase().includes(keyword)
      );

      let aiResponseText: string | null = null;
      let aiResponseImageUrl: string | null = null;
      let originalUserImage: FileData | undefined = undefined;

      if (isImageRequest && !file) {
        aiResponseImageUrl = await handleImageGeneration({ prompt: text });
      } else {
        aiResponseText = await handleQuery(text, fileData?.dataUrl ?? null);
        if (fileData) {
            originalUserImage = fileData;
        }
      }

      if (aiResponseText && sourceLanguage !== targetLanguage) {
        aiResponseText = await translateTextAction({
          text: aiResponseText,
          targetLanguage: targetLanguage,
        });
      }

      const aiMessageId = `msg_${Date.now() + 1}`;
      const suggestions = aiResponseText ? await getSuggestions(aiResponseText) : [];

      addMessageToCurrentChat({
        id: aiMessageId,
        sender: 'ai',
        content: {
          text: aiResponseText ?? undefined,
          imageUrl: aiResponseImageUrl ?? undefined,
          suggestions: suggestions,
          originalUserImage: originalUserImage,
        },
      });
    } catch (error) {
      console.error('Failed to get AI response:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description:
          'Sorry, I encountered an error. Please try again.',
      });
       addMessageToCurrentChat({
        id: `err_${Date.now()}`,
        sender: 'ai',
        content: { text: "Sorry, I couldn't process your request. Please check the console for details." },
      });
    } finally {
      setIsTyping(false);
    }
  };

  const summarizeCurrentChat = async () => {
    if (!currentChatId || !allConversations[currentChatId]) return;
    const conversation = allConversations[currentChatId];

    const conversationText = conversation
      .map(msg => `${msg.sender === 'user' ? 'User' : 'LAURA'}: ${msg.content.text || '(Sent an image)'}`)
      .join('\n');

    if (conversationText.length < 100) {
      toast({
        title: 'Conversation too short',
        description: 'There is not enough text to summarize.',
      });
      return;
    }

    setIsTyping(true);
    try {
      const summary = await handleSummarize({ conversationText });
      addMessageToCurrentChat({
        id: `summary_${Date.now()}`,
        sender: 'ai',
        content: { text: `**Conversation Summary:**\n${summary}`, isSummary: true },
      });
    } catch (error) {
       console.error('Failed to summarize:', error);
       toast({
        variant: 'destructive',
        title: 'Summarization Failed',
        description: 'Could not generate a summary for this conversation.',
      });
    } finally {
        setIsTyping(false);
    }
  };

  const clearAllHistory = () => {
    setAllConversations({});
    setCurrentChatId(null);
    localStorage.removeItem('lauraAllConversations');
    localStorage.removeItem('lauraCurrentChatId');
    startNewChat();
  };
  
  const searchHistory = (query: string): AllConversations => {
      if (!query) return allConversations;
      const filtered: AllConversations = {};
      for (const chatId in allConversations) {
        const conversation = allConversations[chatId];
        const firstUserMessage = conversation.find(msg => msg.sender === 'user' && msg.content.text);
        const title = firstUserMessage ? firstUserMessage.content.text : "New Chat";
        if (title.toLowerCase().includes(query.toLowerCase())) {
          filtered[chatId] = conversation;
        }
      }
      return filtered;
  }
  
  const handleImageEdit = async (prompt: string) => {
    if (!prompt || !editModalState.imageDataUrl) return;

    const originalImageDataUrl = editModalState.imageDataUrl;
    setEditModalState({ isOpen: false, imageDataUrl: null });
    setIsTyping(true);

    try {
        const editedImageUrl = await editImage({
            photoDataUri: originalImageDataUrl,
            description: prompt,
        });

        addMessageToCurrentChat({
            id: `edit_${Date.now()}`,
            sender: 'ai',
            content: {
                text: `Here's the edited image based on your request: "${prompt}"`,
                imageUrl: editedImageUrl,
            }
        });

    } catch (error) {
        console.error('Failed to edit image:', error);
        toast({
            variant: 'destructive',
            title: 'Image Edit Failed',
            description: 'Could not edit the image as requested.',
        });
    } finally {
        setIsTyping(false);
    }
  }
  
  const handleTranslation = async (input: TranslateTextInput): Promise<string> => {
    return await translateTextAction(input);
  }

  const translateMessage = async (messageId: string, text: string) => {
    if (!currentChatId) return;

    try {
      const translatedText = await handleTranslation({
        text,
        targetLanguage,
      });

      setAllConversations(prev => {
        const updatedConversations = { ...prev };
        const conversation = updatedConversations[currentChatId];
        if (!conversation) return prev;

        const messageIndex = conversation.findIndex(m => m.id === messageId);
        if (messageIndex === -1) return prev;

        const updatedMessage = {
          ...conversation[messageIndex],
          content: {
            ...conversation[messageIndex].content,
            text: translatedText,
          },
        };

        const newConversation = [...conversation];
        newConversation[messageIndex] = updatedMessage;
        updatedConversations[currentChatId] = newConversation;

        saveToLocalStorage(updatedConversations, currentChatId);
        return updatedConversations;
      });
    } catch (error) {
      console.error('Failed to translate message:', error);
      toast({
        variant: 'destructive',
        title: 'Translation Failed',
        description: 'Could not translate the message.',
      });
    }
  };


  const value: ChatContextType = {
    allConversations,
    currentChatId,
    isTyping,
    editModalState,
    sourceLanguage,
    targetLanguage,
    startNewChat,
    loadChat,
    sendMessage,
    summarizeCurrentChat,
    clearAllHistory,
    searchHistory,
    setEditModalState,
    handleImageEdit,
    setSourceLanguage,
    setTargetLanguage,
    translateMessage,
    handleTranslation,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}
