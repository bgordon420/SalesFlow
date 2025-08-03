import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart3, Download, TrendingUp, Users, Briefcase, DollarSign, Gift } from "lucide-react";
import { CommunicationWithClient } from "@shared/schema";

export default function Reports() {
  const { data: metrics, isLoading } = useQuery({
    queryKey: ["/api/dashboard/metrics"],
  });

  const { data: clients } = useQuery({
    queryKey: ["/api/clients"],
  });

  const { data: projects } = useQuery({
    queryKey: ["/api/projects"],
  });

  const { data: communications = [] } = useQuery<CommunicationWithClient[]>({
    queryKey: ["/api/communications"],
  });

  const handleExportClients = () => {
    window.open('/api/export/clients', '_blank');
  };

  const handleExportProjects = () => {
    window.open('/api/export/projects', '_blank');
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'lead':
        return 'bg-blue-100 text-blue-800';
      case 'proposal':
        return 'bg-yellow-100 text-yellow-800';
      case 'awarded':
        return 'bg-green-100 text-green-800';
      case 'complete':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryLabel = (category: string) => {
    return category.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  // Gift interaction analytics
  const giftInteractions = communications.filter(comm => comm.type === 'gift_interaction');
  const totalGiftExpenses = giftInteractions.reduce((sum, gift) => 
    sum + (gift.expense ? parseFloat(gift.expense) : 0), 0
  );
  
  const giftsByType = giftInteractions.reduce((acc, gift) => {
    const type = gift.giftType || 'other';
    if (!acc[type]) {
      acc[type] = { count: 0, totalExpense: 0 };
    }
    acc[type].count++;
    acc[type].totalExpense += gift.expense ? parseFloat(gift.expense) : 0;
    return acc;
  }, {} as Record<string, { count: number; totalExpense: number }>);

  const giftsByClient = giftInteractions.reduce((acc, gift) => {
    const clientName = gift.client.name;
    if (!acc[clientName]) {
      acc[clientName] = { count: 0, totalExpense: 0, interactions: [] };
    }
    acc[clientName].count++;
    acc[clientName].totalExpense += gift.expense ? parseFloat(gift.expense) : 0;
    acc[clientName].interactions.push(gift);
    return acc;
  }, {} as Record<string, { count: number; totalExpense: number; interactions: CommunicationWithClient[] }>);

  if (isLoading) {
    return (
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white p-5 rounded-lg shadow">
                  <div className="h-32 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
        {/* Page Header */}
        <div className="md:flex md:items-center md:justify-between">
          <div className="flex-1 min-w-0">
            <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
              Reports
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Sales analytics and business insights for your flooring business.
            </p>
          </div>
          <div className="mt-4 flex md:mt-0 md:ml-4 gap-3">
            <Button variant="outline" onClick={handleExportClients}>
              <Download className="mr-2 h-4 w-4" />
              Export Clients
            </Button>
            <Button variant="outline" onClick={handleExportProjects}>
              <Download className="mr-2 h-4 w-4" />
              Export Projects
            </Button>
          </div>
        </div>

        <Tabs defaultValue="overview" className="mt-8">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="gifting">Gift ROI Analysis</TabsTrigger>
            <TabsTrigger value="projects">Project Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-8">
            {/* Key Metrics Overview */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <Users className="h-8 w-8 text-blue-600" />
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">Total Clients</dt>
                        <dd className="text-2xl font-bold text-gray-900">{metrics?.totalClients || 0}</dd>
                      </dl>
                    </div>
                  </div>
                </CardContent>
              </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Briefcase className="h-8 w-8 text-green-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Active Projects</dt>
                    <dd className="text-2xl font-bold text-gray-900">{metrics?.activeProjects || 0}</dd>
                  </dl>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <DollarSign className="h-8 w-8 text-yellow-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Pipeline Value</dt>
                    <dd className="text-2xl font-bold text-gray-900">
                      {formatCurrency(metrics?.pipelineValue || 0)}
                    </dd>
                  </dl>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <TrendingUp className="h-8 w-8 text-purple-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Win Rate</dt>
                    <dd className="text-2xl font-bold text-gray-900">{metrics?.winRate || 0}%</dd>
                  </dl>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Client Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="mr-2 h-5 w-5" />
                Client Distribution by Category
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(metrics?.clientsByCategory || {}).map(([category, count]) => {
                  const percentage = metrics?.totalClients ? Math.round((count / metrics.totalClients) * 100) : 0;
                  
                  return (
                    <div key={category} className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className={`h-4 w-4 rounded-full mr-3 ${
                          category === 'general_contractor' ? 'bg-blue-500' :
                          category === 'property_manager' ? 'bg-green-500' : 'bg-yellow-500'
                        }`} />
                        <span className="text-sm font-medium text-gray-900">
                          {getCategoryLabel(category)}
                        </span>
                      </div>
                      <div className="flex items-center space-x-4">
                        <span className="text-sm text-gray-500">{count} clients</span>
                        <div className="w-32 bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${
                              category === 'general_contractor' ? 'bg-blue-500' :
                              category === 'property_manager' ? 'bg-green-500' : 'bg-yellow-500'
                            }`} 
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-gray-900 w-12 text-right">
                          {percentage}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Project Status Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Briefcase className="mr-2 h-5 w-5" />
                Project Status Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(metrics?.projectsByStatus || {}).map(([status, count]) => {
                  const totalProjects = Object.values(metrics?.projectsByStatus || {}).reduce((sum: number, val: any) => sum + val, 0);
                  const percentage = totalProjects > 0 ? Math.round((count / totalProjects) * 100) : 0;
                  
                  return (
                    <div key={status} className="flex items-center justify-between">
                      <div className="flex items-center">
                        <Badge className={getStatusColor(status)}>
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-4">
                        <span className="text-sm text-gray-500">{count} projects</span>
                        <div className="w-32 bg-gray-200 rounded-full h-2">
                          <div 
                            className="h-2 rounded-full bg-primary" 
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-gray-900 w-12 text-right">
                          {percentage}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

            {/* Summary Stats */}
            <Card className="mt-8">
              <CardHeader>
                <CardTitle>Business Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-primary">
                      {metrics?.totalClients || 0}
                    </div>
                    <div className="text-sm text-gray-500 mt-1">Total Clients</div>
                    <div className="text-xs text-gray-400 mt-1">Active client relationships</div>
                  </div>
                  
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600">
                      {formatCurrency(metrics?.pipelineValue || 0)}
                    </div>
                    <div className="text-sm text-gray-500 mt-1">Total Pipeline Value</div>
                    <div className="text-xs text-gray-400 mt-1">Estimated project revenue</div>
                  </div>
                  
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600">
                      {metrics?.winRate || 0}%
                    </div>
                    <div className="text-sm text-gray-500 mt-1">Win Rate</div>
                    <div className="text-xs text-gray-400 mt-1">Successful project conversion</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="gifting" className="space-y-8">
            {/* Gift ROI Overview */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <Gift className="h-8 w-8 text-orange-600" />
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">Total Gift Interactions</dt>
                        <dd className="text-2xl font-bold text-gray-900">{giftInteractions.length}</dd>
                      </dl>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <DollarSign className="h-8 w-8 text-red-600" />
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">Total Investment</dt>
                        <dd className="text-2xl font-bold text-gray-900">{formatCurrency(totalGiftExpenses)}</dd>
                      </dl>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <Users className="h-8 w-8 text-blue-600" />
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">Clients Engaged</dt>
                        <dd className="text-2xl font-bold text-gray-900">{Object.keys(giftsByClient).length}</dd>
                      </dl>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <TrendingUp className="h-8 w-8 text-green-600" />
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">Avg Per Interaction</dt>
                        <dd className="text-2xl font-bold text-gray-900">
                          {formatCurrency(giftInteractions.length > 0 ? totalGiftExpenses / giftInteractions.length : 0)}
                        </dd>
                      </dl>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              {/* Gift Types Breakdown */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BarChart3 className="mr-2 h-5 w-5" />
                    Investment by Gift Type
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {Object.keys(giftsByType).length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      No gift interactions recorded yet
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {Object.entries(giftsByType).map(([type, data]) => {
                        const percentage = totalGiftExpenses > 0 ? Math.round((data.totalExpense / totalGiftExpenses) * 100) : 0;
                        
                        return (
                          <div key={type} className="flex items-center justify-between">
                            <div className="flex items-center">
                              <div className={`h-4 w-4 rounded-full mr-3 ${
                                type === 'lunch' ? 'bg-orange-500' :
                                type === 'golf' ? 'bg-green-500' :
                                type === 'office_drop_off' ? 'bg-blue-500' :
                                type === 'event' ? 'bg-purple-500' : 'bg-gray-500'
                              }`} />
                              <span className="text-sm font-medium text-gray-900">
                                {getCategoryLabel(type)}
                              </span>
                            </div>
                            <div className="flex items-center space-x-4">
                              <span className="text-sm text-gray-500">{data.count} times</span>
                              <span className="text-sm font-medium text-green-600">
                                {formatCurrency(data.totalExpense)}
                              </span>
                              <div className="w-32 bg-gray-200 rounded-full h-2">
                                <div 
                                  className={`h-2 rounded-full ${
                                    type === 'lunch' ? 'bg-orange-500' :
                                    type === 'golf' ? 'bg-green-500' :
                                    type === 'office_drop_off' ? 'bg-blue-500' :
                                    type === 'event' ? 'bg-purple-500' : 'bg-gray-500'
                                  }`} 
                                  style={{ width: `${percentage}%` }}
                                />
                              </div>
                              <span className="text-sm font-medium text-gray-900 w-12 text-right">
                                {percentage}%
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Top Client Investments */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Users className="mr-2 h-5 w-5" />
                    Investment by Client
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {Object.keys(giftsByClient).length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      No client gift interactions recorded yet
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {Object.entries(giftsByClient)
                        .sort(([,a], [,b]) => b.totalExpense - a.totalExpense)
                        .slice(0, 5)
                        .map(([clientName, data]) => {
                        const percentage = totalGiftExpenses > 0 ? Math.round((data.totalExpense / totalGiftExpenses) * 100) : 0;
                        
                        return (
                          <div key={clientName} className="flex items-center justify-between">
                            <div className="flex items-center">
                              <span className="text-sm font-medium text-gray-900 truncate">
                                {clientName}
                              </span>
                            </div>
                            <div className="flex items-center space-x-4">
                              <span className="text-sm text-gray-500">{data.count} interactions</span>
                              <span className="text-sm font-medium text-green-600">
                                {formatCurrency(data.totalExpense)}
                              </span>
                              <div className="w-32 bg-gray-200 rounded-full h-2">
                                <div 
                                  className="h-2 rounded-full bg-green-500" 
                                  style={{ width: `${percentage}%` }}
                                />
                              </div>
                              <span className="text-sm font-medium text-gray-900 w-12 text-right">
                                {percentage}%
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Detailed Gift Interactions Table */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Gift className="mr-2 h-5 w-5" />
                  Recent Gift Interactions & ROI Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                {giftInteractions.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    No gift interactions recorded yet. Start tracking your client relationship investments to analyze ROI.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Client</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Cost</TableHead>
                          <TableHead>Expected Outcome</TableHead>
                          <TableHead>Actual Outcome</TableHead>
                          <TableHead>ROI Analysis</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {giftInteractions
                          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                          .slice(0, 10)
                          .map((gift) => (
                          <TableRow key={gift.id}>
                            <TableCell>
                              {new Date(gift.createdAt).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </TableCell>
                            <TableCell className="font-medium">{gift.client.name}</TableCell>
                            <TableCell>
                              <Badge className="bg-orange-100 text-orange-800">
                                {getCategoryLabel(gift.giftType || 'other')}
                              </Badge>
                            </TableCell>
                            <TableCell className="font-semibold text-green-600">
                              {gift.expense ? formatCurrency(parseFloat(gift.expense)) : '-'}
                            </TableCell>
                            <TableCell className="max-w-xs">
                              <div className="truncate" title={gift.expectedOutcome || ''}>
                                {gift.expectedOutcome || '-'}
                              </div>
                            </TableCell>
                            <TableCell className="max-w-xs">
                              <div className="truncate" title={gift.actualOutcome || ''}>
                                {gift.actualOutcome || 'Pending'}
                              </div>
                            </TableCell>
                            <TableCell className="max-w-xs">
                              <div className="truncate" title={gift.roiNotes || ''}>
                                {gift.roiNotes || 'No analysis yet'}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="projects" className="space-y-8">
            <div className="text-center py-8 text-gray-500">
              Project analytics coming soon...
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
