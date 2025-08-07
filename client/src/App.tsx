import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { useIsMobile } from "@/hooks/use-mobile";
import { QuickActionsFAB } from "@/components/mobile/QuickActionsFAB";
import { MobileBottomNav } from "@/components/mobile/MobileBottomNav";
import { OfflineIndicator } from "@/components/mobile/OfflineIndicator";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import Dashboard from "@/pages/dashboard";
import Clients from "@/pages/clients";
import Projects from "@/pages/projects";
import Communications from "@/pages/communications";
import Reports from "@/pages/reports";
import Documents from "@/pages/documents";
import FileExplorer from "@/pages/file-explorer";
import ProjectDetail from "@/pages/project-detail";
import ClientDetail from "@/pages/client-detail";
import FieldTools from "@/pages/field-tools";
import Sidebar from "@/components/sidebar";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();
  const isMobile = useIsMobile();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Switch>
        <Route path="/" component={Landing} />
        <Route component={Landing} />
      </Switch>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50 relative">
      <Sidebar />
      <div className={`${isMobile ? 'w-full' : 'md:pl-64'} flex flex-col flex-1 min-w-0 ${isMobile ? 'pb-16' : ''}`}>
        <main className="flex-1 relative overflow-y-auto focus:outline-none px-0">
          <Switch>
            <Route path="/" component={Dashboard} />
            <Route path="/home" component={Home} />
            <Route path="/dashboard" component={Dashboard} />
            <Route path="/clients" component={Clients} />
            <Route path="/client/:id" component={ClientDetail} />
            <Route path="/projects" component={Projects} />
            <Route path="/projects/:id" component={ProjectDetail} />
            <Route path="/communications" component={Communications} />
            <Route path="/documents" component={Documents} />
        <Route path="/files" component={FileExplorer} />
            <Route path="/reports" component={Reports} />
            <Route path="/field-tools" component={FieldTools} />
            <Route path="/field-tools/:clientId" component={FieldTools} />
            <Route path="/field-tools/:clientId/:projectId" component={FieldTools} />
            <Route component={NotFound} />
          </Switch>
        </main>
      </div>

      {/* Mobile-specific components */}
      <OfflineIndicator />
      <QuickActionsFAB />
      <MobileBottomNav />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
