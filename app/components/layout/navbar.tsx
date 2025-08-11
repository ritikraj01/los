"use client";

import Link from 'next/link';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/app/lib/auth';
import { useDataStore } from '@/app/lib/data';
import { UserType, Availability } from '@/app/types';
import { Button } from '@/app/components/ui/button';
import { ThemeToggle } from '../theme-toggle';
import rft from '@/public/rft.png';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/app/components/ui/dropdown-menu';
import { Switch } from '@/app/components/ui/switch';
import { BellRing, LogOut, Settings, User, Circle } from 'lucide-react';
import { useToast } from '@/app/hooks/use-toast';
import Image from 'next/image';

export function Navbar() {
  const pathname = usePathname();
  const { user, logout, refreshUser } = useAuth();
  const { updateAvailability } = useDataStore();
  const { toast } = useToast();
  const [isUpdatingAvailability, setIsUpdatingAvailability] = useState(false);

  const isAdmin = Array.isArray(user?.userType)
    ? user.userType.includes(UserType.ADMIN) || user.userType.includes(UserType.SUPER_ADMIN)
    : user?.userType === UserType.ADMIN || user?.userType === UserType.SUPER_ADMIN;

  const handleAvailabilityChange = async (checked: boolean) => {
    if (isUpdatingAvailability || !user) return;

    setIsUpdatingAvailability(true);
    try {
      const newAvailability = checked ? Availability.ACTIVE : Availability.NOT_ACTIVE;
      const success = await updateAvailability(user.id, newAvailability);

      if (success) {
        // Refresh user data to get updated availability
        await refreshUser(user.id);

        toast({
          title: 'Availability Updated',
          description: `You are now ${checked ? 'active' : 'inactive'}`,
        });
      } else {
        throw new Error('Failed to update availability');
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update availability',
        variant: 'destructive',
      });
    } finally {
      setIsUpdatingAvailability(false);
    }
  };

  const getAvailabilityColor = (availability?: string) => {
    return availability === 'ACTIVE' ? 'text-green-500' : 'text-red-500';
  };

  const getAvailabilityText = (availability?: string) => {
    return availability === 'ACTIVE' ? 'Active' : 'Inactive';
  };

  return (
    <nav className="border-b bg-background">
      <div className="flex h-16 items-center px-6 justify-between">
        {/* Left section: Logo + Navigation */}
        <div className="flex items-center gap-8">
          {/* Logo */}
          <Link href="/dashboard">
            <div className="h-10 flex items-center">
              <Image
                src={rft}
                alt="Regal Fintech"
                width={200}
                height={100}
                className="mr-2"
                priority
              />
            </div>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center gap-6">
            <Link
              href="/dashboard"
              className={`text-sm font-medium transition-colors hover:text-primary ${pathname === '/dashboard' ? 'text-primary' : 'text-muted-foreground'
                }`}
            >
              Dashboard
            </Link>
            {Array.isArray(user?.userType)
              ? !(
                user.userType.length === 1 &&
                String(user.userType[0]).toUpperCase() === "SUPER_ADMIN"
              ) && (
                <Link
                  href="/applications"
                  className={`text-sm font-medium transition-colors hover:text-primary ${pathname === '/applications' ? 'text-primary' : 'text-muted-foreground'
                    }`}
                >
                  Applications
                </Link>
              )
              : String(user?.userType).toUpperCase() !== "SUPER_ADMIN" && (
                <Link
                  href="/applications"
                  className={`text-sm font-medium transition-colors hover:text-primary ${pathname === '/applications' ? 'text-primary' : 'text-muted-foreground'
                    }`}
                >
                  Applications
                </Link>
              )
            }
            {isAdmin && (
              <Link
                href="/employees"
                className={`text-sm font-medium transition-colors hover:text-primary ${pathname === '/employees' ? 'text-primary' : 'text-muted-foreground'
                  }`}
              >
                Employees
              </Link>
            )}

          </div>
        </div>

        {/* Right section: Actions */}
        <div className="flex items-center gap-4">
          <ThemeToggle />

          <Button variant="outline" size="icon" className="rounded-full">
            <BellRing className="h-5 w-5" />
            <span className="sr-only">Notifications</span>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" className="rounded-full relative">
                <User className="h-5 w-5" />
                {/* Availability indicator */}
                <Circle
                  className={`absolute -top-1 -right-1 h-3 w-3 ${getAvailabilityColor(user?.availability)} fill-current`}
                />
                <span className="sr-only">User menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              <DropdownMenuLabel className="flex flex-col">
                <span>{user?.username}</span>
                <span className="text-xs text-muted-foreground">{
                  Array.isArray(user?.userType)
                    ? user.userType.map(type => String(type).toUpperCase()).join(", ")
                    : user?.userType ? String(user.userType).toUpperCase() : ""
                }</span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />

              {/* Availability Toggle */}
              <div className="px-2 py-2">
                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">Availability</span>
                    <span className={`text-xs ${getAvailabilityColor(user?.availability)}`}>
                      {getAvailabilityText(user?.availability)}
                    </span>
                  </div>
                  <Switch
                    checked={user?.availability === 'ACTIVE'}
                    onCheckedChange={handleAvailabilityChange}
                    disabled={isUpdatingAvailability}
                  />
                </div>
              </div>

              <DropdownMenuSeparator />

              <DropdownMenuItem asChild>
                <Link href="/profile" className="flex items-center">
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Settings className="mr-2 h-4 w-4" />
                <span>Settings</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={logout}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Logout</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </nav>
  );
}