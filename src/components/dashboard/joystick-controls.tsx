'use client';

import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function JoystickControls() {
  return (
    <div className="flex justify-center items-center">
      <div className="grid grid-cols-3 grid-rows-3 gap-1 w-32">
        <div className="col-start-2 row-start-1 flex justify-center">
          <Button variant="outline" size="icon" aria-label="Move forward">
            <ChevronUp className="h-5 w-5" />
          </Button>
        </div>
        <div className="col-start-1 row-start-2 flex justify-center">
          <Button variant="outline" size="icon" aria-label="Move left">
            <ChevronLeft className="h-5 w-5" />
          </Button>
        </div>
        <div className="col-start-3 row-start-2 flex justify-center">
          <Button variant="outline" size="icon" aria-label="Move right">
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>
        <div className="col-start-2 row-start-3 flex justify-center">
          <Button variant="outline" size="icon" aria-label="Move backward">
            <ChevronDown className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
