'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Cpu, Trash2, Wand2, Thermometer, Waves, Locate, User, Dog, HeartPulse, AirVent } from 'lucide-react';
import { runSensorAnalysis } from '@/app/actions';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '../ui/skeleton';
import { Slider } from '../ui/slider';
import { Label } from '../ui/label';
import type { AnalyzeSensorDataOutput } from '@/ai/schemas/confirm-human-presence-schemas';
import { cn } from '@/lib/utils';

export type SensorType = 'thermal' | 'gpr' | 'motion';
type SensorData = {
    thermalHotspot?: { x: number; y: number; temperature: number };
    gprAnomaly?: { x: number; y: number; depth: number };
    motionDetection?: { x: number; y: number; strength: number };
};

type SensorFusionToolProps = {
    activeSensor: SensorType | null;
    setActiveSensor: (sensor: SensorType | null) => void;
    onAnalysisComplete: (result: any) => void;
    sensorData: SensorData;
    clearSensorData: () => void;
    analysisResult: AnalyzeSensorDataOutput | null;
    analysisError: string | null;
    isAnalyzing: boolean;
};

const statusColors = {
    stable: 'text-success',
    unstable: 'text-yellow-500',
    critical: 'text-destructive',
    unknown: 'text-muted-foreground',
};

export function SensorFusionTool({ 
    activeSensor, 
    setActiveSensor, 
    onAnalysisComplete, 
    sensorData, 
    clearSensorData,
    analysisResult: result,
    analysisError: error,
    isAnalyzing: isLoading,
}: SensorFusionToolProps) {
    const [localIsLoading, setLocalIsLoading] = useState(false);
    const [localResult, setLocalResult] = useState<AnalyzeSensorDataOutput | null>(null);
    const [localError, setLocalError] = useState<string | null>(null);
    const [dielectric, setDielectric] = useState([5]);
    
    useEffect(() => { setLocalResult(result) }, [result]);
    useEffect(() => { setLocalError(error) }, [error]);

    const handleAnalyze = async () => {
        setLocalIsLoading(true);
        setLocalError(null);
        setLocalResult(null);

        const response = await runSensorAnalysis({ ...sensorData, dielectricPermittivity: dielectric[0] });
        if (response.success) {
            setLocalResult(response.data);
            if (response.data.presenceType !== 'none') {
                onAnalysisComplete(response.data);
            }
        } else {
            setLocalError(response.error);
        }
        setLocalIsLoading(false);
    };

    const handleClear = () => {
        clearSensorData();
        setLocalResult(null);
        setLocalError(null);
    }

    const hasData = Object.keys(sensorData).length > 0;
    const canAnalyze = sensorData.thermalHotspot || sensorData.gprAnomaly || sensorData.motionDetection;
    
    const currentIsLoading = isLoading || localIsLoading;
    const currentResult = result || localResult;
    const currentError = error || localError;
    
    const isHuman = currentResult?.presenceType === 'human';
    const isAnimal = currentResult?.presenceType === 'animal';
    const isPresent = isHuman || isAnimal;

    return (
        <div className="flex flex-col gap-4 p-2">
            <h3 className="font-semibold text-base flex items-center gap-2 px-2"><Cpu className="h-5 w-5"/>Manual Input</h3>
            <div className="px-2">
              <p className="text-xs text-muted-foreground mb-2">Click to add a sensor reading to the map.</p>
              <div className="grid grid-cols-3 gap-2">
                  <Button variant={activeSensor === 'thermal' ? 'default' : 'outline'} size="sm" onClick={() => setActiveSensor(activeSensor === 'thermal' ? null : 'thermal')} className="gap-1">
                      <Thermometer className="h-4 w-4" /> Thermal
                  </Button>
                  <Button variant={activeSensor === 'gpr' ? 'default' : 'outline'} size="sm" onClick={() => setActiveSensor(activeSensor === 'gpr' ? null : 'gpr')} className="gap-1">
                      <Waves className="h-4 w-4" /> GPR
                  </Button>
                  <Button variant={activeSensor === 'motion' ? 'default' : 'outline'} size="sm" onClick={() => setActiveSensor(activeSensor === 'motion' ? null : 'motion')} className="gap-1">
                      <Locate className="h-4 w-4" /> Motion
                  </Button>
              </div>
            </div>
            
            <div className="grid gap-2 text-xs px-2">
                {Object.keys(sensorData).length === 0 && <p className="text-muted-foreground text-center py-2">No sensor data placed.</p>}
                {sensorData.thermalHotspot && <p className="text-success font-medium">Thermal reading placed.</p>}
                {sensorData.gprAnomaly && <p className="text-success font-medium">GPR anomaly placed.</p>}
                {sensorData.motionDetection && <p className="text-success font-medium">Motion signal placed.</p>}
            </div>

            <div className="grid gap-2 px-2">
                <Label htmlFor="dielectric" className="text-xs">Dielectric Permittivity: {dielectric[0]}</Label>
                <Slider id="dielectric" defaultValue={[5]} min={1} max={80} step={1} onValueChange={setDielectric} />
            </div>

            <div className="flex gap-2 px-2">
                <Button onClick={handleAnalyze} disabled={!canAnalyze || currentIsLoading} className="w-full">
                    <Wand2 className="mr-2 h-4 w-4" />
                    {currentIsLoading ? 'Analyzing...' : 'Analyze'}
                </Button>
                <Button onClick={handleClear} variant="outline" size="icon" disabled={!hasData} aria-label="Clear sensor data"><Trash2 className="h-4 w-4" /></Button>
            </div>

            <div className="px-2">
                {currentIsLoading && !currentResult && (
                    <div className="space-y-2 mt-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                        <Skeleton className="h-4 w-2/3" />
                    </div>
                )}
                {currentError && <Alert variant="destructive" className="mt-2"><AlertDescription>{currentError}</AlertDescription></Alert>}
                {currentResult && (
                    <Alert variant={"default"} className={isPresent ? (isHuman ? "border-accent bg-accent/10" : "border-yellow-400 bg-yellow-400/10") : ""}>
                        <AlertTitle className={isPresent ? (isHuman ? "text-accent" : "text-yellow-500") : ""}>
                            {
                                isPresent
                                ? <span className="flex items-center gap-2">{isHuman ? <User/> : <Dog/>} Presence Confirmed</span>
                                : "No Presence Detected"
                            }
                        </AlertTitle>
                        <AlertDescription className="text-xs space-y-2">
                            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                                {isPresent && <p>Type: <span className="font-bold capitalize">{currentResult.presenceType}</span></p>}
                                <p>Confidence: <span className="font-bold">{(currentResult.confidenceScore * 100).toFixed(0)}%</span></p>
                                {currentResult.estimatedDepth !== undefined && <p>Depth: <span className="font-bold">{currentResult.estimatedDepth.toFixed(2)}m</span></p>}
                                {currentResult.safetyStatus && <p>Status: <span className={cn("font-bold capitalize", statusColors[currentResult.safetyStatus])}>{currentResult.safetyStatus}</span></p>}
                            </div>
                            
                            {isPresent && (currentResult.temperature || currentResult.heartRate || currentResult.oxygenLevel) && <div className="border-t pt-2 mt-2 flex flex-wrap gap-x-4 gap-y-1">
                                {currentResult.temperature && <p className="flex items-center gap-1"><Thermometer className="h-4 w-4" /> Temp: <span className="font-bold">{currentResult.temperature.toFixed(1)}°C</span></p>}
                                {currentResult.heartRate && <p className="flex items-center gap-1"><HeartPulse class="h-4 w-4" /> HR: <span className="font-bold">{currentResult.heartRate.toFixed(0)} bpm</span></p>}
                                {currentResult.oxygenLevel && <p className="flex items-center gap-1"><AirVent class="h-4 w-4" /> SpO2: <span className="font-bold">{currentResult.oxygenLevel.toFixed(0)}%</span></p>}
                            </div>}

                            <p className="pt-2 text-muted-foreground italic">&quot;{currentResult.reasoning}&quot;</p>
                        </AlertDescription>
                    </Alert>
                )}
            </div>
        </div>
    );
}
