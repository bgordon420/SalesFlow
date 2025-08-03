import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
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
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("upload");

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      {/* Header */}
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

      {/* User Info Card */}
      {user && (
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <User className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="font-medium">
                  {user.firstName || ''} {user.lastName || ''}
                </div>
                <div className="text-sm text-gray-600">{user.email || 'No email'}</div>
              </div>
              <div className="ml-auto">
                <Badge variant="outline" className="text-xs">
                  <Clock className="h-3 w-3 mr-1" />
                  {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Tools */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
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

        {/* Upload Tab */}
        <TabsContent value="upload">
          <ProjectMediaUpload />
        </TabsContent>

        {/* Photos Tab */}
        <TabsContent value="photos">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Camera className="h-5 w-5" />
                Quick Photo Capture
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Camera className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium mb-2">Capture Project Photos</h3>
                <p className="text-gray-600 mb-4">
                  Take photos directly from your camera and attach them to projects instantly
                </p>
                <Button onClick={() => setActiveTab("upload")}>
                  <Camera className="h-4 w-4 mr-2" />
                  Start Taking Photos
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Videos Tab */}
        <TabsContent value="videos">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Video className="h-5 w-5" />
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
  );
}