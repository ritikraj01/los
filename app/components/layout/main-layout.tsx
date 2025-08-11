"use client";

import { ReactNode, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/lib/auth';
import { Sidebar } from './sidebar';
import { Navbar } from './navbar';
import { Toaster } from '@/app/components/ui/toaster';
import { Circle } from 'lucide-react';

interface MainLayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  const [isMobile, setIsMobile] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);

    if (!isAuthenticated) {
      router.push("/signin");
    }
  }, [isAuthenticated, router]);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const getAvailabilityColor = (availability?: string) => {
    return availability === 'ACTIVE' ? 'text-green-500' : 'text-red-500';
  };

  // Don't render until client-side authentication is checked
  if (!isMounted || !isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {isMobile ? (
        <>
          <Sidebar />
          <div className="flex-1 flex flex-col pt-16">
            {/* Availability indicator for mobile */}
            <div className="flex items-center justify-end px-4 py-2 bg-muted/50">
              <div className="flex items-center gap-2">
                <Circle className={`h-3 w-3 ${getAvailabilityColor(user.availability)} fill-current`} />
                <span className="text-xs text-muted-foreground">
                  {user.availability === 'ACTIVE' ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
            <main className="flex-1 p-6 overflow-auto">
              {children}
            </main>
          </div>
        </>
      ) : (
        <div className="flex flex-col">
          <Navbar />
          <main className="flex-1 p-6 overflow-auto">
            {children}
          </main>
        </div>
      )}
      <Toaster />
    </div>
  );
}