
'use server';
/**
 * @fileOverview A simple flow to verify the user activation code.
 *
 * - verifyActivationCode - A function that handles the activation code verification.
 * - VerifyActivationCodeInputSchema - The input schema for the verification function.
 * - VerifyActivationCodeOutputSchema - The output schema for the verification function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const CORRECT_ACTIVATION_CODE = "273569";

export const VerifyActivationCodeInputSchema = z.string().describe("The activation code to verify.");
export type VerifyActivationCodeInput = z.infer<typeof VerifyActivationCodeInputSchema>;

export const VerifyActivationCodeOutputSchema = z.boolean().describe("Whether the activation code is valid.");
export type VerifyActivationCodeOutput = z.infer<typeof VerifyActivationCodeOutputSchema>;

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
