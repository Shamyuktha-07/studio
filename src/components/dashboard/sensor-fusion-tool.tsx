'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Cpu, Trash2, Wand2, Thermometer, Waves, Locate } from 'lucide-react';
import { runSignatureConfirmation } from '@/app/actions';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '../ui/skeleton';
import { Slider } from '../ui/slider';
import { Label } from '../ui/label';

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
};

export function SensorFusionTool({ activeSensor, setActiveSensor, onAnalysisComplete, sensorData, clearSensorData }: SensorFusionToolProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);
    const [dielectric, setDielectric] = useState([5]);

    const handleAnalyze = async () => {
        setIsLoading(true);
        setError(null);
        setResult(null);

        const response = await runSignatureConfirmation({ ...sensorData, dielectricPermittivity: dielectric[0] });
        if (response.success) {
            setResult(response.data);
            if (response.data.isHumanPresent) {
                onAnalysisComplete(response.data);
            }
        } else {
            setError(response.error);
        }
        setIsLoading(false);
    };

    const hasData = Object.keys(sensorData).length > 0;
    const canAnalyze = sensorData.thermalHotspot || sensorData.gprAnomaly || sensorData.motionDetection;
    
    return (
        <div className="flex flex-col gap-4 p-2">
            <h3 className="font-semibold text-base flex items-center gap-2 px-2"><Cpu className="h-5 w-5"/>Sensor Input</h3>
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
                <Button onClick={handleAnalyze} disabled={!canAnalyze || isLoading} className="w-full">
                    <Wand2 className="mr-2 h-4 w-4" />
                    {isLoading ? 'Analyzing...' : 'Analyze'}
                </Button>
                <Button onClick={() => { clearSensorData(); setResult(null); setError(null); }} variant="outline" size="icon" disabled={!hasData} aria-label="Clear sensor data"><Trash2 className="h-4 w-4" /></Button>
            </div>

            <div className="px-2">
                {isLoading && (
                    <div className="space-y-2 mt-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                    </div>
                )}
                {error && <Alert variant="destructive" className="mt-2"><AlertDescription>{error}</AlertDescription></Alert>}
                {result && (
                    <Alert variant={result.isHumanPresent ? "default" : "default"} className={result.isHumanPresent ? "border-accent bg-accent/10" : ""}>
                        <AlertTitle className={result.isHumanPresent ? "text-accent" : ""}>{result.isHumanPresent ? "Human Presence Confirmed" : "No Human Presence Detected"}</AlertTitle>
                        <AlertDescription className="text-xs space-y-1">
                            <p>Confidence: <span className="font-bold">{(result.confidenceScore * 100).toFixed(0)}%</span></p>
                            {result.estimatedDepth !== undefined && <p>Est. Depth: <span className="font-bold">{result.estimatedDepth.toFixed(2)}m</span></p>}
                            <p className="pt-2 text-muted-foreground italic">&quot;{result.reasoning}&quot;</p>
                        </AlertDescription>
                    </Alert>
                )}
            </div>
        </div>
    );
}
