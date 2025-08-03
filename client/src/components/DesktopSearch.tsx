import { GlobalSearch } from "@/components/GlobalSearch";
import { useIsMobile } from "@/hooks/use-mobile";

export function DesktopSearch() {
  const isMobile = useIsMobile();

  if (isMobile) return null;

  return (
    <div className="w-full max-w-md">
      <GlobalSearch placeholder="Search clients and projects..." />
    </div>
  );
}