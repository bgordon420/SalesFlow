import { Users, Briefcase, DollarSign, TrendingUp, Clock, AlertTriangle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useIsMobile } from "@/hooks/use-mobile";
import { useQuery } from "@tanstack/react-query";

interface QuickStat {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  urgentCount?: number;
}

export function MobileQuickStats() {
  const isMobile = useIsMobile();

  // Fetch dashboard data
  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ["/api/dashboard"],
    enabled: isMobile,
  });

  if (!isMobile) return null;

  const stats: QuickStat[] = [
    {
      label: "Active Clients",
      value: (dashboardData as any)?.totalClients || 0,
      icon: Users,
      color: "text-blue-600",
      change: "+12%",
      changeType: "positive",
    },
    {
      label: "Active Projects", 
      value: (dashboardData as any)?.totalProjects || 0,
      icon: Briefcase,
      color: "text-green-600",
      change: "+8%",
      changeType: "positive",
      urgentCount: 3,
    },
    {
      label: "Revenue",
      value: (dashboardData as any)?.totalRevenue ? `$${((dashboardData as any).totalRevenue / 1000).toFixed(0)}k` : "$0",
      icon: DollarSign,
      color: "text-emerald-600",
      change: "+23%",
      changeType: "positive",
    },
    {
      label: "This Month",
      value: (dashboardData as any)?.monthlyRevenue ? `$${((dashboardData as any).monthlyRevenue / 1000).toFixed(0)}k` : "$0",
      icon: TrendingUp,
      color: "text-purple-600",
      change: "+15%",
      changeType: "positive",
    },
  ];

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-3 p-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-3">
              <div className="h-12 bg-gray-200 rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 p-4">
      {stats.map((stat, index) => (
        <Card key={index} className="relative overflow-hidden">
          <CardContent className="p-3">
            <div className="flex items-start justify-between mb-2">
              <div className={`p-2 rounded-lg bg-gray-50 ${stat.color}`}>
                <stat.icon className="h-4 w-4" />
              </div>
              
              {stat.urgentCount && (
                <Badge variant="destructive" className="h-5 px-2 text-xs">
                  {stat.urgentCount}
                </Badge>
              )}
            </div>
            
            <div className="space-y-1">
              <div className="text-xl font-bold text-gray-900">
                {stat.value}
              </div>
              <div className="text-xs text-gray-600 font-medium">
                {stat.label}
              </div>
              
              {stat.change && (
                <div className="flex items-center gap-1">
                  {stat.changeType === 'positive' ? (
                    <TrendingUp className="h-3 w-3 text-green-500" />
                  ) : stat.changeType === 'negative' ? (
                    <TrendingUp className="h-3 w-3 text-red-500 transform rotate-180" />
                  ) : (
                    <Clock className="h-3 w-3 text-gray-500" />
                  )}
                  <span 
                    className={`text-xs font-medium ${
                      stat.changeType === 'positive' 
                        ? 'text-green-600' 
                        : stat.changeType === 'negative' 
                        ? 'text-red-600' 
                        : 'text-gray-600'
                    }`}
                  >
                    {stat.change}
                  </span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}