'use server';

/**
 * @fileOverview A flow to confirm human or animal presence based on thermal, GPR, and motion data.
 *
 * - analyzeSensorData - A function that confirms presence using sensor data.
 */

import {ai} from '@/ai/genkit';
import {
  AnalyzeSensorDataInput,
  AnalyzeSensorDataInputSchema,
  AnalyzeSensorDataOutput,
  AnalyzeSensorDataOutputSchema,
} from '@/ai/schemas/confirm-human-presence-schemas';

export async function analyzeSensorData(
  input: AnalyzeSensorDataInput
): Promise<AnalyzeSensorDataOutput> {
  return analyzeSensorDataFlow(input);
}

const analyzeSensorDataPrompt = ai.definePrompt({
  name: 'analyzeSensorDataPrompt',
  input: {schema: AnalyzeSensorDataInputSchema},
  output: {schema: AnalyzeSensorDataOutputSchema},
  prompt: `You are an AI expert in search and rescue operations, specializing in detecting human or animal presence under landslide debris using sensor data.

  You will receive data from thermal, GPR, and motion sensors. Your task is to determine if a human or animal is likely present and, if so, provide an estimated depth and confidence score.

  Here's how you should process the data:

  1.  **3-Point Validation:**
      *   A **CONFIRMED HIT** occurs only when validated by two or more co-located sensors.
      *   Primary Match: Thermal Hotspot (temperature > 30°C for humans, can be lower for animals) at coordinates (X, Y).
      *   Secondary Match: A GPR Anomaly directly beneath the thermal hotspot (X, Y), suggesting a buried object. Take into account the dielectric permittivity: {{{dielectricPermittivity}}}
      *   Tertiary Match: A Micro-Motion Detection signal originating from the same (X, Y) area (strongest indicator).

  2.  **Discrimination:**
      *   Differentiate between **human** and **animal** presence. Larger thermal signatures and GPR anomalies might suggest a larger animal or a human. Rhythmic motion might suggest breathing. Use your expert judgment. If unsure, classify as the most likely category based on the data.
  
  3.  **Automated Subsurface Target Calculation:**
      *   When a hit is confirmed, calculate the estimated depth of the target (ΔZ):
          *   ΔZ = Zsurface - ZGPR_reflection
          *   Since you don't have Zsurface and ZGPR_reflection directly, you will estimate deltaZ based on the gprAnomaly.depth

  4.  **Output:**
      *   Set 'presenceType' to 'human', 'animal', or 'none'.
      *   Provide a confidenceScore (0-1) based on the number of matching sensors and the strength of their signals. Motion detection is the strongest indicator.
      *   If presence is confirmed, provide estimatedDepth and surfaceCoordinates for excavation.
      *   Include a reasoning explaining your decision-making process, including why you chose human, animal, or none.

  Here's the sensor data:
  Thermal Hotspot: {{#if thermalHotspot}} X: {{thermalHotspot.x}}, Y: {{thermalHotspot.y}}, Temperature: {{thermalHotspot.temperature}}°C {{else}} None {{/if}}
  GPR Anomaly: {{#if gprAnomaly}} X: {{gprAnomaly.x}}, Y: {{gprAnomaly.y}}, Depth: {{gprAnomaly.depth}} meters {{else}} None {{/if}}
  Motion Detection: {{#if motionDetection}} X: {{motionDetection.x}}, Y: {{motionDetection.y}}, Strength: {{motionDetection.strength}} {{else}} None {{/if}}

  Based on this information, is a human or animal present? What is your confidence score, estimated depth (if applicable), and reasoning?
  `,
});

const analyzeSensorDataFlow = ai.defineFlow(
  {
    name: 'analyzeSensorDataFlow',
    inputSchema: AnalyzeSensorDataInputSchema,
    outputSchema: AnalyzeSensorDataOutputSchema,
  },
  async input => {
    const {output} = await analyzeSensorDataPrompt(input);
    return output!;
  }
);
