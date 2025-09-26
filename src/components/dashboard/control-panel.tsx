'use client';

import { useState } from 'react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Rocket, Orbit, Wifi, Waves, Thermometer, Locate, Search } from 'lucide-react';
import { Separator } from '../ui/separator';

type ControlPanelProps = {
  isTargetAcquired: boolean;
  onStartScanning: () => void;
  isScanning: boolean;
};

export function ControlPanel({ isTargetAcquired, onStartScanning, isScanning }: ControlPanelProps) {
  const [gprMode, setGprMode] = useState(false);
  const [isOrbiting, setIsOrbiting] = useState(false);

  return (
    <div className="flex flex-col gap-4 p-2 text-sm">
      <h3 className="font-semibold text-base flex items-center gap-2 px-2"><Rocket className="h-5 w-5"/>Flight & Scan</h3>
      <div className="grid gap-4 px-2">
        <Button
          size="sm"
          onClick={onStartScanning}
          disabled={isScanning}
        >
          <Search className="mr-2 h-4 w-4" />
          {isScanning ? 'Scanning...' : 'Start Automatic Scan'}
        </Button>
        <div className="flex items-center justify-between">
          <Label htmlFor="gpr-mode" className="flex flex-col gap-1">
            <span>GPR Mode</span>
            <span className="font-normal text-xs text-muted-foreground">
              Optimize for data quality
            </span>
          </Label>
          <Switch
            id="gpr-mode"
            checked={gprMode}
            onCheckedChange={setGprMode}
          />
        </div>
        <Button
          size="sm"
          onClick={() => setIsOrbiting(true)}
          disabled={!isTargetAcquired || isOrbiting}
        >
          <Orbit className="mr-2 h-4 w-4" />
          {isOrbiting ? 'Orbiting...' : 'Orbit Target'}
        </Button>
      </div>

      <Separator className="my-2" />

      <h3 className="font-semibold text-base flex items-center gap-2 px-2"><Wifi className="h-5 w-5" />Sensor Status</h3>
      <div className="grid gap-3 px-2">
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2"><Waves className="h-4 w-4 text-muted-foreground" /> LiDAR</p>
          <p className="text-success font-medium flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-success"></span>Online</p>
        </div>
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2"><Waves className="h-4 w-4 text-muted-foreground" /> GPR</p>
          <p className="text-success font-medium flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-success"></span>Online</p>
        </div>
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2"><Thermometer className="h-4 w-4 text-muted-foreground" /> Thermal (IR)</p>
          <p className="text-success font-medium flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-success"></span>Online</p>
        </div>
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2"><Locate className="h-4 w-4 text-muted-foreground" /> Motion</p>
          <p className="text-success font-medium flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-success"></span>Online</p>
        </div>
      </div>
    </div>
  );
}
