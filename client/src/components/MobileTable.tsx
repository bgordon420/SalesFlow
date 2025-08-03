import { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";

interface MobileTableProps {
  children: ReactNode;
  className?: string;
}

interface MobileRowProps {
  children: ReactNode;
  className?: string;
}

interface MobileFieldProps {
  label: string;
  children: ReactNode;
  className?: string;
}

export function MobileTable({ children, className = "" }: MobileTableProps) {
  return (
    <div className={`md:hidden space-y-3 ${className}`}>
      {children}
    </div>
  );
}

export function MobileRow({ children, className = "" }: MobileRowProps) {
  return (
    <Card className={`hover:shadow-md transition-shadow ${className}`}>
      <CardContent className="p-4">
        <div className="space-y-2">
          {children}
        </div>
      </CardContent>
    </Card>
  );
}

export function MobileField({ label, children, className = "" }: MobileFieldProps) {
  return (
    <div className={`flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 ${className}`}>
      <span className="text-sm font-medium text-gray-600">{label}:</span>
      <div className="text-sm text-gray-900">{children}</div>
    </div>
  );
}