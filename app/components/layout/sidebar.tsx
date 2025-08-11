"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/app/lib/utils';
import { useAuth } from '@/app/lib/auth';
import { UserType } from '@/app/types';
import { Button } from '@/app/components/ui/button';
import { useState } from 'react';
import {
  Briefcase,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Users,
  User as UserRound,
  ClipboardList,
  Circle
} from 'lucide-react';

interface SidebarItemProps {
  icon: React.ReactNode;
  title: string;
  href: string;
  active?: boolean;
  onClick?: () => void;
}

const SidebarItem = ({
  icon,
  title,
  href,
  active,
  onClick,
}: SidebarItemProps) => {
  return (
    <Link
      href={href}
      className={cn(
        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all',
        active
          ? 'bg-primary text-primary-foreground shadow-sm'
          : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
      )}
      onClick={onClick}
    >
      {icon}
      <span className="flex-1">{title}</span>
    </Link>
  );
};

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const toggleSidebar = () => {
    setCollapsed(!collapsed);
  };

  const getAvailabilityColor = (availability?: string) => {
    return availability === 'ACTIVE' ? 'text-green-500' : 'text-red-500';
  };

  const getAvailabilityText = (availability?: string) => {
    return availability === 'ACTIVE' ? 'Active' : 'Inactive';
  };

  const navigation = [
    {
      name: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
      showFor: [UserType.SALES_MAKER, UserType.SALES_CHECKER, UserType.CREDIT_CHECKER, UserType.ADMIN, UserType.SUPER_ADMIN],
    },
    {
      name: "Applications",
      href: "/applications",
      icon: ClipboardList,
      showFor: [UserType.SALES_MAKER, UserType.SALES_CHECKER, UserType.ADMIN],
    },
    {
      name: "Profile",
      href: "/profile",
      icon: UserRound,
      showFor: [UserType.SALES_MAKER, UserType.SALES_CHECKER, UserType.CREDIT_CHECKER, UserType.ADMIN, UserType.SUPER_ADMIN],
    },
    {
      name: "Employees",
      href: "/employees",
      icon: Users,
      showFor: [UserType.ADMIN, UserType.SUPER_ADMIN],
    },

  ];

  const filteredNavigation = user
    ? navigation.filter(item => Array.isArray(user.userType) ? user.userType.some(type => item.showFor.includes(type)) : item.showFor.includes(user.userType))
    : [];

  return (
    <div
      className={cn(
        'fixed top-0 left-0 z-40 h-screen border-r bg-background transition-all duration-300 ease-in-out md:hidden',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      <div className="flex h-16 items-center border-b px-4">
        <Link href="/dashboard" className="flex items-center gap-2">
          <Briefcase className="h-6 w-6 text-primary" />
          {!collapsed && (
            <span className="text-lg font-semibold">LOS</span>
          )}
        </Link>
        <Button
          variant="ghost"
          size="icon"
          className="ml-auto"
          onClick={toggleSidebar}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>
      <div className="flex flex-col h-[calc(100vh-4rem)] p-4">
        <div className="flex-1 space-y-2">
          {filteredNavigation.map((item) => (
            <SidebarItem
              key={item.name}
              icon={<item.icon className="h-4 w-4" />}
              title={item.name}
              href={item.href}
              active={pathname === item.href}
            />
          ))}
        </div>

        {/* User Status Section */}
        {!collapsed && user && (
          <div className="border-t pt-4 mb-4">
            <div className="flex items-center gap-2 mb-2">
              <Circle className={`h-3 w-3 ${getAvailabilityColor(user.availability)} fill-current`} />
              <span className="text-xs text-muted-foreground">
                {getAvailabilityText(user.availability)}
              </span>
            </div>
            <div className="text-xs text-muted-foreground truncate">
              {user.username}
            </div>
          </div>
        )}

        <Button
          variant="ghost"
          className="w-full justify-start"
          onClick={logout}
        >
          <LogOut className="h-4 w-4 mr-2" />
          {!collapsed && <span>Logout</span>}
        </Button>
      </div>
    </div>
  );
}