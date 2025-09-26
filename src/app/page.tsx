'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { Line, LineChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import { Zap } from 'lucide-react';

const VITAL_RANGES = {
  heartRate: {
    normal: { min: 60, max: 100 },
    caution: { min: 101, max: 120 },
    criticalLow: { max: 40 },
    criticalHigh: { min: 121 },
  },
  spo2: {
    normal: { min: 95, max: 100 },
    caution: { min: 90, max: 94 },
    critical: { max: 89 },
  },
  temperature: {
    normal: { min: 36.1, max: 37.2 },
    critical: { min: 38.5 },
  },
};

type Vitals = {
  heartRate: number;
  spo2: number;
  temperature: number;
};

type Status = 'normal' | 'caution' | 'critical';

const getStatus = (vitals: Vitals): Status => {
  if (
    vitals.heartRate < VITAL_RANGES.heartRate.criticalLow.max ||
    vitals.heartRate >= VITAL_RANGES.heartRate.criticalHigh.min ||
    vitals.spo2 <= VITAL_RANGES.spo2.critical.max ||
    vitals.temperature >= VITAL_RANGES.temperature.critical.min
  ) {
    return 'critical';
  }
  if (
    vitals.heartRate >= VITAL_RANGES.heartRate.caution.min ||
    vitals.spo2 <= VITAL_RANGES.spo2.caution.max
  ) {
    return 'caution';
  }
  return 'normal';
};

const statusColors: Record<Status, string> = {
  normal: 'bg-green-500/20 border-green-500/80 text-green-700 dark:text-green-400',
  caution: 'bg-yellow-500/20 border-yellow-500/80 text-yellow-700 dark:text-yellow-400',
  critical: 'bg-red-500/20 border-red-500/80 text-red-700 dark:text-red-400',
};

const statusText: Record<Status, string> = {
  normal: 'Normal',
  caution: 'Caution',
  critical: 'Critical',
};

export default function HomePage() {
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [vitals, setVitals] = useState<Vitals>({ heartRate: 88, spo2: 98, temperature: 36.8 });
  const [hrHistory, setHrHistory] = useState<{ time: number; hr: number }[]>([]);

  useEffect(() => {
    const getCameraPermission = async () => {
      if (typeof window !== 'undefined' && navigator.mediaDevices) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true });
          setHasCameraPermission(true);
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } catch (error) {
          console.error('Error accessing camera:', error);
          setHasCameraPermission(false);
          toast({
            variant: 'destructive',
            title: 'Camera Access Denied',
            description: 'Please enable camera permissions in your browser settings to use this feature.',
          });
        }
      } else {
        setHasCameraPermission(false);
      }
    };

    getCameraPermission();
    
    return () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    }
  }, [toast]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isMonitoring) {
      setHrHistory([{ time: Date.now(), hr: vitals.heartRate}]);
      interval = setInterval(() => {
        setVitals(prevVitals => {
          const newHeartRate = prevVitals.heartRate + Math.floor(Math.random() * 7) - 3;
          const newSpo2 = prevVitals.spo2 + (Math.random() > 0.7 ? (Math.random() > 0.5 ? 1 : -1) : 0);
          const newTemperature = parseFloat((prevVitals.temperature + (Math.random() * 0.4 - 0.2)).toFixed(1));

          return {
            heartRate: Math.max(50, Math.min(140, newHeartRate)),
            spo2: Math.max(85, Math.min(100, newSpo2)),
            temperature: Math.max(35.0, Math.min(40.0, newTemperature)),
          };
        });
        
        setHrHistory(prevHistory => {
            const now = Date.now();
            const newPoint = { time: now, hr: vitals.heartRate };
            const sixtySecondsAgo = now - 60000;
            const updatedHistory = [...prevHistory, newPoint].filter(p => p.time >= sixtySecondsAgo);
            return updatedHistory;
        });

      }, 2000);
    }
    return () => {
      if(interval) clearInterval(interval);
      if (!isMonitoring) setHrHistory([]);
    };
  }, [isMonitoring, vitals.heartRate]);


  const handleMonitorClick = () => {
    if(hasCameraPermission === false) {
        toast({
            variant: 'destructive',
            title: 'Cannot Start Monitoring',
            description: 'Camera permission is required to start monitoring a target.',
        });
        return;
    }
    setIsMonitoring(prev => !prev);
  };
  
  const status = useMemo(() => getStatus(vitals), [vitals]);

  const chartConfig = {
    hr: {
      label: 'Heart Rate',
      color: 'hsl(var(--primary))',
    },
  };
  
  const formattedHrHistory = useMemo(() => {
    if (hrHistory.length === 0) return [{ time: new Date().toLocaleTimeString(), hr: null }];
    return hrHistory.map(p => ({
      time: new Date(p.time).toLocaleTimeString(),
      hr: p.hr,
    }));
  }, [hrHistory]);

  return (
    <main className="flex min-h-screen flex-col bg-gray-100 dark:bg-gray-900">
      <header className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 shadow-md">
        <h1 className="text-xl font-bold text-gray-800 dark:text-white">Drone Ground Control Station</h1>
        <Zap className="text-primary" />
      </header>
      <div className="flex-1 p-4 grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left Column: Video Feed */}
        <div className="lg:col-span-2">
          <Card className="h-full flex flex-col">
            <CardHeader>
              <CardTitle>Remote Camera Feed</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col items-center justify-center p-2 relative">
                <div className="w-full aspect-video bg-black rounded-md relative overflow-hidden">
                    <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                    {hasCameraPermission === false && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/80">
                            <Alert variant="destructive" className="w-3/4">
                                <AlertTitle>Camera Access Required</AlertTitle>
                                <AlertDescription>
                                    Please allow camera access to use this feature.
                                </AlertDescription>
                            </Alert>
                        </div>
                    )}
                    {isMonitoring && (
                         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 border-4 border-red-500 rounded-lg animate-pulse" 
                              style={{boxShadow: '0 0 20px 5px rgba(255, 0, 0, 0.5)'}}>
                            <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded">
                                ROI: FOREHEAD
                            </div>
                        </div>
                    )}
                </div>

                <div className="w-full mt-4">
                    <Button onClick={handleMonitorClick} className="w-full" size="lg">
                        {isMonitoring ? 'Stop Monitoring' : 'Monitor Target'}
                    </Button>
                </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Vitals Dashboard */}
        <div className="lg:col-span-1 flex flex-col gap-4">
            <Card className={`transition-all duration-500 ${statusColors[status]}`}>
                <CardHeader>
                    <CardTitle className="flex justify-between items-center">
                        <span>Triage Status</span>
                        <span className={`px-3 py-1 text-sm font-bold rounded-full ${statusColors[status]}`}>
                            {statusText[status]}
                        </span>
                    </CardTitle>
                </CardHeader>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Vital Signs</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-6">
                    <div className="text-center">
                        <p className="text-sm text-muted-foreground">Heart Rate</p>
                        <p className="text-6xl font-bold">{vitals.heartRate}</p>
                        <p className="text-sm text-muted-foreground">BPM</p>
                    </div>
                    <div className="text-center">
                        <p className="text-sm text-muted-foreground">SpO₂</p>
                        <p className="text-6xl font-bold">{vitals.spo2}</p>
                        <p className="text-sm text-muted-foreground">%</p>
                    </div>
                    <div className="text-center">
                        <p className="text-sm text-muted-foreground">Temperature</p>
                        <p className="text-6xl font-bold">{vitals.temperature.toFixed(1)}</p>
                        <p className="text-sm text-muted-foreground">°C</p>
                    </div>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Heart Rate (60s)</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="h-40">
                         <ChartContainer config={chartConfig} className="w-full h-full">
                            <LineChart data={formattedHrHistory}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="time" tick={{ fontSize: 12 }} />
                                <YAxis domain={[50, 150]} tick={{ fontSize: 12 }} />
                                <ChartTooltip 
                                    content={<ChartTooltipContent />}
                                    cursor={false}
                                />
                                <Line type="monotone" dataKey="hr" strokeWidth={2} stroke="var(--color-hr)" dot={false} />
                            </LineChart>
                        </ChartContainer>
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>
    </main>
  );
}
