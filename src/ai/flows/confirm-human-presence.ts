'use server';

/**
 * @fileOverview A flow to confirm human presence based on thermal, GPR, and motion data.
 *
 * - confirmHumanPresence - A function that confirms human presence using sensor data.
 * - ConfirmHumanPresenceInput - The input type for the confirmHumanPresence function.
 * - ConfirmHumanPresenceOutput - The return type for the confirmHumanPresence function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ConfirmHumanPresenceInputSchema = z.object({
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
export type ConfirmHumanPresenceInput = z.infer<
  typeof ConfirmHumanPresenceInputSchema
>;

const ConfirmHumanPresenceOutputSchema = z.object({
  isHumanPresent: z.boolean().describe('Whether a human presence is confirmed.'),
  confidenceScore: z
    .number()
    .describe('Confidence score (0-1) indicating the certainty of human presence.'),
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
});
export type ConfirmHumanPresenceOutput = z.infer<
  typeof ConfirmHumanPresenceOutputSchema
>;

export async function confirmHumanPresence(
  input: ConfirmHumanPresenceInput
): Promise<ConfirmHumanPresenceOutput> {
  return confirmHumanPresenceFlow(input);
}

const confirmHumanPresencePrompt = ai.definePrompt({
  name: 'confirmHumanPresencePrompt',
  input: {schema: ConfirmHumanPresenceInputSchema},
  output: {schema: ConfirmHumanPresenceOutputSchema},
  prompt: `You are an AI expert in search and rescue operations, specializing in confirming human presence under landslide debris using sensor data.

  You will receive data from thermal, GPR, and motion sensors. Your task is to determine if a human is likely present and, if so, provide an estimated depth and confidence score.

  Here's how you should process the data:

  1.  **3-Point Validation:**
      *   A **CONFIRMED HIT** occurs only when validated by two or more co-located sensors.
      *   Primary Match: Thermal Hotspot (temperature > 30°C) at coordinates (X, Y).
      *   Secondary Match: A GPR Anomaly directly beneath the thermal hotspot (X, Y), suggesting a buried object.  Take into account the dielectric permittivity: {{{dielectricPermittivity}}}
      *   Tertiary Match: A Micro-Motion Detection signal originating from the same (X, Y) area (strongest indicator).

  2.  **Automated Subsurface Target Calculation:**
      *   When the 3-Point Validation is met, calculate the estimated depth of the survivor (ΔZ):
          *   ΔZ = Zsurface - ZGPR_reflection
          *   Since you don't have Zsurface and ZGPR_reflection directly, you will estimate deltaZ based on the gprAnomaly.depth

  3.  **Output:**
      *   Provide a confidenceScore (0-1) based on the number of matching sensors and the strength of their signals.  Motion detection is the strongest indicator.
      *   If human presence is confirmed, provide estimatedDepth and surfaceCoordinates for excavation.
      *   Include a reasoning explaining your decision-making process.

  Here's the sensor data:
  Thermal Hotspot: {{#if thermalHotspot}} X: {{thermalHotspot.x}}, Y: {{thermalHotspot.y}}, Temperature: {{thermalHotspot.temperature}}°C {{else}} None {{/if}}
GPR Anomaly: {{#if gprAnomaly}} X: {{gprAnomaly.x}}, Y: {{gprAnomaly.y}}, Depth: {{gprAnomaly.depth}} meters {{else}} None {{/if}}
  Motion Detection: {{#if motionDetection}} X: {{motionDetection.x}}, Y: {{motionDetection.y}}, Strength: {{motionDetection.strength}} {{else}} None {{/if}}

  Based on this information, is a human present? What is your confidence score, estimated depth (if applicable), and reasoning?
  `,
});

const confirmHumanPresenceFlow = ai.defineFlow(
  {
    name: 'confirmHumanPresenceFlow',
    inputSchema: ConfirmHumanPresenceInputSchema,
    outputSchema: ConfirmHumanPresenceOutputSchema,
  },
  async input => {
    const {output} = await confirmHumanPresencePrompt(input);
    return output!;
  }
);
