'use client';

import { Cpu, User, Dog, HeartPulse, AirVent, Thermometer, MapPin } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '../ui/skeleton';
import type { AnalyzeSensorDataOutput } from '@/ai/schemas/confirm-human-presence-schemas';
import { cn } from '@/lib/utils';

type SensorFusionToolProps = {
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
    analysisResult: result,
    analysisError: error,
    isAnalyzing: isLoading,
}: SensorFusionToolProps) {
    
    const isHuman = result?.presenceType === 'human';
    const isAnimal = result?.presenceType === 'animal';
    const isPresent = isHuman || isAnimal;

    return (
        <div className="flex flex-col gap-4 p-2">
            <h3 className="font-semibold text-base flex items-center gap-2 px-2"><Cpu className="h-5 w-5"/>AI Analysis</h3>
            
            <div className="px-2">
                {isLoading && !result && (
                    <div className="space-y-2 mt-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                        <Skeleton className="h-4 w-2/3" />
                        <p className="text-sm text-muted-foreground mt-2">LiDAR scan in progress...</p>
                    </div>
                )}
                {error && <Alert variant="destructive" className="mt-2"><AlertDescription>{error}</AlertDescription></Alert>}
                {!isLoading && !result && !error && (
                    <p className="text-sm text-muted-foreground text-center py-4">
                        Click &quot;Start Automatic Scan&quot; to begin.
                    </p>
                )}
                {result && (
                    <Alert variant={isHuman ? "destructive" : (isPresent ? "default" : "default")} className={isAnimal ? "border-yellow-400 bg-yellow-400/10" : ""}>
                        <AlertTitle className="flex items-center gap-2">
                            {
                                isPresent
                                ? (isHuman ? <User/> : <Dog/>)
                                : null
                            }
                            {
                                isPresent 
                                ? `Presence Confirmed: ${result.presenceType}`
                                : "No Presence Detected"
                            }
                        </AlertTitle>
                        <AlertDescription className="text-xs space-y-2 pt-2">
                            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                                {isPresent && <p>Type: <span className="font-bold capitalize">{result.presenceType}</span></p>}
                                <p>Confidence: <span className="font-bold">{(result.confidenceScore * 100).toFixed(0)}%</span></p>
                                {result.estimatedDepth !== undefined && <p>Depth: <span className="font-bold">{result.estimatedDepth.toFixed(2)}m</span></p>}
                                {result.safetyStatus && <p>Status: <span className={cn("font-bold capitalize", statusColors[result.safetyStatus])}>{result.safetyStatus}</span></p>}
                            </div>

                            {result.surfaceCoordinates && (
                                <div className="border-t pt-2 mt-2">
                                    <h4 className="font-bold flex items-center gap-1 mb-1"><MapPin className="h-4 w-4" /> Excavation Point</h4>
                                    <p>Coordinates: <span className="font-mono">X: {result.surfaceCoordinates.x}, Y: {result.surfaceCoordinates.y}</span></p>
                                </div>
                            )}
                            
                            {isPresent && (result.temperature || result.heartRate || result.oxygenLevel) && <div className="border-t pt-2 mt-2 flex flex-wrap gap-x-4 gap-y-1">
                                {result.temperature && <p className="flex items-center gap-1"><Thermometer className="h-4 w-4" /> Temp: <span className="font-bold">{result.temperature.toFixed(1)}°C</span></p>}
                                {result.heartRate && <p className="flex items-center gap-1"><HeartPulse className="h-4 w-4" /> HR: <span className="font-bold">{result.heartRate.toFixed(0)} bpm</span></p>}
                                {result.oxygenLevel && <p className="flex items-center gap-1"><AirVent className="h-4 w-4" /> SpO2: <span className="font-bold">{result.oxygenLevel.toFixed(0)}%</span></p>}
                            </div>}

                            <p className="pt-2 text-muted-foreground italic">&quot;{result.reasoning}&quot;</p>
                        </AlertDescription>
                    </Alert>
                )}
            </div>
        </div>
    );
}
