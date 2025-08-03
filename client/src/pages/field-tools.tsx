import { useState } from "react";
import { useParams } from "wouter";
import { ArrowLeft, Ruler, Clock, FileText, Shield, Hammer, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useIsMobile } from "@/hooks/use-mobile";
import { MobileHeader } from "@/components/mobile/MobileHeader";
import { DigitalSignature } from "@/components/field/DigitalSignature";
import { MeasurementTools } from "@/components/field/MeasurementTools";
import { TimeTracker } from "@/components/field/TimeTracker";
import { SafetyChecklist } from "@/components/field/SafetyChecklist";
import { useQuery } from "@tanstack/react-query";

type FieldTool = 'signature' | 'measurement' | 'time' | 'safety' | null;

export default function FieldTools() {
  const [activeTool, setActiveTool] = useState<FieldTool>(null);
  const { clientId, projectId } = useParams();
  const isMobile = useIsMobile();

  // Fetch client and project data for context
  const { data: client } = useQuery({
    queryKey: [`/api/clients/${clientId}`],
    enabled: !!clientId,
  });

  const { data: project } = useQuery({
    queryKey: [`/api/projects/${projectId}`],
    enabled: !!projectId,
  });

  const fieldTools = [
    {
      id: 'signature' as const,
      title: 'Digital Signature',
      description: 'Capture electronic signatures for contracts and approvals',
      icon: FileText,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      features: ['Contract signing', 'Change order approval', 'Inspection sign-off', 'Legal compliance']
    },
    {
      id: 'measurement' as const,
      title: 'Measurement Tools',
      description: 'Calculate areas, perimeters, and material requirements',
      icon: Ruler,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      features: ['Area calculations', 'Material estimates', 'Multiple shapes', 'Unit conversions']
    },
    {
      id: 'time' as const,
      title: 'Time Tracker',
      description: 'Track billable hours and project time with GPS location',
      icon: Clock,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      features: ['Billable time tracking', 'GPS location logging', 'Task categorization', 'Automatic calculations']
    },
    {
      id: 'safety' as const,
      title: 'Safety Checklist',
      description: 'Comprehensive safety inspections with photo verification',
      icon: Shield,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      features: ['Pre-work inspections', 'Photo verification', 'Compliance tracking', 'Incident reporting']
    }
  ];

  const handleToolComplete = (toolId: FieldTool) => {
    setActiveTool(null);
    // Could add success notification or redirect here
  };

  if (activeTool) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        {activeTool === 'signature' && (
          <DigitalSignature
            onSave={() => handleToolComplete('signature')}
            onCancel={() => setActiveTool(null)}
            clientName={client?.name}
            projectName={project?.name}
            documentTitle="Field Work Agreement"
          />
        )}
        
        {activeTool === 'measurement' && (
          <MeasurementTools
            onSave={() => handleToolComplete('measurement')}
            onCancel={() => setActiveTool(null)}
            clientId={clientId}
            projectId={projectId}
          />
        )}
        
        {activeTool === 'time' && (
          <TimeTracker
            clientId={clientId}
            projectId={projectId}
            onSave={() => handleToolComplete('time')}
          />
        )}
        
        {activeTool === 'safety' && (
          <SafetyChecklist
            clientId={clientId}
            projectId={projectId}
            onSave={() => handleToolComplete('safety')}
            onCancel={() => setActiveTool(null)}
          />
        )}
      </div>
    );
  }

  if (isMobile) {
    return (
      <div className="min-h-screen bg-gray-50">
        <MobileHeader 
          title="Field Tools"
          showBack={true}
        />

        <div className="mobile-container pb-20">
          {/* Context Info */}
          {(client || project) && (
            <Card className="mobile-card mb-4">
              <CardContent className="p-3">
                <div className="text-sm">
                  {client && <div className="font-medium text-gray-900">Client: {client.name}</div>}
                  {project && <div className="text-gray-600">Project: {project.name}</div>}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tool Grid */}
          <div className="space-y-3">
            {fieldTools.map((tool) => (
              <Card 
                key={tool.id}
                className="mobile-card cursor-pointer active:scale-95 transition-transform"
                onClick={() => setActiveTool(tool.id)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className={`w-12 h-12 rounded-lg ${tool.bgColor} flex items-center justify-center flex-shrink-0`}>
                      <tool.icon className={`w-6 h-6 ${tool.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-gray-900 mb-1">{tool.title}</div>
                      <div className="text-sm text-gray-600 mb-2">{tool.description}</div>
                      <div className="flex flex-wrap gap-1">
                        {tool.features.slice(0, 2).map((feature, index) => (
                          <span key={index} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">
                            {feature}
                          </span>
                        ))}
                        {tool.features.length > 2 && (
                          <span className="text-xs text-gray-500">+{tool.features.length - 2} more</span>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Help Section */}
          <Card className="mobile-card mt-6">
            <CardContent className="p-4 text-center">
              <Hammer className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <div className="text-sm font-medium text-gray-900 mb-1">Field Worker Tools</div>
              <div className="text-xs text-gray-600">
                Professional tools designed for on-site productivity and compliance in commercial flooring projects.
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Desktop version
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" onClick={() => window.history.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Field Worker Tools</h1>
            <p className="text-gray-600 mt-1">Professional tools for on-site productivity and compliance</p>
          </div>
        </div>

        {/* Context Info */}
        {(client || project) && (
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <Settings className="h-5 w-5 text-gray-400" />
                <div>
                  {client && <div className="font-medium text-gray-900">Client: {client.name}</div>}
                  {project && <div className="text-gray-600">Project: {project.name}</div>}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Tools Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
          {fieldTools.map((tool) => (
            <Card 
              key={tool.id}
              className="cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-[1.02]"
              onClick={() => setActiveTool(tool.id)}
            >
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-lg ${tool.bgColor} flex items-center justify-center`}>
                    <tool.icon className={`w-6 h-6 ${tool.color}`} />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{tool.title}</CardTitle>
                    <CardDescription>{tool.description}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="text-sm font-medium text-gray-700">Key Features:</div>
                  <div className="grid grid-cols-2 gap-2">
                    {tool.features.map((feature, index) => (
                      <div key={index} className="text-sm text-gray-600 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                        {feature}
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Help Section */}
        <Card className="mt-8">
          <CardContent className="p-6 text-center">
            <Hammer className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Professional Field Tools</h3>
            <p className="text-gray-600 max-w-2xl mx-auto">
              These tools are specifically designed for commercial flooring contractors to improve on-site 
              productivity, ensure compliance, and maintain professional standards. Each tool integrates 
              with your CRM to provide seamless documentation and billing.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}