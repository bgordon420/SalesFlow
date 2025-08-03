import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { useIsMobile } from "@/hooks/use-mobile";
import { MobileQuickStats } from "@/components/mobile/MobileQuickStats";
import { MobileHeader } from "@/components/mobile/MobileHeader";
import { Building2, Users, FileText, BarChart3, LogOut, TrendingUp, Clock, Calendar } from "lucide-react";

export default function Home() {
  const { user } = useAuth();
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <div className="min-h-screen bg-gray-50 mobile-scroll">
        <MobileHeader 
          title="Dashboard"
        />

        {/* Mobile Quick Stats */}
        <MobileQuickStats />

        {/* Quick Actions Grid */}
        <div className="mobile-container">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3 mb-6">
            <Link href="/clients">
              <Card className="mobile-card cursor-pointer active:scale-95 transition-transform">
                <CardContent className="p-4 text-center">
                  <Users className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                  <div className="text-sm font-medium text-gray-900">Clients</div>
                  <div className="text-xs text-gray-500">Manage relationships</div>
                </CardContent>
              </Card>
            </Link>
            
            <Link href="/projects">
              <Card className="mobile-card cursor-pointer active:scale-95 transition-transform">
                <CardContent className="p-4 text-center">
                  <Building2 className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <div className="text-sm font-medium text-gray-900">Projects</div>
                  <div className="text-xs text-gray-500">Track progress</div>
                </CardContent>
              </Card>
            </Link>

            <Link href="/communications">
              <Card className="mobile-card cursor-pointer active:scale-95 transition-transform">
                <CardContent className="p-4 text-center">
                  <FileText className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                  <div className="text-sm font-medium text-gray-900">Communications</div>
                  <div className="text-xs text-gray-500">Log interactions</div>
                </CardContent>
              </Card>
            </Link>

            <Link href="/reports">
              <Card className="mobile-card cursor-pointer active:scale-95 transition-transform">
                <CardContent className="p-4 text-center">
                  <BarChart3 className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                  <div className="text-sm font-medium text-gray-900">Reports</div>
                  <div className="text-xs text-gray-500">View analytics</div>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="mobile-container">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Recent Activity</h3>
          <div className="mobile-spacing">
            <Card className="mobile-card">
              <CardContent className="p-3">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-900">Project Awarded</div>
                    <div className="text-xs text-gray-500">Downtown Office Complex - $45,000</div>
                    <div className="text-xs text-gray-400 mt-1">2 hours ago</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="mobile-card">
              <CardContent className="p-3">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <Clock className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-900">Follow-up Reminder</div>
                    <div className="text-xs text-gray-500">Call ABC Property Management</div>
                    <div className="text-xs text-gray-400 mt-1">Due today</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="mobile-card">
              <CardContent className="p-3">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-4 h-4 text-purple-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-900">Meeting Scheduled</div>
                    <div className="text-xs text-gray-500">Site visit with GC Partners</div>
                    <div className="text-xs text-gray-400 mt-1">Tomorrow 10:00 AM</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Account Section */}
        <div className="mobile-container pb-20">
          <Card className="mobile-card">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                    <span className="text-sm font-medium text-gray-600">
                      {((user as any)?.firstName?.[0] || (user as any)?.email?.[0] || 'U').toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {(user as any)?.firstName || 'User'}
                    </div>
                    <div className="text-xs text-gray-500">
                      {(user as any)?.email}
                    </div>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.location.href = "/api/logout"}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="container mx-auto px-4 py-4 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <h1 className="text-xl md:text-2xl font-bold text-gray-900">FloorPro CRM</h1>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
            <span className="text-xs sm:text-sm text-gray-600 truncate">
              Welcome, {(user as any)?.firstName || (user as any)?.email || 'User'}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.location.href = "/api/logout"}
              className="w-full sm:w-auto"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 md:py-8">
        <div className="mb-6 md:mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
            Welcome to your CRM dashboard
          </h2>
          <p className="text-gray-600 text-sm md:text-base">
            Manage your commercial flooring business with ease. Choose a section below to get started.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6 md:mb-8">
          <Link href="/dashboard">
            <Card className="cursor-pointer hover:shadow-lg transition-shadow">
              <CardHeader>
                <BarChart3 className="w-8 h-8 text-blue-600 mb-2" />
                <CardTitle className="text-lg">Dashboard</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  View key metrics, pipeline value, and business performance analytics.
                </CardDescription>
              </CardContent>
            </Card>
          </Link>

          <Link href="/clients">
            <Card className="cursor-pointer hover:shadow-lg transition-shadow">
              <CardHeader>
                <Users className="w-8 h-8 text-green-600 mb-2" />
                <CardTitle className="text-lg">Clients</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Manage relationships with general contractors, property managers, and end users.
                </CardDescription>
              </CardContent>
            </Card>
          </Link>

          <Link href="/projects">
            <Card className="cursor-pointer hover:shadow-lg transition-shadow">
              <CardHeader>
                <Building2 className="w-8 h-8 text-purple-600 mb-2" />
                <CardTitle className="text-lg">Projects</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Track projects from leads through completion with detailed status monitoring.
                </CardDescription>
              </CardContent>
            </Card>
          </Link>

          <Link href="/communications">
            <Card className="cursor-pointer hover:shadow-lg transition-shadow">
              <CardHeader>
                <FileText className="w-8 h-8 text-orange-600 mb-2" />
                <CardTitle className="text-lg">Communications</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Log and track all client interactions, meetings, and project discussions.
                </CardDescription>
              </CardContent>
            </Card>
          </Link>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>
                Common tasks to get you started
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href="/clients">
                <Button variant="outline" className="w-full justify-start">
                  <Users className="w-4 h-4 mr-2" />
                  Add New Client
                </Button>
              </Link>
              <Link href="/projects">
                <Button variant="outline" className="w-full justify-start">
                  <Building2 className="w-4 h-4 mr-2" />
                  Create Project
                </Button>
              </Link>
              <Link href="/communications">
                <Button variant="outline" className="w-full justify-start">
                  <FileText className="w-4 h-4 mr-2" />
                  Log Communication
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Getting Started</CardTitle>
              <CardDescription>
                Tips for using FloorPro CRM effectively
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="text-sm">
                <h4 className="font-medium mb-1">1. Set up your clients</h4>
                <p className="text-gray-600">Add your existing clients and categorize them by type.</p>
              </div>
              <div className="text-sm">
                <h4 className="font-medium mb-1">2. Create projects</h4>
                <p className="text-gray-600">Track your current opportunities and active projects.</p>
              </div>
              <div className="text-sm">
                <h4 className="font-medium mb-1">3. Log communications</h4>
                <p className="text-gray-600">Keep detailed records of all client interactions.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}