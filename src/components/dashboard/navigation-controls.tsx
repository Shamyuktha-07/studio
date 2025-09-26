'use client';

import { useState, useEffect } from 'react';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Gauge, Rabbit, LocateFixed } from 'lucide-react';
import { JoystickControls } from './joystick-controls';
import type { DronePosition } from './main-map';

type NavigationControlsProps = {
  onPositionChange: (position: DronePosition) => void;
};

export function NavigationControls({ onPositionChange }: NavigationControlsProps) {
  const [altitude, setAltitude] = useState(50);
  const [speed, setSpeed] = useState(25);

  return (
    <div className="flex flex-col gap-6 p-2 text-sm">
      <JoystickControls />

      <div className="grid gap-4 px-2">
        <div className="grid gap-2">
          <div className="flex justify-between items-center">
            <Label htmlFor="altitude-slider" className="flex items-center gap-2">
              <Gauge className="h-4 w-4" /> Altitude
            </Label>
            <span className="text-xs font-mono">{altitude}m</span>
          </div>
          <Slider
            id="altitude-slider"
            value={[altitude]}
            onValueChange={(value) => setAltitude(value[0])}
            max={120}
            step={1}
          />
        </div>

        <div className="grid gap-2">
          <div className="flex justify-between items-center">
            <Label htmlFor="speed-slider" className="flex items-center gap-2">
              <Rabbit className="h-4 w-4" /> Speed
            </Label>
            <span className="text-xs font-mono">{speed} km/h</span>
          </div>
          <Slider
            id="speed-slider"
            value={[speed]}
            onValueChange={(value) => setSpeed(value[0])}
            max={80}
            step={1}
          />
        </div>
        
        <Button variant="outline" size="sm">
          <LocateFixed className="mr-2 h-4 w-4" />
          Return to Launch Point
        </Button>
      </div>
    </div>
  );
}
