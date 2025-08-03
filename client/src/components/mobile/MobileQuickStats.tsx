import { TrendingUp, DollarSign, Users, Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { useIsMobile } from "@/hooks/use-mobile";

export function MobileQuickStats() {
  const isMobile = useIsMobile();
  
  // Fetch stats data
  const { data: clients } = useQuery({
    queryKey: ["/api/clients"],
  });

  const { data: projects } = useQuery({
    queryKey: ["/api/projects"],
  });

  const { data: communications } = useQuery({
    queryKey: ["/api/communications"],
  });

  if (!isMobile) return null;

  // Calculate stats
  const totalClients = clients?.length || 0;
  const activeProjects = projects?.filter((p: any) => p.status === 'awarded' || p.status === 'proposal')?.length || 0;
  const totalPipelineValue = projects?.reduce((sum: number, p: any) => sum + (p.value || 0), 0) || 0;
  const recentCommunications = communications?.filter((c: any) => {
    const dayAgo = Date.now() - (24 * 60 * 60 * 1000);
    return new Date(c.createdAt).getTime() > dayAgo;
  })?.length || 0;

  const stats = [
    {
      label: "Active Projects",
      value: activeProjects.toString(),
      icon: TrendingUp,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      label: "Pipeline Value",
      value: `$${Math.round(totalPipelineValue / 1000)}K`,
      icon: DollarSign,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      label: "Total Clients",
      value: totalClients.toString(),
      icon: Users,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      label: "Today's Activity",
      value: recentCommunications.toString(),
      icon: Clock,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
    },
  ];

  return (
    <div className="mobile-container">
      <div className="grid grid-cols-2 gap-3 mb-6">
        {stats.map((stat) => (
          <Card key={stat.label} className="mobile-card">
            <CardContent className="p-3">
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-lg ${stat.bgColor} flex items-center justify-center flex-shrink-0`}>
                  <stat.icon className={`w-4 h-4 ${stat.color}`} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-lg font-bold text-gray-900">{stat.value}</div>
                  <div className="text-xs text-gray-600 truncate">{stat.label}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}