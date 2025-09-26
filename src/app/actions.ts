'use server';

import { analyzeSensorData } from '@/ai/flows/confirm-human-presence';
import type { AnalyzeSensorDataInput } from '@/ai/schemas/confirm-human-presence-schemas';

export async function runSensorAnalysis(input: AnalyzeSensorDataInput) {
    try {
        const result = await analyzeSensorData(input);
        return { success: true, data: result };
    } catch (error) {
        console.error('Error in sensor analysis flow:', error);
        return { success: false, error: 'Failed to analyze sensor data.' };
    }
}
