'use client';

import {Button} from '@/components/ui/button';

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-6xl">
          Welcome to your New App
        </h1>
        <p className="mt-6 text-lg leading-8 text-muted-foreground">
          This is a fresh starting point. What would you like to build today?
        </p>
        <div className="mt-10 flex items-center justify-center gap-x-6">
          <Button>Get Started</Button>
        </div>
      </div>
    </main>
  );
}
