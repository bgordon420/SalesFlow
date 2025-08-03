import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { Building2, Users, FileText, BarChart3, LogOut } from "lucide-react";

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">FloorPro CRM</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">
              Welcome, {(user as any)?.firstName || (user as any)?.email || 'User'}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.location.href = "/api/logout"}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome to your CRM dashboard
          </h2>
          <p className="text-gray-600">
            Manage your commercial flooring business with ease. Choose a section below to get started.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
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