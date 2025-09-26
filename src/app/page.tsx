'use client';

import { useState } from 'react';
import { SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarInset } from '@/components/ui/sidebar';
import { Header } from '@/components/layout/header';
import { MainMap, SensorReading, ConfirmedTarget } from '@/components/dashboard/main-map';
import { ControlPanel } from '@/components/dashboard/control-panel';
import { SensorFusionTool, SensorType } from '@/components/dashboard/sensor-fusion-tool';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Rocket } from 'lucide-react';
import type { AnalyzeSensorDataOutput } from '@/ai/schemas/confirm-human-presence-schemas';
import { useIdGenerator } from '@/hooks/use-unique-id';

type SensorData = {
  thermalHotspot?: { x: number; y: number; temperature: number };
  gprAnomaly?: { x: number; y: number; depth: number };
  motionDetection?: { x: number; y: number; strength: number };
};

export default function DashboardPage() {
  const [sensorReadings, setSensorReadings] = useState<SensorReading[]>([]);
  const [confirmedTargets, setConfirmedTargets] = useState<ConfirmedTarget[]>([]);
  const [activeSensorToAdd, setActiveSensorToAdd] = useState<SensorType | null>(null);
  const generateId = useIdGenerator();

  const getSensorDataForAI = (): SensorData => {
    const data: SensorData = {};
    const thermal = sensorReadings.find(r => r.type === 'thermal');
    const gpr = sensorReadings.find(r => r.type === 'gpr');
    const motion = sensorReadings.find(r => r.type === 'motion');

    // Use percentage-based coordinates and mock sensor values for AI analysis
    if (thermal) data.thermalHotspot = { x: thermal.x, y: thermal.y, temperature: 35 };
    if (gpr) data.gprAnomaly = { x: gpr.x, y: gpr.y, depth: 2.5 };
    if (motion) data.motionDetection = { x: motion.x, y: motion.y, strength: 0.8 };
    
    return data;
  };

  const handleMapClick = (x: number, y: number) => {
    if (!activeSensorToAdd) return;

    setSensorReadings(prev => {
      // For simplicity, allow only one of each sensor type to be placed at a time.
      const filtered = prev.filter(r => r.type !== activeSensorToAdd);
      return [...filtered, { id: generateId(), type: activeSensorToAdd, x, y }];
    });
    setActiveSensorToAdd(null);
  };

  const handleClearSensorData = () => {
    setSensorReadings([]);
  }

  const handleAnalysisComplete = (result: AnalyzeSensorDataOutput) => {
    if (result.presenceType !== 'none' && result.surfaceCoordinates && result.estimatedDepth) {
      const newTarget: ConfirmedTarget = {
        id: generateId(),
        x: result.surfaceCoordinates.x,
        y: result.surfaceCoordinates.y,
        depth: result.estimatedDepth,
        confidence: result.confidenceScore,
        type: result.presenceType,
        temperature: result.temperature,
        heartRate: result.heartRate,
        safetyStatus: result.safetyStatus,
      };
      setConfirmedTargets(prev => [...prev, newTarget]);
      handleClearSensorData();
    }
  };

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2 font-semibold p-4 text-lg border-b">
            <Rocket className="h-6 w-6 text-primary" />
            <span>Locator Control</span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <Accordion type="multiple" defaultValue={['controls', 'confirmation']} className="w-full">
            <AccordionItem value="controls" className="border-b-0">
              <AccordionTrigger className="px-4 py-3 hover:no-underline text-base font-medium">Controls & Status</AccordionTrigger>
              <AccordionContent>
                <ControlPanel isTargetAcquired={confirmedTargets.length > 0} />
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="confirmation" className="border-b-0">
              <AccordionTrigger className="px-4 py-3 hover:no-underline text-base font-medium">Signature Confirmation</AccordionTrigger>
              <AccordionContent>
                <SensorFusionTool 
                  activeSensor={activeSensorToAdd}
                  setActiveSensor={setActiveSensorToAdd}
                  onAnalysisComplete={handleAnalysisComplete}
                  sensorData={getSensorDataForAI()}
                  clearSensorData={handleClearSensorData}
                />
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <Header />
        <main className="flex-1 p-4 lg:p-6 h-[calc(100vh-3.5rem)] lg:h-[calc(100vh-3.75rem)]">
          <MainMap
            sensorReadings={sensorReadings}
            confirmedTargets={confirmedTargets}
            onMapClick={handleMapClick}
            activeSensorToAdd={activeSensorToAdd}
          />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
