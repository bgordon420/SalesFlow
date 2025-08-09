import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useGlobalSearch } from "@/hooks/useGlobalSearch";
import { 
  ArrowLeft, 
  Search, 
  Menu, 
  Home, 
  Users, 
  Briefcase, 
  MessageSquare, 
  FolderOpen,
  Settings,
  Wrench
} from "lucide-react";

interface MobileHeaderProps {
  title: string;
  showBack?: boolean;
  showSearch?: boolean;
  showGlobalSearch?: boolean;
  showMenu?: boolean;
}

export function MobileHeader({ 
  title, 
  showBack = false, 
  showSearch = false, 
  showGlobalSearch = false,
  showMenu = true 
}: MobileHeaderProps) {
  const [location] = useLocation();
  const { openSearch } = useGlobalSearch();

  const navigationItems = [
    { href: "/dashboard", icon: Home, label: "Dashboard" },
    { href: "/clients", icon: Users, label: "Clients" },
    { href: "/projects", icon: Briefcase, label: "Projects" },
    { href: "/communications", icon: MessageSquare, label: "Communications" },
    { href: "/documents", icon: FolderOpen, label: "Documents" },
    { href: "/field-tools", icon: Wrench, label: "Field Tools" },
  ];

  return (
    <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-4 py-3">
      <div className="flex items-center justify-between">
        {/* Left Side */}
        <div className="flex items-center gap-3">
          {showBack && (
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
          )}
          {showMenu && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <Menu className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                {navigationItems.map((item) => (
                  <DropdownMenuItem key={item.href} asChild>
                    <Link 
                      href={item.href}
                      className={`flex items-center gap-2 ${
                        location === item.href ? 'bg-blue-50 text-blue-700' : ''
                      }`}
                    >
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {/* Center */}
        <div className="flex-1 text-center">
          <h1 className="text-lg font-semibold truncate">{title}</h1>
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-2">
          {showGlobalSearch && (
            <Button variant="ghost" size="sm" onClick={openSearch}>
              <Search className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}