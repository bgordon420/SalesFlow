import { Home, Users, Briefcase, MessageSquare, BarChart3, FileText } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Badge } from "@/components/ui/badge";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

const navigation: NavItem[] = [
  {
    name: "Dashboard",
    href: "/",
    icon: Home,
  },
  {
    name: "Clients",
    href: "/clients",
    icon: Users,
  },
  {
    name: "Projects",
    href: "/projects", 
    icon: Briefcase,
  },
  {
    name: "Communications",
    href: "/communications",
    icon: MessageSquare,
    badge: 2,
  },
  {
    name: "Reports",
    href: "/reports",
    icon: BarChart3,
  },
];

export function MobileBottomNav() {
  const [location] = useLocation();
  const isMobile = useIsMobile();

  if (!isMobile) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-200 shadow-lg">
      <div className="grid grid-cols-5 h-16">
        {navigation.map((item) => {
          const isActive = location === item.href || 
            (item.href !== "/" && location.startsWith(item.href));
          
          return (
            <Link key={item.name} href={item.href}>
              <div
                className={cn(
                  "flex flex-col items-center justify-center h-full relative transition-colors",
                  isActive
                    ? "text-primary bg-primary/5"
                    : "text-gray-500 hover:text-gray-700"
                )}
              >
                <div className="relative">
                  <item.icon 
                    className={cn(
                      "h-5 w-5",
                      isActive ? "text-primary" : "text-gray-400"
                    )} 
                  />
                  {item.badge && (
                    <Badge 
                      variant="destructive" 
                      className="absolute -top-2 -right-2 h-4 w-4 rounded-full p-0 flex items-center justify-center text-xs"
                    >
                      {item.badge}
                    </Badge>
                  )}
                </div>
                <span 
                  className={cn(
                    "text-xs mt-1 font-medium",
                    isActive ? "text-primary" : "text-gray-400"
                  )}
                >
                  {item.name}
                </span>
                
                {/* Active indicator */}
                {isActive && (
                  <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-8 h-1 bg-primary rounded-b-full" />
                )}
              </div>
            </Link>
          );
        })}
      </div>

      {/* Safe area for iPhones */}
      <div className="h-safe-area-inset-bottom bg-white" />
    </div>
  );
}