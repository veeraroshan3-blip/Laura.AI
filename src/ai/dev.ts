import { config } from 'dotenv';
config();

import '@/ai/flows/analyze-and-answer-image.ts';
import '@/ai/flows/edit-image.ts';
import '@/ai/flows/generate-image-from-text.ts';
import '@/ai/flows/summarize-conversation.ts';
import '@/ai/flows/text-to-speech.ts';
import '@/ai/flows/translate-text.ts';
