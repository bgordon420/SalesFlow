import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MobileHeader } from "@/components/mobile/MobileHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart3, Download, TrendingUp, Users, Briefcase, DollarSign, Gift } from "lucide-react";
import { CommunicationWithClient } from "@shared/schema";
import { useState } from "react";

export default function Reports() {
  const [selectedReport, setSelectedReport] = useState("overview");
  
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
      <MobileHeader title="Reports" showBack={true} />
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

        <div className="mt-8">
          {/* Report Type Selection */}
          <div className="mb-6">
            <label htmlFor="report-type" className="block text-sm font-medium text-gray-700 mb-2">
              Select Report Type
            </label>
            <Select value={selectedReport} onValueChange={setSelectedReport}>
              <SelectTrigger className="w-full max-w-xs">
                <SelectValue placeholder="Choose a report type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="overview">📊 Business Overview</SelectItem>
                <SelectItem value="gifting">🎁 Gift ROI Analysis</SelectItem>
                <SelectItem value="projects">📋 Project Analytics</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {selectedReport === "overview" && (
            <div className="space-y-8">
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
                        <dd className="text-2xl font-bold text-gray-900">{(metrics as any)?.totalClients || 0}</dd>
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
                    <dd className="text-2xl font-bold text-gray-900">{(metrics as any)?.activeProjects || 0}</dd>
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
                      {formatCurrency((metrics as any)?.pipelineValue || 0)}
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
                    <dd className="text-2xl font-bold text-gray-900">{(metrics as any)?.winRate || 0}%</dd>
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
                {Object.entries((metrics as any)?.clientsByCategory || {}).map(([category, count]) => {
                  const percentage = (metrics as any)?.totalClients ? Math.round(((count as number) / (metrics as any).totalClients) * 100) : 0;
                  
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
                        <span className="text-sm text-gray-500">{count as number} clients</span>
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
                {Object.entries((metrics as any)?.projectsByStatus || {}).map(([status, count]) => {
                  const totalProjects = Object.values((metrics as any)?.projectsByStatus || {}).reduce((sum: number, val: any) => sum + val, 0);
                  const percentage = totalProjects > 0 ? Math.round(((count as number) / totalProjects) * 100) : 0;
                  
                  return (
                    <div key={status} className="flex items-center justify-between">
                      <div className="flex items-center">
                        <Badge className={getStatusColor(status)}>
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-4">
                        <span className="text-sm text-gray-500">{count as number} projects</span>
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
                      {(metrics as any)?.totalClients || 0}
                    </div>
                    <div className="text-sm text-gray-500 mt-1">Total Clients</div>
                    <div className="text-xs text-gray-400 mt-1">Active client relationships</div>
                  </div>
                  
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600">
                      {formatCurrency((metrics as any)?.pipelineValue || 0)}
                    </div>
                    <div className="text-sm text-gray-500 mt-1">Total Pipeline Value</div>
                    <div className="text-xs text-gray-400 mt-1">Estimated project revenue</div>
                  </div>
                  
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600">
                      {(metrics as any)?.winRate || 0}%
                    </div>
                    <div className="text-sm text-gray-500 mt-1">Win Rate</div>
                    <div className="text-xs text-gray-400 mt-1">Successful project conversion</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            </div>
          )}

          {selectedReport === "gifting" && (
            <div className="space-y-8">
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

            {/* ROI Visualization Cards */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
              {giftInteractions
                .filter(gift => gift.expense && parseFloat(gift.expense) > 0)
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .slice(0, 6)
                .map((gift) => {
                  const expense = parseFloat(gift.expense || '0');
                  // Extract dollar amounts from actual outcome text
                  const outcomeText = gift.actualOutcome || '';
                  const dollarMatches = outcomeText.match(/\$[\d,]+/g);
                  const estimatedReturn = dollarMatches ? 
                    dollarMatches.reduce((sum, match) => sum + parseFloat(match.replace(/[$,]/g, '')), 0) : 0;
                  
                  const roiMultiplier = expense > 0 && estimatedReturn > 0 ? (estimatedReturn / expense) : 0;
                  const roiPercentage = expense > 0 && estimatedReturn > 0 ? ((estimatedReturn - expense) / expense * 100) : 0;
                  
                  return (
                    <Card key={gift.id} className="overflow-hidden border-l-4 border-l-orange-500">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <Badge className="bg-orange-100 text-orange-800">
                            {getCategoryLabel(gift.giftType || 'other')}
                          </Badge>
                          <span className="text-xs text-gray-500">
                            {new Date(gift.createdAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric'
                            })}
                          </span>
                        </div>
                        <CardTitle className="text-lg font-semibold truncate">
                          {gift.client.name}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="space-y-4">
                          {/* Investment vs Return Visual */}
                          <div className="bg-gray-50 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-medium text-red-600">Investment</span>
                              <span className="text-lg font-bold text-red-600">
                                {formatCurrency(expense)}
                              </span>
                            </div>
                            <div className="w-full bg-red-200 rounded-full h-2 mb-3">
                              <div className="bg-red-500 h-2 rounded-full" style={{ width: '100%' }} />
                            </div>
                            
                            {estimatedReturn > 0 && (
                              <>
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-sm font-medium text-green-600">Return</span>
                                  <span className="text-lg font-bold text-green-600">
                                    {formatCurrency(estimatedReturn)}
                                  </span>
                                </div>
                                <div className="w-full bg-green-200 rounded-full h-2 mb-3">
                                  <div 
                                    className="bg-green-500 h-2 rounded-full transition-all duration-1000" 
                                    style={{ width: `${Math.min(100, (estimatedReturn / Math.max(expense * 10, estimatedReturn)) * 100)}%` }} 
                                  />
                                </div>
                                
                                {/* ROI Metrics */}
                                <div className="border-t pt-3 mt-3">
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600">ROI Multiplier</span>
                                    <span className="font-bold text-purple-600">
                                      {roiMultiplier >= 1 ? `${roiMultiplier.toFixed(1)}x` : 'TBD'}
                                    </span>
                                  </div>
                                  {roiPercentage > 0 && (
                                    <div className="flex items-center justify-between mt-1">
                                      <span className="text-sm text-gray-600">ROI Percentage</span>
                                      <span className="font-bold text-purple-600">
                                        +{roiPercentage.toFixed(0)}%
                                      </span>
                                    </div>
                                  )}
                                </div>
                              </>
                            )}
                          </div>
                          
                          {/* Expected vs Actual */}
                          <div className="text-sm space-y-2">
                            <div>
                              <span className="font-medium text-gray-700">Expected:</span>
                              <p className="text-gray-600 mt-1 text-xs leading-relaxed">
                                {gift.expectedOutcome || 'No expectation set'}
                              </p>
                            </div>
                            <div>
                              <span className="font-medium text-gray-700">Actual:</span>
                              <p className="text-gray-600 mt-1 text-xs leading-relaxed">
                                {gift.actualOutcome || 'Pending outcome'}
                              </p>
                            </div>
                          </div>
                          
                          {/* ROI Status Indicator */}
                          <div className="flex items-center justify-center pt-2">
                            {estimatedReturn === 0 ? (
                              <Badge variant="outline" className="text-yellow-600 border-yellow-300">
                                Outcome Pending
                              </Badge>
                            ) : roiMultiplier >= 5 ? (
                              <Badge className="bg-green-100 text-green-800">
                                Excellent ROI
                              </Badge>
                            ) : roiMultiplier >= 2 ? (
                              <Badge className="bg-blue-100 text-blue-800">
                                Good ROI
                              </Badge>
                            ) : roiMultiplier >= 1 ? (
                              <Badge className="bg-yellow-100 text-yellow-800">
                                Break Even+
                              </Badge>
                            ) : (
                              <Badge className="bg-red-100 text-red-800">
                                Loss
                              </Badge>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
            </div>

            {giftInteractions.length === 0 && (
              <Card>
                <CardContent className="py-12">
                  <div className="text-center">
                    <Gift className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Gift Interactions Yet</h3>
                    <p className="text-gray-500 mb-4">
                      Start tracking your client relationship investments to see ROI visualizations like:
                    </p>
                    <div className="bg-gray-50 rounded-lg p-4 max-w-md mx-auto">
                      <div className="text-sm space-y-2">
                        <div className="flex justify-between">
                          <span className="text-red-600">$100 lunch expense</span>
                          <span className="text-gray-400">→</span>
                          <span className="text-green-600">$1,000 job</span>
                        </div>
                        <div className="text-center">
                          <Badge className="bg-green-100 text-green-800">10x ROI (900% return)</Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Summary ROI Stats */}
            {giftInteractions.length > 0 && (
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <TrendingUp className="mr-2 h-5 w-5" />
                    Overall ROI Performance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-red-600">
                        {formatCurrency(totalGiftExpenses)}
                      </div>
                      <div className="text-sm text-gray-500 mt-1">Total Investment</div>
                      <div className="text-xs text-gray-400 mt-1">Across all gift interactions</div>
                    </div>
                    
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {(() => {
                          const totalReturns = giftInteractions.reduce((sum, gift) => {
                            const outcomeText = gift.actualOutcome || '';
                            const dollarMatches = outcomeText.match(/\$[\d,]+/g);
                            return sum + (dollarMatches ? 
                              dollarMatches.reduce((subSum, match) => subSum + parseFloat(match.replace(/[$,]/g, '')), 0) : 0);
                          }, 0);
                          return formatCurrency(totalReturns);
                        })()}
                      </div>
                      <div className="text-sm text-gray-500 mt-1">Documented Returns</div>
                      <div className="text-xs text-gray-400 mt-1">From actual outcomes</div>
                    </div>
                    
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">
                        {(() => {
                          const totalReturns = giftInteractions.reduce((sum, gift) => {
                            const outcomeText = gift.actualOutcome || '';
                            const dollarMatches = outcomeText.match(/\$[\d,]+/g);
                            return sum + (dollarMatches ? 
                              dollarMatches.reduce((subSum, match) => subSum + parseFloat(match.replace(/[$,]/g, '')), 0) : 0);
                          }, 0);
                          const overallROI = totalGiftExpenses > 0 && totalReturns > 0 ? 
                            ((totalReturns - totalGiftExpenses) / totalGiftExpenses * 100) : 0;
                          return overallROI > 0 ? `+${overallROI.toFixed(0)}%` : 'TBD';
                        })()}
                      </div>
                      <div className="text-sm text-gray-500 mt-1">Overall ROI</div>
                      <div className="text-xs text-gray-400 mt-1">Total return percentage</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Detailed Gift Interactions Table */}
            <Card className="mt-6">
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
            </div>
          )}

          {selectedReport === "projects" && (
            <div className="space-y-8">
              <div className="text-center py-8 text-gray-500">
                Project analytics coming soon...
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
