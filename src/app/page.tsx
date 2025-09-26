'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarInset, SidebarMenuItem, SidebarMenu } from '@/components/ui/sidebar';
import { Header } from '@/components/layout/header';
import { MainMap, SensorReading, ConfirmedTarget, DronePosition } from '@/components/dashboard/main-map';
import { ControlPanel } from '@/components/dashboard/control-panel';
import { SensorFusionTool } from '@/components/dashboard/sensor-fusion-tool';
import { NavigationControls } from '@/components/dashboard/navigation-controls';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Rocket, Monitor } from 'lucide-react';
import type { AnalyzeSensorDataOutput } from '@/ai/schemas/confirm-human-presence-schemas';
import { useIdGenerator } from '@/hooks/use-unique-id';
import { runSensorAnalysis } from './actions';

type SensorData = {
  thermalHotspot?: { x: number; y: number; temperature: number };
  gprAnomaly?: { x: number; y: number; depth: number };
  motionDetection?: { x: number; y: number; strength: number };
};

export default function DashboardPage() {
  const [sensorReadings, setSensorReadings] = useState<SensorReading[]>([]);
  const [confirmedTargets, setConfirmedTargets] = useState<ConfirmedTarget[]>([]);
  const [dronePosition, setDronePosition] = useState<DronePosition>({ x: 50, y: 50, heading: 0 });
  const [isScanning, setIsScanning] = useState(false);
  const [isLidarScanning, setIsLidarScanning] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalyzeSensorDataOutput | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [initialLoad, setInitialLoad] = useState(true);

  const generateId = useIdGenerator();

  const handleClearSensorData = () => {
    setSensorReadings([]);
    setAnalysisResult(null);
    setAnalysisError(null);
  }

  const handleAnalysisComplete = (result: AnalyzeSensorDataOutput) => {
    setAnalysisResult(result);
    setIsLidarScanning(false);
    setIsScanning(false);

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
        oxygenLevel: result.oxygenLevel,
        safetyStatus: result.safetyStatus,
      };
      setConfirmedTargets(prev => [...prev, newTarget]);
    }

    // Clear sensor readings after analysis is done
    setTimeout(() => setSensorReadings([]), 3000);
  };
  
  const runAnalysis = async (readings: SensorReading[]) => {
    const data: SensorData = {};
    const thermal = readings.find(r => r.type === 'thermal');
    const gpr = readings.find(r => r.type === 'gpr');
    const motion = readings.find(r => r.type === 'motion');

    if (thermal) data.thermalHotspot = { x: thermal.x, y: thermal.y, temperature: 36.5 };
    if (gpr) data.gprAnomaly = { x: gpr.x, y: gpr.y, depth: 3.1 };
    if (motion) data.motionDetection = { x: motion.x, y: motion.y, strength: 0.9 };

    if (Object.keys(data).length === 0) {
      setIsScanning(false);
      setIsLidarScanning(false);
      return;
    }

    const response = await runSensorAnalysis({ ...data, dielectricPermittivity: 5 });
    
    if (response.success) {
      handleAnalysisComplete(response.data);
    } else {
      setAnalysisError(response.error);
      setIsLidarScanning(false);
      setIsScanning(false);
    }
  };

  const handleStartScanning = () => {
    setIsScanning(true);
    setIsLidarScanning(true);
    handleClearSensorData();
    setConfirmedTargets([]); // Clear previous targets

    // Simulate placing sensors to find a human
    const targetX = 55;
    const targetY = 60;

    const simulatedReadings: SensorReading[] = [
      { id: generateId(), type: 'thermal', x: targetX, y: targetY },
      { id: generateId(), type: 'gpr', x: targetX, y: targetY },
      { id: generateId(), type: 'motion', x: targetX, y: targetY },
    ];
    setSensorReadings(simulatedReadings);

    // Add a delay to let the user see the lidar scan
    const timer = setTimeout(() => runAnalysis(simulatedReadings), 2000);
    return () => clearTimeout(timer);
  };
  
  // Run simulation on initial load after a delay to avoid hydration issues
  useEffect(() => {
    if (initialLoad) {
      const timer = setTimeout(() => {
        handleStartScanning();
        setInitialLoad(false);
      }, 100);
      return () => clearTimeout(timer);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialLoad]);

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
          <SidebarMenu>
            <SidebarMenuItem>
              <Link href="/monitoring" className="flex items-center gap-2 p-2 mx-2 rounded-md hover:bg-sidebar-accent">
                  <Monitor className="h-5 w-5" />
                  <span>Vital Monitoring</span>
              </Link>
            </SidebarMenuItem>
          </SidebarMenu>

          <Accordion type="multiple" defaultValue={['controls', 'navigation', 'confirmation']} className="w-full">
            <AccordionItem value="controls" className="border-b-0">
              <AccordionTrigger className="px-4 py-3 hover:no-underline text-base font-medium">Controls & Status</AccordionTrigger>
              <AccordionContent>
                <ControlPanel 
                  isTargetAcquired={confirmedTargets.length > 0}
                  onStartScanning={handleStartScanning}
                  isScanning={isScanning || isLidarScanning}
                />
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="navigation">
              <AccordionTrigger className="px-4 py-3 hover:no-underline text-base font-medium">Navigation</AccordionTrigger>
              <AccordionContent>
                  <NavigationControls onPositionChange={setDronePosition} />
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="confirmation" className="border-b-0">
              <AccordionTrigger className="px-4 py-3 hover:no-underline text-base font-medium">Analysis Report</AccordionTrigger>
              <AccordionContent>
                <SensorFusionTool 
                  analysisResult={analysisResult}
                  analysisError={analysisError}
                  isAnalyzing={isScanning || isLidarScanning}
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
            dronePosition={dronePosition}
            isLidarScanning={isLidarScanning}
          />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
