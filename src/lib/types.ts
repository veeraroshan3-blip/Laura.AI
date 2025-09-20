import type { TranslateTextInput } from "@/ai/flows/translate-text";

export interface FileData {
  name: string;
  type: string;
  dataUrl: string;
}

export interface MessageContent {
  text?: string;
  imageUrl?: string;
  file?: FileData;
  suggestions?: string[];
  originalUserImage?: FileData; // For the 'Edit this Image' feature
  isSummary?: boolean;
}

export interface Message {
  id: string;
  sender: 'user' | 'ai';
  content: MessageContent;
}

export type Conversation = Message[];

export interface AllConversations {
  [chatId: string]: Conversation;
}

export interface ChatState {
  allConversations: AllConversations;
  currentChatId: string | null;
  isTyping: boolean;
  editModalState: {
    isOpen: boolean;
    imageDataUrl: string | null;
  };
  sourceLanguage: string;
  targetLanguage: string;
}

export interface ChatActions {
  startNewChat: () => void;
  loadChat: (chatId: string) => void;
  sendMessage: (text: string, file?: File) => Promise<void>;
  summarizeCurrentChat: () => void;
  clearAllHistory: () => void;
  searchHistory: (query: string) => AllConversations;
  setEditModalState: (state: { isOpen: boolean; imageDataUrl: string | null }) => void;
  handleImageEdit: (prompt: string) => Promise<void>;
  setSourceLanguage: (language: string) => void;
  setTargetLanguage: (language: string) => void;
  translateMessage: (messageId: string, text: string) => Promise<void>;
  handleTranslation: (input: TranslateTextInput) => Promise<string>;
}

export interface ChatContextType extends ChatState, ChatActions {}
