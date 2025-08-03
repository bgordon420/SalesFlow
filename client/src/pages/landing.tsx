import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Users, FileText, BarChart3 } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            FloorPro CRM
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            The complete customer relationship management solution for commercial flooring contractors. 
            Manage clients, track projects, and grow your business.
          </p>
          <Button
            size="lg"
            className="px-8 py-3 text-lg"
            onClick={() => window.location.href = "/api/login"}
          >
            Get Started
          </Button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          <Card className="text-center">
            <CardHeader>
              <Users className="w-12 h-12 mx-auto text-blue-600 mb-4" />
              <CardTitle className="text-lg">Client Management</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Organize and track relationships with general contractors, property managers, and end users.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <Building2 className="w-12 h-12 mx-auto text-green-600 mb-4" />
              <CardTitle className="text-lg">Project Tracking</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Monitor project progress from initial leads through completion with detailed status tracking.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <FileText className="w-12 h-12 mx-auto text-purple-600 mb-4" />
              <CardTitle className="text-lg">Communication Hub</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Log all client interactions, meetings, and project conversations in one centralized location.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <BarChart3 className="w-12 h-12 mx-auto text-orange-600 mb-4" />
              <CardTitle className="text-lg">Business Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Get insights into your pipeline value, win rates, and business performance metrics.
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">
            Ready to streamline your flooring business?
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            Join flooring professionals who trust FloorPro CRM to manage their client relationships and grow their business.
          </p>
          <Button
            size="lg"
            variant="outline"
            className="px-8 py-3 text-lg"
            onClick={() => window.location.href = "/api/login"}
          >
            Sign In
          </Button>
        </div>
      </div>
    </div>
  );
}