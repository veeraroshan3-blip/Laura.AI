'use server';
/**
 * @fileOverview Implements a Genkit flow to analyze an image and answer questions about it.
 *
 * - analyzeAndAnswerImage - An async function that takes an image and a question, analyzes the image, and returns an answer to the question.
 * - AnalyzeAndAnswerImageInput - The input type for the analyzeAndAnswerImage function.
 * - AnalyzeAndAnswerImageOutput - The return type for the analyzeAndAnswerImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeAndAnswerImageInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of the object, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  question: z.string().describe('The question to answer about the image.'),
});
export type AnalyzeAndAnswerImageInput = z.infer<
  typeof AnalyzeAndAnswerImageInputSchema
>;

const AnalyzeAndAnswerImageOutputSchema = z.object({
  answer: z.string().describe('The answer to the question about the image.'),
});
export type AnalyzeAndAnswerImageOutput = z.infer<
  typeof AnalyzeAndAnswerImageOutputSchema
>;

export async function analyzeAndAnswerImage(
  input: AnalyzeAndAnswerImageInput
): Promise<AnalyzeAndAnswerImageOutput> {
  return analyzeAndAnswerImageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeAndAnswerImagePrompt',
  input: {schema: AnalyzeAndAnswerImageInputSchema},
  output: {schema: AnalyzeAndAnswerImageOutputSchema},
  prompt: `You are an expert AI assistant, skilled at understanding images and answering questions about them.

  A user will provide you with an image and a question about that image.

  You must answer the question to the best of your ability, using only the information present in the image.

  When describing an image, format your response in a structured and organized way. Use headings, subheadings, and bullet points with icons/symbols to make the information clear and attractive.

  For example:
  **🖼️ Image Overview**
  *   **Main Subject:** A detailed description.
  *   **Background:** What's happening in the background.

  **🎨 Color & Style**
  *   **Dominant Colors:** List the main colors.
  *   **Artistic Style:** e.g., Photorealistic, Cartoon, Watercolor.


  Here is the question: {{{question}}}

  Here is the image: {{media url=photoDataUri}}
  `,
});

const analyzeAndAnswerImageFlow = ai.defineFlow(
  {
    name: 'analyzeAndAnswerImageFlow',
    inputSchema: AnalyzeAndAnswerImageInputSchema,
    outputSchema: AnalyzeAndAnswerImageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
