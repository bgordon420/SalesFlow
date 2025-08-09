import { Link, useLocation } from "wouter";
import { HardHat, BarChart3, Users, Briefcase, MessageSquare, FileText, FileBarChart, Hammer, Search, Command, Shield } from "lucide-react";
import { permissionManager, Permission } from "@/lib/permissions";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/", icon: BarChart3 },
  { name: "Clients", href: "/clients", icon: Users },
  { name: "Projects", href: "/projects", icon: Briefcase },
  { name: "Communications", href: "/communications", icon: MessageSquare },
  { name: "Documents", href: "/documents", icon: FileText },
  { name: "Field Tools", href: "/field-tools", icon: Hammer },
  { name: "Reports", href: "/reports", icon: FileBarChart },
  { name: "Audit Logs", href: "/audit-logs", icon: Shield, requiresPermission: Permission.VIEW_AUDIT_LOGS },
];

export default function Sidebar() {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      {/* Mobile menu button */}
      <div className="sticky top-0 z-10 md:hidden pl-1 pt-1 sm:pl-3 sm:pt-3 bg-gray-50">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setMobileMenuOpen(true)}
          className="h-12 w-12"
        >
          <Menu className="h-6 w-6" />
        </Button>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden md:flex md:w-72 md:flex-col md:fixed md:inset-y-0">
        <div className="flex-1 flex flex-col min-h-0 bg-white/95 backdrop-blur-xl border-r border-gray-200/50 shadow-xl">
          <div className="flex items-center h-20 flex-shrink-0 px-6 modern-gradient">
            <HardHat className="text-white text-2xl mr-4" />
            <div className="flex flex-col">
              <h1 className="text-white text-xl font-bold tracking-tight">FloorPro</h1>
              <span className="text-white/80 text-sm font-medium">CRM Suite</span>
            </div>
          </div>
          <div className="flex-1 flex flex-col overflow-y-auto bg-gradient-to-b from-white to-gray-50/50">
            <nav className="flex-1 px-4 py-6 space-y-2">
              {/* Global Search Indicator */}
              <div className="px-4 py-3 mb-4 bg-gray-100/60 rounded-xl border border-gray-200/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center text-sm text-gray-600">
                    <Search className="mr-2 h-4 w-4" />
                    <span>Quick Search</span>
                  </div>
                  <div className="flex items-center text-xs text-gray-500 bg-white px-2 py-1 rounded-md border">
                    <Command className="h-3 w-3 mr-1" />
                    <span>K</span>
                  </div>
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  N-Client • P-Project • C-Comm • T-Call
                </div>
              </div>

              {navigation.map((item) => {
                // Check if user has required permission for this nav item
                if (item.requiresPermission && !permissionManager.hasPermission(item.requiresPermission)) {
                  return null;
                }
                
                const isActive = location === item.href;
                return (
                  <Link key={item.name} href={item.href}>
                    <div
                      className={cn(
                        "group flex items-center px-4 py-3 text-sm font-medium rounded-xl cursor-pointer transition-all duration-200",
                        isActive
                          ? "bg-gradient-to-r from-primary to-primary/90 text-white shadow-md scale-[1.02]"
                          : "text-gray-700 hover:bg-white hover:text-gray-900 hover:shadow-sm"
                      )}
                    >
                      <item.icon
                        className={cn(
                          "mr-4 h-5 w-5",
                          isActive ? "text-white" : "text-gray-500 group-hover:text-gray-700"
                        )}
                      />
                      {item.name}
                    </div>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 flex z-40 md:hidden">
          <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white">
            <div className="absolute top-0 right-0 -mr-12 pt-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileMenuOpen(false)}
                className="text-white"
              >
                <X className="h-6 w-6" />
              </Button>
            </div>
            <div className="flex-1 h-0 pt-5 pb-4 overflow-y-auto">
              <div className="flex-shrink-0 flex items-center px-4">
                <HardHat className="text-primary text-xl mr-3" />
                <h1 className="text-primary text-lg font-semibold">FloorPro CRM</h1>
              </div>
              <nav className="mt-5 px-2 space-y-1">
                {navigation.map((item) => {
                  // Check if user has required permission for this nav item
                  if (item.requiresPermission && !permissionManager.hasPermission(item.requiresPermission)) {
                    return null;
                  }
                  
                  const isActive = location === item.href;
                  return (
                    <Link key={item.name} href={item.href}>
                      <div
                        className={cn(
                          "group flex items-center px-2 py-2 text-base font-medium rounded-md cursor-pointer",
                          isActive
                            ? "bg-primary/10 text-primary"
                            : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                        )}
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <item.icon
                          className={cn(
                            "mr-4 text-lg",
                            isActive ? "text-primary" : "text-gray-400"
                          )}
                        />
                        {item.name}
                      </div>
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
