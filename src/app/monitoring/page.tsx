'use client';

import { useState, useEffect, useRef } from 'react';
import { SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarInset, SidebarMenu, SidebarMenuItem } from '@/components/ui/sidebar';
import { Header } from '@/components/layout/header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { ChartContainer, ChartConfig } from '@/components/ui/chart';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as ChartTooltip } from 'recharts';
import { Rocket, Home, HeartPulse, Thermometer, AirVent, Video, VideoOff } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

type VitalStatus = 'normal' | 'caution' | 'critical';

type VitalSigns = {
  heartRate: number;
  spo2: number;
  temperature: number;
};

const chartConfig = {
  heartRate: {
    label: 'Heart Rate',
    color: 'hsl(var(--primary))',
  },
} satisfies ChartConfig;

export default function MonitoringPage() {
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [vitals, setVitals] = useState<VitalSigns | null>(null);
  const [vitalStatus, setVitalStatus] = useState<VitalStatus>('normal');
  const [hrHistory, setHrHistory] = useState<{ time: string; hr: number }[]>([]);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    const getCameraPermission = async () => {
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
          description: 'Please enable camera permissions in your browser settings to use this app.',
        });
      }
    };

    getCameraPermission();
    
    // Cleanup function to stop video stream
    return () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    };
  }, [toast]);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isMonitoring) {
      interval = setInterval(() => {
        // Simulate vital sign fluctuations
        setVitals(prevVitals => {
          const newHeartRate = (prevVitals?.heartRate || 80) + Math.floor(Math.random() * 7) - 3;
          const newSpo2 = Math.min(100, (prevVitals?.spo2 || 98) + Math.random() * 1 - 0.5);
          const newTemp = (prevVitals?.temperature || 37) + Math.random() * 0.2 - 0.1;

          const newVitals = {
            heartRate: Math.max(40, Math.min(130, newHeartRate)),
            spo2: Math.max(85, newSpo2),
            temperature: Math.max(36, Math.min(39.5, newTemp)),
          };
          
          // Determine status
          if (newVitals.heartRate > 120 || newVitals.heartRate < 40 || newVitals.spo2 < 90 || newVitals.temperature > 38.5) {
            setVitalStatus('critical');
          } else if (newVitals.heartRate > 100 || newVitals.spo2 < 94) {
            setVitalStatus('caution');
          } else {
            setVitalStatus('normal');
          }

          // Update HR history
          const now = new Date();
          setHrHistory(prevHistory => [...prevHistory.slice(-29), { time: `${now.getHours()}:${now.getMinutes()}:${now.getSeconds()}`, hr: newVitals.heartRate }]);

          return newVitals;
        });
      }, 2000);
    } else {
        setVitals(null);
        setHrHistory([]);
        setVitalStatus('normal');
    }

    return () => clearInterval(interval);
  }, [isMonitoring]);

  const handleToggleMonitoring = () => {
    if (!hasCameraPermission) {
      toast({
        variant: 'destructive',
        title: 'Cannot Start Monitoring',
        description: 'Camera permission is required to start monitoring.',
      });
      return;
    }
    setIsMonitoring(prev => !prev);
  };
  
  const getStatusColor = () => {
    switch (vitalStatus) {
      case 'critical':
        return 'bg-red-500 border-red-700';
      case 'caution':
        return 'bg-yellow-400 border-yellow-600';
      case 'normal':
      default:
        return 'bg-green-500 border-green-700';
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
          <SidebarMenu>
            <SidebarMenuItem>
                <Link href="/" className="flex items-center gap-2 p-2 mx-2 rounded-md hover:bg-sidebar-accent">
                    <Home className="h-5 w-5" />
                    <span>Landslide Search</span>
                </Link>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <Header />
        <main className="flex-1 p-4 lg:p-6 h-[calc(100vh-3.5rem)] lg:h-[calc(100vh-3.75rem)]">
          <div className="h-full flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <h1 className="text-2xl font-bold">Remote Vital Sign Monitoring</h1>
              <Button onClick={handleToggleMonitoring} size="lg" disabled={hasCameraPermission === null}>
                {isMonitoring ? "Stop Monitoring" : "Monitor Target"}
              </Button>
            </div>

            <div className="grid md:grid-cols-3 gap-4 flex-1">
              <div className="md:col-span-2 relative flex flex-col gap-4">
                  <Card className="flex-1">
                    <CardContent className="p-2 h-full">
                        <div className="relative h-full w-full bg-black rounded-md overflow-hidden flex items-center justify-center">
                            <video ref={videoRef} className="w-full aspect-video rounded-md" autoPlay muted playsInline />
                            {isMonitoring && (
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-64 border-4 border-dashed border-primary animate-pulse">
                                    <p className="text-white bg-primary/80 text-center font-bold">ROI: Forehead</p>
                                </div>
                            )}
                            {!hasCameraPermission && (
                               <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 text-white">
                                    <VideoOff className="h-16 w-16 mb-4"/>
                                    <h2 className="text-xl font-bold">Camera Not Available</h2>
                                    <p className="text-muted-foreground">Please grant camera permissions.</p>
                               </div>
                            )}
                        </div>
                    </CardContent>
                  </Card>
              </div>

              <div className="flex flex-col gap-4">
                <Alert className={cn("transition-colors", getStatusColor())}>
                    <AlertTitle className="text-white font-bold text-lg">
                        {vitalStatus === 'normal' && "Vitals Stable"}
                        {vitalStatus === 'caution' && "Caution Advised"}
                        {vitalStatus === 'critical' && "Critical Alert"}
                    </AlertTitle>
                    <AlertDescription className="text-white/90">
                        {isMonitoring ? "Continuously monitoring target." : "Standing by."}
                    </AlertDescription>
                </Alert>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><HeartPulse/> Heart Rate (BPM)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-6xl font-bold">{vitals ? vitals.heartRate.toFixed(0) : '--'}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><AirVent/> SpO₂ (%)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-6xl font-bold">{vitals ? vitals.spo2.toFixed(1) : '--'}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Thermometer/> Temperature (°C)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-6xl font-bold">{vitals ? vitals.temperature.toFixed(1) : '--'}</p>
                  </CardContent>
                </Card>
              </div>
            </div>
             <Card>
                <CardHeader>
                    <CardTitle>HR History (Last 60s)</CardTitle>
                </CardHeader>
                <CardContent>
                    <ChartContainer config={chartConfig} className="h-[150px] w-full">
                        <AreaChart data={hrHistory} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border) / 0.5)" />
                            <XAxis dataKey="time" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} tickLine={false} axisLine={false} />
                            <YAxis domain={[40, 140]} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} tickLine={false} axisLine={false} />
                            <ChartTooltip 
                                cursor={{fill: 'hsl(var(--accent) / 0.2)'}}
                                contentStyle={{background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))'}}
                            />
                            <Area type="monotone" dataKey="hr" stroke="hsl(var(--primary))" fill="hsl(var(--primary) / 0.3)" />
                        </AreaChart>
                    </ChartContainer>
                </CardContent>
             </Card>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
