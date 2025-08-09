import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { useIsMobile } from "@/hooks/use-mobile";
import { QuickActionsFAB } from "@/components/mobile/QuickActionsFAB";
import { MobileBottomNav } from "@/components/mobile/MobileBottomNav";
import { GlobalSearch } from "@/components/GlobalSearch";
import { useGlobalSearch } from "@/hooks/useGlobalSearch";
import { useState } from "react";

import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import Dashboard from "@/pages/dashboard";
import Clients from "@/pages/clients";
import Projects from "@/pages/projects";
import Communications from "@/pages/communications";
import Reports from "@/pages/reports";
import Documents from "@/pages/documents";
import AuditLogs from "@/pages/audit-logs";
import FileExplorer from "@/pages/file-explorer";
import ProjectDetail from "@/pages/project-detail";
import ClientDetail from "@/pages/client-detail";
import FieldTools from "@/pages/field-tools";
import Sidebar from "@/components/sidebar";

function Router() {
  const isMobile = useIsMobile();
  const [showCreateClientModal, setShowCreateClientModal] = useState(false);
  const [showCreateProjectModal, setShowCreateProjectModal] = useState(false);
  const [showCreateCommunicationModal, setShowCreateCommunicationModal] = useState(false);

  // Authentication disabled for demo purposes - direct access to all features

  const handleActionSelect = (action: string) => {
    switch (action) {
      case 'create-client':
        setShowCreateClientModal(true);
        break;
      case 'create-project':
        setShowCreateProjectModal(true);
        break;
      case 'create-communication':
      case 'create-call':
        setShowCreateCommunicationModal(true);
        break;
    }
  };

  const { isOpen: isSearchOpen, openSearch, closeSearch } = useGlobalSearch(handleActionSelect);

  return (
    <div className="flex h-screen bg-gradient-to-br from-gray-50 to-gray-100/50 relative">
      <Sidebar />
      <div className={`${isMobile ? 'w-full' : 'md:pl-72'} flex flex-col flex-1 min-w-0 ${isMobile ? 'pb-16' : ''}`}>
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
            <Route path="/audit-logs" component={AuditLogs} />
            <Route path="/files" component={FileExplorer} />
            <Route path="/reports" component={Reports} />
            <Route path="/field-tools" component={FieldTools} />
            <Route path="/field-tools/:clientId" component={FieldTools} />
            <Route path="/field-tools/:clientId/:projectId" component={FieldTools} />
            <Route component={NotFound} />
          </Switch>
        </main>
      </div>

      {/* Global Search */}
      <GlobalSearch 
        isOpen={isSearchOpen} 
        onClose={closeSearch} 
        onActionSelect={handleActionSelect}
      />

      {/* Mobile-specific components */}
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
