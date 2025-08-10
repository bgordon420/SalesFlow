import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MobileHeader } from "@/components/mobile/MobileHeader";
import { DesktopSearch } from "@/components/DesktopSearch";
import { permissionManager, Permission } from "@/lib/permissions";
import { logSystemAction, AuditAction } from "@/lib/auditLogger";
import { Button } from "@/components/ui/button";
import { AnalyticsExport } from "@/components/AnalyticsExport";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { RoleSwitcher } from "@/components/RoleSwitcher";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, Briefcase, DollarSign, Trophy, Download, Plus, UserPlus, Building, MessageSquare, BarChart3, Bell, Clock, AlertCircle, TrendingUp, Target, Calendar, PiggyBank } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Link } from "wouter";
import { Client, ProjectWithClient, FollowUpReminderWithDetails, insertClientSchema, insertProjectSchema, insertCommunicationSchema } from "@shared/schema";
import { format } from "date-fns";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { apiRequest } from "@/lib/queryClient";
import { getStatusColor, getStatusLabel } from "@/lib/statusUtils";

interface DashboardMetrics {
  totalClients: number;
  activeProjects: number;
  pipelineValue: number;
  winRate: number;
  clientsByCategory: Record<string, number>;
  projectsByStatus: Record<string, number>;
  recentProjects: ProjectWithClient[];
  roiMetrics: {
    grossMargin: number;
    avgCommissionRate: number;
    totalCommissionsEarned: number;
    avgPaybackPeriod: number;
    totalGiftInvestment: number;
    totalRevenueGenerated: number;
    roiPercentage: number;
  };
  cumulativeData: Array<{
    month: string;
    totalSpend: number;
    totalRevenue: number;
    netProfit: number;
  }>;
  upcomingDeadlines: Array<{
    id: string;
    title: string;
    dueDate: string;
    type: 'reminder' | 'project' | 'proposal';
    priority: string;
  }>;
  agingCommunications: Array<{
    clientName: string;
    lastContact: string;
    daysSinceContact: number;
    urgency: 'low' | 'medium' | 'high' | 'critical';
  }>;
}

export default function Dashboard() {
  const [isClientDialogOpen, setIsClientDialogOpen] = useState(false);
  const [isProjectDialogOpen, setIsProjectDialogOpen] = useState(false);
  const [isCommunicationDialogOpen, setIsCommunicationDialogOpen] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: metrics, isLoading } = useQuery<DashboardMetrics>({
    queryKey: ["/api/dashboard/metrics"],
  });

  const { data: upcomingReminders = [], isLoading: remindersLoading } = useQuery<FollowUpReminderWithDetails[]>({
    queryKey: ["/api/reminders", { upcoming: true }],
    queryFn: () => fetch('/api/reminders?upcoming=true').then(res => res.json()),
  });

  const { data: clients = [] } = useQuery<Client[]>({
    queryKey: ["/api/clients"],
  });

  const { data: projects = [] } = useQuery<ProjectWithClient[]>({
    queryKey: ["/api/projects"],
  });

  // Form configurations
  const clientForm = useForm({
    resolver: zodResolver(insertClientSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      company: "",
      category: "general_contractor",
      address: "",
      notes: "",
    },
  });

  const projectForm = useForm({
    resolver: zodResolver(insertProjectSchema),
    defaultValues: {
      name: "",
      description: "",
      clientId: "",
      status: "lead",
      estimatedValue: "",
      startDate: "",
      endDate: "",
    },
  });

  const communicationForm = useForm({
    resolver: zodResolver(insertCommunicationSchema),
    defaultValues: {
      clientId: "",
      type: "call",
      summary: "",
      notes: "",
      followUpDate: "",
    },
  });

  // Mutations
  const createClientMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/clients", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clients"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
      setIsClientDialogOpen(false);
      clientForm.reset();
    },
  });

  const createProjectMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/projects", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
      setIsProjectDialogOpen(false);
      projectForm.reset();
    },
  });

  const createCommunicationMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/communications", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/communications"] });
      setIsCommunicationDialogOpen(false);
      communicationForm.reset();
    },
  });

  const handleExportClients = async () => {
    // Check permissions first
    if (!permissionManager.hasPermission(Permission.EXPORT_REPORTS)) {
      toast({
        title: "Access Denied",
        description: "You don't have permission to export reports. Contact your manager.",
        variant: "destructive",
      });
      return;
    }

    // Log the export action
    logSystemAction(AuditAction.EXPORT, {
      exportType: 'clients',
      recordCount: metrics?.totalClients || 0,
    });

    // Create CSV content from clients data
    if (clients && clients.length > 0) {
      const csvContent = [
        ['Name', 'Category', 'Contact Person', 'Email', 'Phone', 'Address'].join(','),
        ...clients.map(client => [
          `"${client.name}"`,
          `"${client.category}"`,
          `"${client.contactPerson || ''}"`,
          `"${client.email || ''}"`,
          `"${client.phone || ''}"`,
          `"${client.address || ''}"`
        ].join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `clients-export-${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    }
    
    toast({
      title: "Export Complete",
      description: `Exported ${clients?.length || 0} clients to CSV file`,
    });
  };

  const handleExportProjects = async () => {
    // Check permissions first
    if (!permissionManager.hasPermission(Permission.EXPORT_REPORTS)) {
      toast({
        title: "Access Denied",
        description: "You don't have permission to export reports. Contact your manager.",
        variant: "destructive",
      });
      return;
    }

    // Log the export action
    logSystemAction(AuditAction.EXPORT, {
      exportType: 'projects',
      recordCount: projects?.length || 0,
    });

    window.open('/api/export/projects', '_blank');
    
    toast({
      title: "Export Started", 
      description: "Your project export is being prepared",
    });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'critical': return 'text-red-600 bg-red-50';
      case 'high': return 'text-orange-600 bg-orange-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'low': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': 
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  if (isLoading) {
    return (
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-white p-5 rounded-lg shadow">
                  <div className="h-16 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50/50 to-white">
      <MobileHeader title="Dashboard" showBack={false} showSearch={true} showGlobalSearch={true} showMenu={false} />
      <div className="max-w-7xl mx-auto px-6 sm:px-8 md:px-12 py-8">
        {/* Role Switcher for Demo */}
        <div className="flex justify-end mb-6">
          <RoleSwitcher onRoleChange={() => {
            // Force re-render by refreshing queries
            queryClient.invalidateQueries();
            window.location.reload();
          }} />
        </div>

        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-10">
          <div className="flex-1 min-w-0">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold leading-tight bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
              Dashboard
            </h1>
            <p className="mt-3 text-sm md:text-base text-gray-600 font-medium">
              Welcome back! Here's what's happening with your sales pipeline.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <div className="hidden md:block">
              <DesktopSearch />
            </div>
            {permissionManager.hasPermission(Permission.EXPORT_REPORTS) && (
              <>
                <AnalyticsExport />
                <Button variant="outline" onClick={handleExportClients} className="modern-button">
                  <Download className="mr-2 h-4 w-4" />
                  Export Data
                </Button>
              </>
            )}
            <Button 
              onClick={() => setIsClientDialogOpen(true)}
              className="modern-button modern-gradient text-white border-0 hover:scale-105"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Client
            </Button>
          </div>
        </div>

        {/* Metrics Cards */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-12">
          <Card className="modern-card hover:scale-105 transition-transform duration-200">
            <CardContent className="p-8">
              <div className="flex items-center justify-between">
                <div className="flex flex-col space-y-2">
                  <p className="text-sm font-medium text-gray-600">Total Clients</p>
                  <p className="text-3xl font-bold text-gray-900">{metrics?.totalClients || 0}</p>
                  <div className="flex items-center text-sm text-green-600">
                    <span className="font-medium">Active</span>
                    <span className="text-gray-500 ml-1">relationships</span>
                  </div>
                </div>
                <div className="p-3 bg-blue-50 rounded-2xl">
                  <Users className="h-8 w-8 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="modern-card hover:scale-105 transition-transform duration-200">
            <CardContent className="p-8">
              <div className="flex items-center justify-between">
                <div className="flex flex-col space-y-2">
                  <p className="text-sm font-medium text-gray-600">Active Projects</p>
                  <p className="text-3xl font-bold text-gray-900">{metrics?.activeProjects || 0}</p>
                  <div className="flex items-center text-sm text-green-600">
                    <span className="font-medium">In progress</span>
                    <span className="text-gray-500 ml-1">opportunities</span>
                  </div>
                </div>
                <div className="p-3 bg-green-50 rounded-2xl">
                  <Briefcase className="h-8 w-8 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="modern-card hover:scale-105 transition-transform duration-200">
            <CardContent className="p-8">
              <div className="flex items-center justify-between">
                <div className="flex flex-col space-y-2">
                  <p className="text-sm font-medium text-gray-600">Pipeline Value</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {formatCurrency(metrics?.pipelineValue || 0)}
                  </p>
                  <div className="flex items-center text-sm text-green-600">
                    <span className="font-medium">Total estimated</span>
                    <span className="text-gray-500 ml-1">value</span>
                  </div>
                </div>
                <div className="p-3 bg-yellow-50 rounded-2xl">
                  <DollarSign className="h-8 w-8 text-yellow-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="modern-card hover:scale-105 transition-transform duration-200">
            <CardContent className="p-8">
              <div className="flex items-center justify-between">
                <div className="flex flex-col space-y-2">
                  <p className="text-sm font-medium text-gray-600">Win Rate</p>
                  <p className="text-3xl font-bold text-gray-900">{metrics?.winRate || 0}%</p>
                  <div className="flex items-center text-sm text-green-600">
                    <span className="font-medium">Success rate</span>
                    <span className="text-gray-500 ml-1">proposals</span>
                  </div>
                </div>
                <div className="p-3 bg-purple-50 rounded-2xl">
                  <Trophy className="h-8 w-8 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* ROI Analytics Section */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-4 mb-12">
          <Card className="modern-card hover:scale-105 transition-transform duration-200">
            <CardContent className="p-8">
              <div className="flex items-center justify-between">
                <div className="flex flex-col space-y-2">
                  <p className="text-sm font-medium text-gray-600">Gross Margin</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {formatCurrency(metrics?.roiMetrics?.grossMargin || 0)}
                  </p>
                  <div className="flex items-center text-sm text-green-600">
                    <span className="font-medium">15% margin</span>
                    <span className="text-gray-500 ml-1">industry avg</span>
                  </div>
                </div>
                <div className="p-3 bg-emerald-50 rounded-2xl">
                  <TrendingUp className="h-8 w-8 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="modern-card hover:scale-105 transition-transform duration-200">
            <CardContent className="p-8">
              <div className="flex items-center justify-between">
                <div className="flex flex-col space-y-2">
                  <p className="text-sm font-medium text-gray-600">Commission Earned</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {formatCurrency(metrics?.roiMetrics?.totalCommissionsEarned || 0)}
                  </p>
                  <div className="flex items-center text-sm text-green-600">
                    <span className="font-medium">{metrics?.roiMetrics?.avgCommissionRate || 3}%</span>
                    <span className="text-gray-500 ml-1">commission rate</span>
                  </div>
                </div>
                <div className="p-3 bg-blue-50 rounded-2xl">
                  <Target className="h-8 w-8 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="modern-card hover:scale-105 transition-transform duration-200">
            <CardContent className="p-8">
              <div className="flex items-center justify-between">
                <div className="flex flex-col space-y-2">
                  <p className="text-sm font-medium text-gray-600">Gift Investment ROI</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {formatPercentage(metrics?.roiMetrics?.roiPercentage || 0)}
                  </p>
                  <div className="flex items-center text-sm text-green-600">
                    <span className="font-medium">Return on</span>
                    <span className="text-gray-500 ml-1">relationship investment</span>
                  </div>
                </div>
                <div className="p-3 bg-purple-50 rounded-2xl">
                  <PiggyBank className="h-8 w-8 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="modern-card hover:scale-105 transition-transform duration-200">
            <CardContent className="p-8">
              <div className="flex items-center justify-between">
                <div className="flex flex-col space-y-2">
                  <p className="text-sm font-medium text-gray-600">Avg Payback Period</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {Math.round(metrics?.roiMetrics?.avgPaybackPeriod || 0)}
                  </p>
                  <div className="flex items-center text-sm text-green-600">
                    <span className="font-medium">Months</span>
                    <span className="text-gray-500 ml-1">to close deal</span>
                  </div>
                </div>
                <div className="p-3 bg-orange-50 rounded-2xl">
                  <Calendar className="h-8 w-8 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Cumulative Spend vs Revenue Chart */}
        <Card className="mb-12">
          <CardHeader>
            <CardTitle className="flex items-center text-xl">
              <BarChart3 className="mr-2 h-6 w-6" />
              Cumulative Spend vs Revenue Analysis
            </CardTitle>
            <p className="text-sm text-gray-500">
              Track your relationship investment payback over time
            </p>
          </CardHeader>
          <CardContent>
            <div className="h-96 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={metrics?.cumulativeData || []}
                  margin={{
                    top: 5,
                    right: 30,
                    left: 20,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="month" 
                    tick={{ fontSize: 12 }}
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis 
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                  />
                  <Tooltip 
                    formatter={(value: number, name: string) => [
                      formatCurrency(value),
                      name === 'totalSpend' ? 'Total Investment' :
                      name === 'totalRevenue' ? 'Total Revenue' : 'Net Profit'
                    ]}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="totalSpend"
                    stroke="#ef4444"
                    strokeWidth={2}
                    name="Total Investment"
                    dot={{ fill: '#ef4444', strokeWidth: 2, r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="totalRevenue"
                    stroke="#10b981"
                    strokeWidth={2}
                    name="Total Revenue"
                    dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="netProfit"
                    stroke="#3b82f6"
                    strokeWidth={3}
                    name="Net Profit"
                    dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 mb-12">
          {/* Upcoming Deadlines */}
          <Card className="modern-card">
            <CardHeader>
              <CardTitle className="flex items-center text-lg">
                <Clock className="mr-2 h-5 w-5 text-orange-600" />
                Upcoming Deadlines
              </CardTitle>
              <p className="text-sm text-gray-500">
                Critical dates requiring attention
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {metrics?.upcomingDeadlines?.length ? (
                  metrics.upcomingDeadlines.slice(0, 5).map((deadline) => (
                    <div key={deadline.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{deadline.title}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge 
                            variant="outline" 
                            className={`text-xs ${getPriorityColor(deadline.priority)} border-current`}
                          >
                            {deadline.priority}
                          </Badge>
                          <span className="text-sm text-gray-500">
                            {format(new Date(deadline.dueDate), 'MMM d, yyyy')}
                          </span>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {deadline.type}
                      </Badge>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Clock className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                    <p>No upcoming deadlines</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Aging Communications */}
          <Card className="modern-card">
            <CardHeader>
              <CardTitle className="flex items-center text-lg">
                <AlertCircle className="mr-2 h-5 w-5 text-red-600" />
                Aging Communications
              </CardTitle>
              <p className="text-sm text-gray-500">
                Clients requiring follow-up attention
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {metrics?.agingCommunications?.length ? (
                  metrics.agingCommunications.slice(0, 5).map((comm, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{comm.clientName}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge 
                            variant="outline" 
                            className={`text-xs ${getUrgencyColor(comm.urgency)} border-current`}
                          >
                            {comm.urgency}
                          </Badge>
                          <span className="text-sm text-gray-500">
                            Last contact: {comm.lastContact}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900">
                          {comm.daysSinceContact === Infinity ? 'Never' : `${comm.daysSinceContact} days`}
                        </p>
                        <p className="text-xs text-gray-500">ago</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <MessageSquare className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                    <p>All communications up to date</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Recent Projects */}
          <Card>
            <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Recent Projects</h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">Latest project updates and status changes</p>
            </div>
            <CardContent className="px-4 py-5 sm:p-6">
              <div className="flow-root">
                <ul className="-my-5 divide-y divide-gray-200">
                  {metrics?.recentProjects?.length ? (
                    metrics.recentProjects.map((project: ProjectWithClient) => (
                      <li key={project.id} className="py-4">
                        <div className="flex items-center space-x-4">
                          <div className="flex-shrink-0">
                            <div className="h-8 w-8 bg-primary/10 rounded-full flex items-center justify-center">
                              <Building className="text-primary h-4 w-4" />
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {project.name}
                            </p>
                            <p className="text-sm text-gray-500 truncate">
                              {project.client.name}
                            </p>
                          </div>
                          <div className="flex flex-col items-end">
                            <Badge className={getStatusColor(project.status)}>
                              {getStatusLabel(project.status)}
                            </Badge>
                            <span className="text-sm text-gray-500 mt-1">
                              {project.estimatedValue ? formatCurrency(parseFloat(project.estimatedValue)) : 'TBD'}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))
                  ) : (
                    <li className="py-4 text-center text-gray-500">No recent projects</li>
                  )}
                </ul>
              </div>
              <div className="mt-6">
                <Link href="/projects">
                  <Button variant="outline" className="w-full">
                    View all projects
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Upcoming Reminders */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-orange-500" />
                Upcoming Follow-ups
              </CardTitle>
            </CardHeader>
            <CardContent>
              {remindersLoading ? (
                <div className="text-center py-8">Loading reminders...</div>
              ) : upcomingReminders.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Clock className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <p>No upcoming reminders</p>
                  <p className="text-sm">All caught up!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {upcomingReminders.slice(0, 5).map((reminder) => (
                    <div key={reminder.id} className="flex items-start gap-3 p-3 border rounded-lg hover:bg-gray-50">
                      <div className="flex-shrink-0 mt-1">
                        {reminder.priority === 'urgent' && <AlertCircle className="h-4 w-4 text-red-500" />}
                        {reminder.priority === 'high' && <Clock className="h-4 w-4 text-orange-500" />}
                        {['medium', 'low'].includes(reminder.priority) && <Bell className="h-4 w-4 text-blue-500" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="text-sm font-medium text-gray-900 truncate">
                            {reminder.description}
                          </h4>
                          <Badge className={`text-xs ${getPriorityColor(reminder.priority)}`}>
                            {reminder.priority}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-1">
                          {reminder.client.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          Due: {format(new Date(reminder.dueDate), 'MMM d, yyyy')}
                        </p>
                      </div>
                      <Link href={`/clients/${reminder.client.id}`}>
                        <Button variant="ghost" size="sm" className="h-8 px-2">
                          <MessageSquare className="h-3 w-3" />
                        </Button>
                      </Link>
                    </div>
                  ))}
                  {upcomingReminders.length > 5 && (
                    <div className="text-center pt-2 border-t">
                      <p className="text-sm text-gray-500">
                        +{upcomingReminders.length - 5} more reminders
                      </p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="mt-8">
          <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
            <h3 className="text-lg leading-6 font-medium text-gray-900">Quick Actions</h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">Common tasks and shortcuts</p>
          </div>
          <CardContent className="px-4 py-5 sm:p-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {/* Add New Client */}
              <button 
                onClick={() => setIsClientDialogOpen(true)}
                className="relative block w-full border-2 border-gray-300 border-dashed rounded-lg p-6 text-center hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary cursor-pointer"
              >
                <UserPlus className="text-gray-400 h-8 w-8 mx-auto mb-2" />
                <span className="block text-sm font-medium text-gray-900">Add New Client</span>
                <span className="block text-xs text-gray-500">Create a new client record</span>
              </button>

              {/* Create Project */}
              <button 
                onClick={() => setIsProjectDialogOpen(true)}
                className="relative block w-full border-2 border-gray-300 border-dashed rounded-lg p-6 text-center hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary cursor-pointer"
              >
                <Briefcase className="text-gray-400 h-8 w-8 mx-auto mb-2" />
                <span className="block text-sm font-medium text-gray-900">Create Project</span>
                <span className="block text-xs text-gray-500">Start a new project</span>
              </button>

              {/* Log Communication */}
              <button 
                onClick={() => setIsCommunicationDialogOpen(true)}
                className="relative block w-full border-2 border-gray-300 border-dashed rounded-lg p-6 text-center hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary cursor-pointer"
              >
                <MessageSquare className="text-gray-400 h-8 w-8 mx-auto mb-2" />
                <span className="block text-sm font-medium text-gray-900">Log Communication</span>
                <span className="block text-xs text-gray-500">Record client interaction</span>
              </button>

              {/* Generate Report - Keep as Link */}
              <Link href="/reports">
                <div className="relative block w-full border-2 border-gray-300 border-dashed rounded-lg p-6 text-center hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary cursor-pointer">
                  <BarChart3 className="text-gray-400 h-8 w-8 mx-auto mb-2" />
                  <span className="block text-sm font-medium text-gray-900">Generate Report</span>
                  <span className="block text-xs text-gray-500">Create sales report</span>
                </div>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Modal Dialogs */}
        <Dialog open={isClientDialogOpen} onOpenChange={setIsClientDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Client</DialogTitle>
            </DialogHeader>
            <Form {...clientForm}>
              <form onSubmit={clientForm.handleSubmit((data) => createClientMutation.mutate(data))} className="space-y-4">
                <FormField
                  control={clientForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="Client name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={clientForm.control}
                  name="company"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Company</FormLabel>
                      <FormControl>
                        <Input placeholder="Company name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={clientForm.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="general_contractor">General Contractor</SelectItem>
                          <SelectItem value="property_manager">Property Manager</SelectItem>
                          <SelectItem value="end_user">End User</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={clientForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="email@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={clientForm.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone</FormLabel>
                      <FormControl>
                        <Input placeholder="(555) 123-4567" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex gap-2 pt-4">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setIsClientDialogOpen(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={createClientMutation.isPending}
                    className="flex-1"
                  >
                    {createClientMutation.isPending ? "Creating..." : "Create Client"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>

        <Dialog open={isProjectDialogOpen} onOpenChange={setIsProjectDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Create New Project</DialogTitle>
            </DialogHeader>
            <Form {...projectForm}>
              <form onSubmit={projectForm.handleSubmit((data) => createProjectMutation.mutate(data))} className="space-y-4">
                <FormField
                  control={projectForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Project Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="Project name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={projectForm.control}
                  name="clientId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Client *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select client" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {clients.map((client: any) => (
                            <SelectItem key={client.id} value={client.id}>{client.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={projectForm.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Project description" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={projectForm.control}
                  name="estimatedValue"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Estimated Value</FormLabel>
                      <FormControl>
                        <Input placeholder="25000" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex gap-2 pt-4">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setIsProjectDialogOpen(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={createProjectMutation.isPending}
                    className="flex-1"
                  >
                    {createProjectMutation.isPending ? "Creating..." : "Create Project"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>

        <Dialog open={isCommunicationDialogOpen} onOpenChange={setIsCommunicationDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Log Communication</DialogTitle>
            </DialogHeader>
            <Form {...communicationForm}>
              <form onSubmit={communicationForm.handleSubmit((data) => createCommunicationMutation.mutate(data))} className="space-y-4">
                <FormField
                  control={communicationForm.control}
                  name="clientId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Client *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select client" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {clients.map((client: any) => (
                            <SelectItem key={client.id} value={client.id}>{client.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={communicationForm.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="call">Phone Call</SelectItem>
                          <SelectItem value="email">Email</SelectItem>
                          <SelectItem value="meeting">Meeting</SelectItem>
                          <SelectItem value="text">Text Message</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={communicationForm.control}
                  name="summary"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Summary *</FormLabel>
                      <FormControl>
                        <Input placeholder="Brief summary" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={communicationForm.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Detailed notes" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex gap-2 pt-4">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setIsCommunicationDialogOpen(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={createCommunicationMutation.isPending}
                    className="flex-1"
                  >
                    {createCommunicationMutation.isPending ? "Logging..." : "Log Communication"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
