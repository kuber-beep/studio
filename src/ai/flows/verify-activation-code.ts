
'use server';
/**
 * @fileOverview A simple flow to verify the user activation code.
 *
 * - verifyActivationCode - A function that handles the activation code verification.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const CORRECT_ACTIVATION_CODE = "937104";

const VerifyActivationCodeInputSchema = z.string().describe("The activation code to verify.");
type VerifyActivationCodeInput = z.infer<typeof VerifyActivationCodeInputSchema>;

const VerifyActivationCodeOutputSchema = z.boolean().describe("Whether the activation code is valid.");
type VerifyActivationCodeOutput = z.infer<typeof VerifyActivationCodeOutputSchema>;

export async function verifyActivationCode(code: VerifyActivationCodeInput): Promise<VerifyActivationCodeOutput> {
    return verifyActivationCodeFlow(code);
}

const verifyActivationCodeFlow = ai.defineFlow(
    {
        name: 'verifyActivationCodeFlow',
        inputSchema: VerifyActivationCodeInputSchema,
        outputSchema: VerifyActivationCodeOutputSchema,
    },
    async (input) => {
        return input === CORRECT_ACTIVATION_CODE;
    }
);
