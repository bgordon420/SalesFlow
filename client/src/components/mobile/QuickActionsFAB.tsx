import { useState } from "react";
import { Plus, Phone, MessageSquare, Camera, MapPin, Mic, X, Hammer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import { Link } from "wouter";
import { cn } from "@/lib/utils";

interface QuickAction {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  onClick?: () => void;
  color: string;
}

const quickActions: QuickAction[] = [
  {
    id: "add-client",
    label: "Add Client",
    icon: Plus,
    href: "/clients",
    color: "bg-blue-500 hover:bg-blue-600",
  },
  {
    id: "log-call",
    label: "Log Call",
    icon: Phone,
    href: "/communications",
    color: "bg-green-500 hover:bg-green-600",
  },
  {
    id: "quick-note",
    label: "Quick Note",
    icon: MessageSquare,
    href: "/communications",
    color: "bg-purple-500 hover:bg-purple-600",
  },
  {
    id: "photo-note",
    label: "Photo Note",
    icon: Camera,
    onClick: () => {
      // Will implement camera functionality
      console.log("Camera feature coming soon");
    },
    color: "bg-teal-500 hover:bg-teal-600",
  },
  {
    id: "location-check",
    label: "Check-in",
    icon: MapPin,
    onClick: () => {
      // Will implement location check-in
      console.log("Location check-in coming soon");
    },
    color: "bg-red-500 hover:bg-red-600",
  },
  {
    id: "voice-note",
    label: "Voice Note",
    icon: Mic,
    onClick: () => {
      // Will implement voice recording
      console.log("Voice recording coming soon");
    },
    color: "bg-indigo-500 hover:bg-indigo-600",
  },
  {
    id: "field-tools",
    label: "Field Tools",
    icon: Hammer,
    href: "/field-tools",
    color: "bg-orange-500 hover:bg-orange-600",
  },
];

export function QuickActionsFAB() {
  const [isOpen, setIsOpen] = useState(false);
  const isMobile = useIsMobile();

  if (!isMobile) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Action buttons */}
      <div className={cn(
        "flex flex-col-reverse gap-3 mb-3 transition-all duration-300",
        isOpen ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"
      )}>
        {quickActions.map((action, index) => (
          <div
            key={action.id}
            className={cn(
              "transition-all duration-300",
              isOpen 
                ? "translate-y-0 opacity-100" 
                : "translate-y-4 opacity-0"
            )}
            style={{ transitionDelay: `${index * 50}ms` }}
          >
            {action.href ? (
              <Link href={action.href}>
                <Button
                  size="lg"
                  className={cn(
                    "rounded-full w-14 h-14 shadow-lg",
                    action.color
                  )}
                  onClick={() => setIsOpen(false)}
                >
                  <action.icon className="h-6 w-6" />
                  <span className="sr-only">{action.label}</span>
                </Button>
              </Link>
            ) : (
              <Button
                size="lg"
                className={cn(
                  "rounded-full w-14 h-14 shadow-lg",
                  action.color
                )}
                onClick={() => {
                  action.onClick?.();
                  setIsOpen(false);
                }}
              >
                <action.icon className="h-6 w-6" />
                <span className="sr-only">{action.label}</span>
              </Button>
            )}
            
            {/* Label tooltip */}
            <div className="absolute right-16 top-1/2 -translate-y-1/2 bg-gray-900 text-white px-3 py-1 rounded-lg text-sm whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
              {action.label}
            </div>
          </div>
        ))}
      </div>

      {/* Main FAB button */}
      <Button
        size="lg"
        className="rounded-full w-16 h-16 bg-primary hover:bg-primary/90 shadow-lg"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? (
          <X className="h-6 w-6" />
        ) : (
          <Plus className="h-6 w-6" />
        )}
        <span className="sr-only">Quick Actions</span>
      </Button>
    </div>
  );
}