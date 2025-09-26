'use server';

import { confirmHumanPresence, ConfirmHumanPresenceInput } from '@/ai/flows/confirm-human-presence';

export async function runSignatureConfirmation(input: ConfirmHumanPresenceInput) {
    try {
        const result = await confirmHumanPresence(input);
        return { success: true, data: result };
    } catch (error) {
        console.error('Error in signature confirmation flow:', error);
        return { success: false, error: 'Failed to analyze sensor data.' };
    }
}
