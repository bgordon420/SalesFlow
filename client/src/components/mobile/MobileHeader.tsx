import { useState } from "react";
import { Menu, Bell, Search, User, Settings, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useIsMobile } from "@/hooks/use-mobile";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { GlobalSearch } from "@/components/GlobalSearch";

interface MobileHeaderProps {
  title: string;
  onMenuClick?: () => void;
  showSearch?: boolean;
  showGlobalSearch?: boolean;
  showBack?: boolean;
  onBackClick?: () => void;
  onSearchChange?: (value: string) => void;
  searchValue?: string;
  searchPlaceholder?: string;
}

export function MobileHeader({ 
  title, 
  onMenuClick, 
  showSearch = false,
  showGlobalSearch = false,
  showBack = false,
  onBackClick,
  onSearchChange,
  searchValue,
  searchPlaceholder = "Search..."
}: MobileHeaderProps) {
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const isMobile = useIsMobile();
  const { user } = useAuth();

  if (!isMobile) return null;

  return (
    <div className="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-sm">
      {/* Main header */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          {/* Back or Menu button */}
          {showBack ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={onBackClick || (() => {
                if (window.history.length > 1) {
                  window.history.back();
                } else {
                  window.location.href = '/';
                }
              })}
              className="p-2"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={onMenuClick}
              className="p-2"
            >
              <Menu className="h-5 w-5" />
            </Button>
          )}

          {/* Title */}
          <h1 className="text-lg font-semibold text-gray-900 truncate">
            {title}
          </h1>
        </div>

        {/* Right side actions */}
        <div className="flex items-center gap-2">
          {/* Search toggle */}
          {showSearch && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowMobileSearch(!showMobileSearch)}
              className={cn(
                "p-2",
                showMobileSearch && "bg-gray-100"
              )}
            >
              <Search className="h-5 w-5" />
            </Button>
          )}

          {/* Notifications */}
          <Button variant="ghost" size="sm" className="p-2 relative">
            <Bell className="h-5 w-5" />
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
            >
              3
            </Badge>
          </Button>

          {/* User avatar */}
          <Button variant="ghost" size="sm" className="p-2">
            {user && user.profileImageUrl ? (
              <img
                src={user.profileImageUrl}
                alt={user.firstName || "User"}
                className="h-6 w-6 rounded-full object-cover"
              />
            ) : (
              <User className="h-5 w-5" />
            )}
          </Button>
        </div>
      </div>

      {/* Mobile search bar */}
      {showMobileSearch && showSearch && (
        <div className="px-4 pb-3">
          {showGlobalSearch ? (
            <GlobalSearch placeholder="Search clients and projects..." />
          ) : (
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="text"
                placeholder={searchPlaceholder}
                value={searchValue || ""}
                onChange={(e) => onSearchChange?.(e.target.value)}
                className="pl-10 pr-4"
                autoFocus
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}