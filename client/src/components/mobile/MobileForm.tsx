import { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

interface MobileFormProps {
  title: string;
  children: ReactNode;
  onSubmit?: () => void;
  submitText?: string;
  isSubmitting?: boolean;
  className?: string;
}

export function MobileForm({
  title,
  children,
  onSubmit,
  submitText = "Save",
  isSubmitting = false,
  className
}: MobileFormProps) {
  const isMobile = useIsMobile();

  if (!isMobile) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          {children}
          {onSubmit && (
            <div className="mt-6">
              <Button 
                onClick={onSubmit} 
                disabled={isSubmitting}
                className="w-full"
              >
                {isSubmitting ? "Saving..." : submitText}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={cn("mobile-container", className)}>
      <Card className="mobile-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">{title}</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {children}
          {onSubmit && (
            <div className="mt-6">
              <Button 
                onClick={onSubmit} 
                disabled={isSubmitting}
                className="w-full h-12 text-base"
                size="lg"
              >
                {isSubmitting ? "Saving..." : submitText}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}