import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, Briefcase, DollarSign, Trophy, Download, Plus, UserPlus, Building, MessageSquare, BarChart3 } from "lucide-react";
import { Link } from "wouter";
import { ProjectWithClient } from "@shared/schema";

interface DashboardMetrics {
  totalClients: number;
  activeProjects: number;
  pipelineValue: number;
  winRate: number;
  clientsByCategory: Record<string, number>;
  projectsByStatus: Record<string, number>;
  recentProjects: ProjectWithClient[];
}

export default function Dashboard() {
  const { data: metrics, isLoading } = useQuery<DashboardMetrics>({
    queryKey: ["/api/dashboard/metrics"],
  });

  const handleExportClients = async () => {
    window.open('/api/export/clients', '_blank');
  };

  const handleExportProjects = async () => {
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
    <div className="py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h2 className="text-xl md:text-2xl lg:text-3xl font-bold leading-7 text-gray-900 truncate">
              Dashboard
            </h2>
            <p className="mt-1 text-xs md:text-sm text-gray-500">
              Welcome back! Here's what's happening with your sales pipeline.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <Button variant="outline" onClick={handleExportClients} className="w-full sm:w-auto text-sm">
              <Download className="mr-2 h-3 w-3 sm:h-4 sm:w-4" />
              Export
            </Button>
            <Link href="/clients">
              <Button className="w-full sm:w-auto text-sm">
                <Plus className="mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                Add Client
              </Button>
            </Link>
          </div>
        </div>

        {/* Metrics Cards */}
        <div className="mt-8">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Users className="text-gray-400 h-8 w-8" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Total Clients</dt>
                      <dd className="text-lg font-medium text-gray-900">{metrics?.totalClients || 0}</dd>
                    </dl>
                  </div>
                </div>
              </CardContent>
              <div className="bg-gray-50 px-5 py-3">
                <div className="text-sm">
                  <span className="text-green-600 font-medium">Active</span>
                  <span className="text-gray-500"> client relationships</span>
                </div>
              </div>
            </Card>

            <Card>
              <CardContent className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Briefcase className="text-gray-400 h-8 w-8" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Active Projects</dt>
                      <dd className="text-lg font-medium text-gray-900">{metrics?.activeProjects || 0}</dd>
                    </dl>
                  </div>
                </div>
              </CardContent>
              <div className="bg-gray-50 px-5 py-3">
                <div className="text-sm">
                  <span className="text-green-600 font-medium">In progress</span>
                  <span className="text-gray-500"> opportunities</span>
                </div>
              </div>
            </Card>

            <Card>
              <CardContent className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <DollarSign className="text-gray-400 h-8 w-8" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Pipeline Value</dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {formatCurrency(metrics?.pipelineValue || 0)}
                      </dd>
                    </dl>
                  </div>
                </div>
              </CardContent>
              <div className="bg-gray-50 px-5 py-3">
                <div className="text-sm">
                  <span className="text-green-600 font-medium">Total estimated</span>
                  <span className="text-gray-500"> project value</span>
                </div>
              </div>
            </Card>

            <Card>
              <CardContent className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Trophy className="text-gray-400 h-8 w-8" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Win Rate</dt>
                      <dd className="text-lg font-medium text-gray-900">{metrics?.winRate || 0}%</dd>
                    </dl>
                  </div>
                </div>
              </CardContent>
              <div className="bg-gray-50 px-5 py-3">
                <div className="text-sm">
                  <span className="text-green-600 font-medium">Success rate</span>
                  <span className="text-gray-500"> for proposals</span>
                </div>
              </div>
            </Card>
          </div>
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
                              {project.status.charAt(0).toUpperCase() + project.status.slice(1)}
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

          {/* Client Categories */}
          <Card>
            <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Clients by Category</h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">Distribution of your client base</p>
            </div>
            <CardContent className="px-4 py-5 sm:p-6">
              <div className="space-y-4">
                {Object.entries(metrics?.clientsByCategory || {}).map(([category, count]) => {
                  const percentage = metrics?.totalClients ? Math.round((count / metrics.totalClients) * 100) : 0;
                  const displayName = category.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                  
                  return (
                    <div key={category} className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className={`h-4 w-4 rounded-full mr-3 ${
                          category === 'general_contractor' ? 'bg-primary' :
                          category === 'property_manager' ? 'bg-green-500' : 'bg-yellow-500'
                        }`} />
                        <span className="text-sm font-medium text-gray-900">{displayName}</span>
                      </div>
                      <div className="flex items-center">
                        <span className="text-sm text-gray-500 mr-4">{count}</span>
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${
                              category === 'general_contractor' ? 'bg-primary' :
                              category === 'property_manager' ? 'bg-green-500' : 'bg-yellow-500'
                            }`} 
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="text-sm text-gray-500 ml-2">{percentage}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 grid grid-cols-3 gap-4 text-center">
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="text-lg font-semibold text-gray-900">{metrics?.totalClients || 0}</div>
                  <div className="text-xs text-gray-500">Total Clients</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="text-lg font-semibold text-gray-900">{metrics?.activeProjects || 0}</div>
                  <div className="text-xs text-gray-500">Active Projects</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="text-lg font-semibold text-gray-900">{metrics?.projectsByStatus?.complete || 0}</div>
                  <div className="text-xs text-gray-500">Completed</div>
                </div>
              </div>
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
              <Link href="/clients">
                <div className="relative block w-full border-2 border-gray-300 border-dashed rounded-lg p-6 text-center hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary cursor-pointer">
                  <UserPlus className="text-gray-400 h-8 w-8 mx-auto mb-2" />
                  <span className="block text-sm font-medium text-gray-900">Add New Client</span>
                  <span className="block text-xs text-gray-500">Create a new client record</span>
                </div>
              </Link>

              <Link href="/projects">
                <div className="relative block w-full border-2 border-gray-300 border-dashed rounded-lg p-6 text-center hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary cursor-pointer">
                  <Briefcase className="text-gray-400 h-8 w-8 mx-auto mb-2" />
                  <span className="block text-sm font-medium text-gray-900">Create Project</span>
                  <span className="block text-xs text-gray-500">Start a new project</span>
                </div>
              </Link>

              <Link href="/communications">
                <div className="relative block w-full border-2 border-gray-300 border-dashed rounded-lg p-6 text-center hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary cursor-pointer">
                  <MessageSquare className="text-gray-400 h-8 w-8 mx-auto mb-2" />
                  <span className="block text-sm font-medium text-gray-900">Log Communication</span>
                  <span className="block text-xs text-gray-500">Record client interaction</span>
                </div>
              </Link>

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
      </div>
    </div>
  );
}
