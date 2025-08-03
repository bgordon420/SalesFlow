import { useState, useRef, useEffect, ReactNode } from "react";
import { Phone, MessageSquare, Edit, Trash2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SwipeAction {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  onClick: () => void;
}

interface SwipeableCardProps {
  children: ReactNode;
  actions?: SwipeAction[];
  onSwipe?: (direction: 'left' | 'right') => void;
  className?: string;
}

export function SwipeableCard({ 
  children, 
  actions = [], 
  onSwipe,
  className 
}: SwipeableCardProps) {
  const [offset, setOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const startX = useRef(0);
  const currentX = useRef(0);

  const defaultActions: SwipeAction[] = [
    {
      id: 'call',
      label: 'Call',
      icon: Phone,
      color: 'bg-green-500 text-white',
      onClick: () => console.log('Call action'),
    },
    {
      id: 'message',
      label: 'Message',
      icon: MessageSquare,
      color: 'bg-blue-500 text-white',
      onClick: () => console.log('Message action'),
    },
    {
      id: 'edit',
      label: 'Edit',
      icon: Edit,
      color: 'bg-orange-500 text-white',
      onClick: () => console.log('Edit action'),
    },
    {
      id: 'delete',
      label: 'Delete',
      icon: Trash2,
      color: 'bg-red-500 text-white',
      onClick: () => console.log('Delete action'),
    },
  ];

  const swipeActions = actions.length > 0 ? actions : defaultActions;

  const handleStart = (clientX: number) => {
    setIsDragging(true);
    startX.current = clientX;
    currentX.current = clientX;
  };

  const handleMove = (clientX: number) => {
    if (!isDragging) return;

    currentX.current = clientX;
    const diff = currentX.current - startX.current;
    
    // Only allow left swipe to reveal actions
    if (diff < 0) {
      setOffset(Math.max(diff, -120)); // Limit to action button width
    } else {
      setOffset(Math.min(diff, 0));
    }
  };

  const handleEnd = () => {
    if (!isDragging) return;

    setIsDragging(false);
    const diff = currentX.current - startX.current;
    const threshold = 60;

    if (Math.abs(diff) > threshold) {
      if (diff < 0) {
        // Swiped left - show actions
        setOffset(-120);
        setShowActions(true);
        onSwipe?.('left');
      } else {
        // Swiped right - hide actions
        setOffset(0);
        setShowActions(false);
        onSwipe?.('right');
      }
    } else {
      // Snap back
      setOffset(showActions ? -120 : 0);
    }
  };

  // Touch events
  const handleTouchStart = (e: React.TouchEvent) => {
    handleStart(e.touches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    handleMove(e.touches[0].clientX);
  };

  const handleTouchEnd = () => {
    handleEnd();
  };

  // Mouse events for desktop testing
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    handleStart(e.clientX);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    handleMove(e.clientX);
  };

  const handleMouseUp = () => {
    handleEnd();
  };

  // Close actions when clicking elsewhere
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (cardRef.current && !cardRef.current.contains(event.target as Node)) {
        setOffset(0);
        setShowActions(false);
      }
    };

    if (showActions) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showActions]);

  const handleActionClick = (action: SwipeAction) => {
    action.onClick();
    setOffset(0);
    setShowActions(false);
  };

  return (
    <div 
      ref={cardRef}
      className="relative overflow-hidden bg-white"
    >
      {/* Action buttons (revealed when swiping left) */}
      <div 
        className="absolute top-0 right-0 h-full flex items-center"
        style={{ transform: `translateX(${120 + offset}px)` }}
      >
        {swipeActions.slice(0, 2).map((action, index) => (
          <Button
            key={action.id}
            className={cn(
              "h-full w-14 rounded-none flex flex-col items-center justify-center gap-1",
              action.color
            )}
            onClick={() => handleActionClick(action)}
          >
            <action.icon className="h-4 w-4" />
            <span className="text-xs font-medium">{action.label}</span>
          </Button>
        ))}
      </div>

      {/* Main card content */}
      <div
        className={cn(
          "transition-transform duration-200 ease-out",
          isDragging ? "transition-none" : "",
          className
        )}
        style={{ 
          transform: `translateX(${offset}px)`,
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={isDragging ? handleMouseMove : undefined}
        onMouseUp={isDragging ? handleMouseUp : undefined}
        onMouseLeave={isDragging ? handleMouseUp : undefined}
      >
        {children}
      </div>

      {/* Swipe hint indicator */}
      {!showActions && (
        <div className="absolute top-1/2 right-4 transform -translate-y-1/2 opacity-30">
          <div className="flex space-x-1">
            <div className="w-1 h-1 bg-gray-400 rounded-full animate-pulse" />
            <div className="w-1 h-1 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
            <div className="w-1 h-1 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
          </div>
        </div>
      )}
    </div>
  );
}