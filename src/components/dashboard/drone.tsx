'use client';

import { Rocket } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { DronePosition } from './main-map';

type DroneProps = {
  position: DronePosition;
};

export function Drone({ position }: DroneProps) {
  return (
    <div
      className="absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-500 ease-in-out"
      style={{
        left: `${position.x}%`,
        top: `${position.y}%`,
        transform: `translate(-50%, -50%) rotate(${position.heading}deg)`,
      }}
    >
      <Rocket className="h-8 w-8 text-primary drop-shadow-lg" />
    </div>
  );
}
