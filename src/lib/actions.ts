'use server';

import {
  generateImageFromText,
  GenerateImageFromTextInput,
} from '@/ai/flows/generate-image-from-text';
import {
  summarizeConversation,
  SummarizeConversationInput,
} from '@/ai/flows/summarize-conversation';
import { textToSpeech as textToSpeechFlow } from '@/ai/flows/text-to-speech';
import {
  analyzeAndAnswerImage,
  AnalyzeAndAnswerImageInput,
} from '@/ai/flows/analyze-and-answer-image';
import { editImage as editImageFlow, EditImageInput } from '@/ai/flows/edit-image';
import {
  translateText,
  TranslateTextInput,
} from '@/ai/flows/translate-text';

// A simple text-only generation flow using the base model
import { ai } from '@/ai/genkit';
import { z } from 'zod';

const TextGenerationInputSchema = z.object({
  prompt: z.string(),
});
const TextGenerationOutputSchema = z.string();

const textGenerationFlow = ai.defineFlow(
  {
    name: 'textGenerationFlow',
    inputSchema: TextGenerationInputSchema,
    outputSchema: TextGenerationOutputSchema,
  },
  async ({ prompt }) => {
    const llmResponse = await ai.generate({
      prompt,
      model: 'googleai/gemini-2.5-flash',
    });
    return llmResponse.text;
  }
);


export async function handleQuery(
  prompt: string,
  fileDataUri: string | null
): Promise<string> {
  if (fileDataUri) {
    const input: AnalyzeAndAnswerImageInput = {
      photoDataUri: fileDataUri,
      question: prompt || "Describe this image in detail.",
    };
    const { answer } = await analyzeAndAnswerImage(input);
    return answer;
  }
  const result = await textGenerationFlow({ prompt });
  return result;
}

export async function handleImageGeneration(
  input: GenerateImageFromTextInput
): Promise<string> {
  const { image } = await generateImageFromText(input);
  return image;
}

export async function handleSummarize(
  input: SummarizeConversationInput
): Promise<string> {
  const { summary } = await summarizeConversation(input);
  return summary;
}

export async function getSuggestions(lastResponse: string): Promise<string[]> {
  const prompt = `Based on the following AI response, suggest exactly three short, relevant, and distinct follow-up questions a user might ask. Format them as a simple list separated by newlines, with no extra text or numbering. For example:\nSuggestion 1\nSuggestion 2\nSuggestion 3\n\nAI Response: "${lastResponse}"`;
  const result = await textGenerationFlow({ prompt });
  return result.split('\n').filter(s => s.trim() !== '');
}

export async function editImage(input: EditImageInput): Promise<string> {
    const { editedPhotoDataUri } = await editImageFlow(input);
    return editedPhotoDataUri;
}

export async function textToSpeech(text: string): Promise<string> {
    const { media } = await textToSpeechFlow(text);
    return media;
}

export async function handleTranslation(input: TranslateTextInput): Promise<string> {
  const { translatedText } = await translateText(input);
  return translatedText;
}
