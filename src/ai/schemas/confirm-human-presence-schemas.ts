/**
 * @fileOverview Schemas for the confirm human presence flow.
 * 
 * - AnalyzeSensorDataInputSchema - The Zod schema for the input.
 * - AnalyzeSensorDataInput - The TypeScript type for the input.
 * - AnalyzeSensorDataOutputSchema - The Zod schema for the output.
 * - AnalyzeSensorDataOutput - The TypeScript type for the output.
 */

import {z} from 'genkit';

export const AnalyzeSensorDataInputSchema = z.object({
  thermalHotspot: z
    .object({
      x: z.number().describe('X coordinate of the thermal hotspot.'),
      y: z.number().describe('Y coordinate of the thermal hotspot.'),
      temperature: z.number().describe('Temperature of the hotspot in Celsius.'),
    })
    .optional()
    .describe('Thermal hotspot data.'),
  gprAnomaly: z
    .object({
      x: z.number().describe('X coordinate of the GPR anomaly.'),
      y: z.number().describe('Y coordinate of the GPR anomaly.'),
      depth: z.number().describe('Depth of the GPR reflection below the surface.'),
    })
    .optional()
    .describe('GPR anomaly data.'),
  motionDetection: z
    .object({
      x: z.number().describe('X coordinate of the motion detection signal.'),
      y: z.number().describe('Y coordinate of the motion detection signal.'),
      strength: z.number().describe('Strength of the motion detection signal.'),
    })
    .optional()
    .describe('Motion detection data.'),
  dielectricPermittivity: z
    .number()
    .default(5) // Default value for wet soil
    .describe(
      'Estimated dielectric permittivity of the landslide material (e.g., wet soil, rock, or dry dirt).'
    ),
});
export type AnalyzeSensorDataInput = z.infer<
  typeof AnalyzeSensorDataInputSchema
>;

export const AnalyzeSensorDataOutputSchema = z.object({
  presenceType: z.enum(['human', 'animal', 'none']).describe('The type of presence detected (human, animal, or none).'),
  confidenceScore: z
    .number()
    .describe('Confidence score (0-1) indicating the certainty of the presence.'),
  estimatedDepth: z
    .number()
    .optional()
    .describe('Estimated depth of the survivor (in meters).'),
  surfaceCoordinates: z
    .object({
      x: z.number().describe('X coordinate of the surface location.'),
      y: z.number().describe('Y coordinate of the surface location.'),
    })
    .optional()
    .describe('Surface coordinates for excavation.'),
  reasoning: z.string().describe('Explanation of the AI reasoning process.'),
  temperature: z.number().optional().describe('Estimated body temperature of the target in Celsius.'),
  heartRate: z.number().optional().describe('Estimated heart rate of the target in beats per minute.'),
  oxygenLevel: z.number().optional().describe('Estimated blood oxygen saturation level (SpO2) of the target in percentage.'),
  safetyStatus: z.enum(['stable', 'unstable', 'critical', 'unknown']).describe('Estimated safety status of the target.'),
});
export type AnalyzeSensorDataOutput = z.infer<
  typeof AnalyzeSensorDataOutputSchema
>;
