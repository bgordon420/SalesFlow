import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { permissionManager } from "@/lib/permissions";
import { useIsMobile } from "@/hooks/use-mobile";
import { ProjectMediaUpload } from "@/components/mobile/ProjectMediaUpload";
import { 
  Camera, 
  Video, 
  Upload, 
  ArrowLeft, 
  MapPin, 
  Clock,
  User,
  Calendar,
  FileText,
  Wrench
} from "lucide-react";

export default function FieldTools() {
  const user = { firstName: 'Demo', lastName: 'User', email: 'demo@floorpro.com' }; // Demo user for field tools
  const isMobile = useIsMobile();
  const [activeTab, setActiveTab] = useState("upload");
  const [mobileMenuExpanded, setMobileMenuExpanded] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50/50">
      {/* Mobile Header */}
      {isMobile && (
        <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </Link>
            <div className="text-center">
              <h1 className="text-lg font-semibold">Field Tools</h1>
            </div>
            <div className="w-16" /> {/* Spacer for balance */}
          </div>
        </div>
      )}

      {/* Desktop Header */}
      {!isMobile && (
        <div className="container mx-auto px-4 py-6 max-w-4xl">
          <div className="flex items-center gap-4 mb-6">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">Field Tools</h1>
              <p className="text-gray-600">Mobile productivity suite for field workers</p>
            </div>
          </div>
        </div>
      )}

      <div className={`${isMobile ? 'px-4 py-4' : 'container mx-auto px-4 max-w-4xl'}`}>
        {/* User Info Card */}
        {user && (
          <Card className={`${isMobile ? 'mb-4' : 'mb-6'} ${isMobile ? 'mx-0' : ''}`}>
            <CardContent className={`${isMobile ? 'p-3' : 'p-4'}`}>
              <div className="flex items-center gap-3">
                <div className={`${isMobile ? 'w-8 h-8' : 'w-10 h-10'} bg-blue-100 rounded-full flex items-center justify-center`}>
                  <User className={`${isMobile ? 'h-4 w-4' : 'h-5 w-5'} text-blue-600`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className={`font-medium ${isMobile ? 'text-sm' : ''} truncate`}>
                    {user.firstName || ''} {user.lastName || ''}
                  </div>
                  <div className={`${isMobile ? 'text-xs' : 'text-sm'} text-gray-600 truncate`}>
                    {user.email || 'No email'}
                  </div>
                </div>
                <div className="flex-shrink-0">
                  <Badge variant="outline" className={`${isMobile ? 'text-xs px-2 py-1' : 'text-xs'}`}>
                    <Clock className={`${isMobile ? 'h-3 w-3 mr-1' : 'h-3 w-3 mr-1'}`} />
                    {isMobile 
                      ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                      : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    }
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Main Tools */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className={`${isMobile ? 'space-y-4' : 'space-y-6'}`}>
          {isMobile ? (
            /* Mobile: Collapsible Menu */
            <div className="space-y-3">
              <Button
                variant="outline"
                onClick={() => setMobileMenuExpanded(!mobileMenuExpanded)}
                className="w-full justify-between h-12"
              >
                <div className="flex items-center gap-2">
                  {activeTab === 'upload' && <Upload className="h-4 w-4" />}
                  {activeTab === 'photos' && <Camera className="h-4 w-4" />}
                  {activeTab === 'videos' && <Video className="h-4 w-4" />}
                  {activeTab === 'tools' && <Wrench className="h-4 w-4" />}
                  <span className="font-medium">
                    {activeTab === 'upload' && 'Upload Files'}
                    {activeTab === 'photos' && 'Take Photos'}
                    {activeTab === 'videos' && 'Record Videos'}
                    {activeTab === 'tools' && 'Field Tools'}
                  </span>
                </div>
                <div className="text-xs text-gray-500">
                  {mobileMenuExpanded ? '▲' : '▼'}
                </div>
              </Button>
              
              {mobileMenuExpanded && (
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: 'upload', icon: Upload, label: 'Upload Files' },
                    { value: 'photos', icon: Camera, label: 'Take Photos' },
                    { value: 'videos', icon: Video, label: 'Record Videos' },
                    { value: 'tools', icon: Wrench, label: 'Field Tools' }
                  ].map((tab) => (
                    <Button
                      key={tab.value}
                      variant={activeTab === tab.value ? 'default' : 'outline'}
                      onClick={() => {
                        setActiveTab(tab.value);
                        setMobileMenuExpanded(false);
                      }}
                      className="h-16 flex flex-col gap-1"
                    >
                      <tab.icon className="h-4 w-4" />
                      <span className="text-xs">{tab.label}</span>
                    </Button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* Desktop: Tab List */
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="upload" className="flex flex-col gap-1 h-16">
                <Upload className="h-4 w-4" />
                <span className="text-xs">Upload</span>
              </TabsTrigger>
              <TabsTrigger value="photos" className="flex flex-col gap-1 h-16">
                <Camera className="h-4 w-4" />
                <span className="text-xs">Photos</span>
              </TabsTrigger>
              <TabsTrigger value="videos" className="flex flex-col gap-1 h-16">
                <Video className="h-4 w-4" />
                <span className="text-xs">Videos</span>
              </TabsTrigger>
              <TabsTrigger value="tools" className="flex flex-col gap-1 h-16">
                <Wrench className="h-4 w-4" />
                <span className="text-xs">Tools</span>
              </TabsTrigger>
            </TabsList>
          )}

          {/* Upload Tab */}
          <TabsContent value="upload">
            <div className={`${isMobile ? 'px-0' : ''}`}>
              <ProjectMediaUpload />
            </div>
          </TabsContent>

          {/* Photos Tab */}
          <TabsContent value="photos">
            <Card className={`${isMobile ? 'mx-0' : ''}`}>
              <CardHeader className={`${isMobile ? 'pb-3' : ''}`}>
                <CardTitle className={`flex items-center gap-2 ${isMobile ? 'text-lg' : ''}`}>
                  <Camera className={`${isMobile ? 'h-4 w-4' : 'h-5 w-5'}`} />
                  Quick Photo Capture
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className={`text-center ${isMobile ? 'py-6' : 'py-8'}`}>
                  <Camera className={`${isMobile ? 'h-10 w-10' : 'h-12 w-12'} mx-auto mb-4 text-gray-400`} />
                  <h3 className={`${isMobile ? 'text-base' : 'text-lg'} font-medium mb-2`}>
                    Capture Project Photos
                  </h3>
                  <p className={`text-gray-600 mb-4 ${isMobile ? 'text-sm px-2' : ''}`}>
                    Take photos directly from your camera and attach them to projects instantly
                  </p>
                  <Button onClick={() => setActiveTab("upload")} className={`${isMobile ? 'w-full' : ''}`}>
                    <Camera className="h-4 w-4 mr-2" />
                    Start Taking Photos
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Videos Tab */}
          <TabsContent value="videos">
            <Card className={`${isMobile ? 'mx-0' : ''}`}>
              <CardHeader className={`${isMobile ? 'pb-3' : ''}`}>
                <CardTitle className={`flex items-center gap-2 ${isMobile ? 'text-lg' : ''}`}>
                  <Video className={`${isMobile ? 'h-4 w-4' : 'h-5 w-5'}`} />
                  Video Recording
                </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Video className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium mb-2">Record Project Videos</h3>
                <p className="text-gray-600 mb-4">
                  Record progress videos, walkthroughs, and site documentation
                </p>
                <Button onClick={() => setActiveTab("upload")}>
                  <Video className="h-4 w-4 mr-2" />
                  Start Recording
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tools Tab */}
        <TabsContent value="tools">
          <div className="grid gap-4">
            {/* Quick Access Tools */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wrench className="h-5 w-5" />
                  Quick Access
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  <Link href="/projects">
                    <Button variant="outline" className="w-full h-16 flex flex-col gap-1">
                      <FileText className="h-5 w-5" />
                      <span className="text-xs">Projects</span>
                    </Button>
                  </Link>
                  <Link href="/clients">
                    <Button variant="outline" className="w-full h-16 flex flex-col gap-1">
                      <User className="h-5 w-5" />
                      <span className="text-xs">Clients</span>
                    </Button>
                  </Link>
                  <Link href="/communications">
                    <Button variant="outline" className="w-full h-16 flex flex-col gap-1">
                      <Calendar className="h-5 w-5" />
                      <span className="text-xs">Comms</span>
                    </Button>
                  </Link>
                  <Link href="/documents">
                    <Button variant="outline" className="w-full h-16 flex flex-col gap-1">
                      <Upload className="h-5 w-5" />
                      <span className="text-xs">Files</span>
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Location Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Location Info
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-4">
                  <MapPin className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                  <p className="text-sm text-gray-600">
                    Location services will be integrated to tag uploads with GPS coordinates
                  </p>
                  <Button variant="outline" size="sm" className="mt-2" disabled>
                    Enable Location
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}