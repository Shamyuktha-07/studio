import { Rocket } from "lucide-react";
import Link from 'next/link';
import { SidebarTrigger } from "@/components/ui/sidebar";

export function Header() {
  return (
    <header className="flex h-14 items-center gap-4 border-b bg-card px-4 lg:h-[60px] lg:px-6 sticky top-0 z-30">
      <SidebarTrigger className="md:hidden" />
      <Link href="/" className="flex items-center gap-2 font-semibold">
        <Rocket className="h-6 w-6 text-primary" />
        <span className="text-lg">Landslide Locator</span>
      </Link>
    </header>
  );
}
