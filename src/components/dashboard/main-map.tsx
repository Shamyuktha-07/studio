'use client';

import React from 'react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { Target, Waves, Thermometer, Locate, Dog, HeartPulse, AirVent } from 'lucide-react';
import type { AnalyzeSensorDataOutput } from '@/ai/schemas/confirm-human-presence-schemas';

export type SensorReading = {
  id: string;
  type: 'thermal' | 'gpr' | 'motion';
  x: number; // percentage
  y: number; // percentage
};

export type ConfirmedTarget = {
  id: string;
  x: number; // percentage
  y: number; // percentage
  depth: number;
  confidence: number;
  type: 'human' | 'animal';
  temperature?: number;
  heartRate?: number;
  oxygenLevel?: number;
  safetyStatus?: AnalyzeSensorDataOutput['safetyStatus'];
};

type MainMapProps = {
  sensorReadings: SensorReading[];
  confirmedTargets: ConfirmedTarget[];
  onMapClick: (x: number, y: number) => void;
  activeSensorToAdd: 'thermal' | 'gpr' | 'motion' | null;
  isLidarScanning: boolean;
};

const sensorIcons = {
  thermal: <Thermometer className="h-4 w-4 text-white" />,
  gpr: <Waves className="h-4 w-4 text-white" />,
  motion: <Locate className="h-4 w-4 text-white" />,
};

const sensorColors = {
  thermal: 'bg-orange-500', // Highly visible for heat
  gpr: 'bg-cyan-500', // Common for scientific visualization
  motion: 'bg-purple-500', // Differentiates from others
};

const targetIcons = {
  human: <Target className="h-8 w-8 text-accent drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)] animate-pulse" />,
  animal: <Dog className="h-8 w-8 text-yellow-400 drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)] animate-pulse" />,
}

const statusColors = {
  stable: 'text-success',
  unstable: 'text-yellow-400',
  critical: 'text-destructive',
  unknown: 'text-muted-foreground',
};

export function MainMap({ sensorReadings, confirmedTargets, onMapClick, activeSensorToAdd, isLidarScanning }: MainMapProps) {
  const mapImage = PlaceHolderImages.find((img) => img.id === 'map-background');

  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!activeSensorToAdd) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    onMapClick(x, y);
  };

  return (
    <TooltipProvider>
      <div 
        className="relative h-full w-full overflow-hidden rounded-lg shadow-inner border bg-muted"
        onClick={handleMapClick}
        style={{ cursor: activeSensorToAdd ? 'crosshair' : 'default' }}
      >
        {mapImage && (
          <Image
            src={mapImage.imageUrl}
            alt={mapImage.description}
            data-ai-hint={mapImage.imageHint}
            fill
            className="object-cover opacity-80"
            priority
          />
        )}
        
        {isLidarScanning && (
          <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
            <div className="absolute left-0 w-full h-1 bg-cyan-400/50 shadow-[0_0_10px_theme(colors.cyan.400),0_0_20px_theme(colors.cyan.300)] animate-lidar-sweep" />
          </div>
        )}

        {sensorReadings.map((reading) => (
          <Tooltip key={reading.id}>
            <TooltipTrigger asChild>
              <div
                className={cn(
                  'absolute -translate-x-1/2 -translate-y-1/2 rounded-full w-6 h-6 flex items-center justify-center shadow-lg border-2 border-white/50',
                  sensorColors[reading.type]
                )}
                style={{ left: `${reading.x}%`, top: `${reading.y}%` }}
              >
                {sensorIcons[reading.type]}
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <p className="capitalize">{reading.type} Reading Placed</p>
            </TooltipContent>
          </Tooltip>
        ))}

        {confirmedTargets.map((target) => (
          <React.Fragment key={target.id}>
            <div
              className="absolute -translate-x-1/2 -translate-y-1/2 w-[5rem] h-[5rem] bg-destructive/20 rounded-full border-2 border-dashed border-destructive pointer-events-none"
              style={{ left: `${target.x}%`, top: `${target.y}%` }}
              aria-label="Excavation Safety Zone"
            />
            <Tooltip>
              <TooltipTrigger asChild>
                <div
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${target.x}%`, top: `${target.y}%` }}
                >
                  {targetIcons[target.type]}
                </div>
              </TooltipTrigger>
              <TooltipContent className={cn(
                "border-accent text-sm",
                target.type === 'human' ? "bg-accent text-accent-foreground" : "bg-yellow-400 text-black"
                )}>
                <p className="font-bold uppercase">CONFIRMED {target.type} TARGET</p>
                <p>Est. Depth: {target.depth.toFixed(2)}m</p>
                <p>Confidence: {(target.confidence * 100).toFixed(0)}%</p>
                <div className="border-t my-1 border-white/20"></div>
                {target.safetyStatus && <p>Status: <span className={cn("font-bold capitalize", target.type === 'animal' ? statusColors[target.safetyStatus] : '')}>{target.safetyStatus}</span></p>}
                <div className="flex gap-2 items-center">
                  {target.temperature && <p className="flex items-center gap-1"><Thermometer className="h-4 w-4" />{target.temperature.toFixed(1)}°C</p>}
                  {target.heartRate && <p className="flex items-center gap-1"><HeartPulse className="h-4 w-4" />{target.heartRate.toFixed(0)} bpm</p>}
                  {target.oxygenLevel && <p className="flex items-center gap-1"><AirVent className="h-4 w-4" />{target.oxygenLevel.toFixed(0)}%</p>}
                </div>
              </TooltipContent>
            </Tooltip>
          </React.Fragment>
        ))}

        {sensorReadings.filter(r => r.type === 'motion').map(reading => (
          <div
            key={`flash-${reading.id}`}
            className="absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-purple-500/70 animate-ping pointer-events-none"
            style={{ left: `${reading.x}%`, top: `${reading.y}%` }}
          />
        ))}

      </div>
    </TooltipProvider>
  );
}
