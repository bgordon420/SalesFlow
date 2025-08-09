import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { 
  Download, 
  FileText, 
  Calendar,
  TrendingUp,
  Users,
  DollarSign,
  Briefcase,
  Gift,
  Clock
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { format, subMonths, startOfMonth, endOfMonth } from "date-fns";
import jsPDF from "jspdf";
import "jspdf-autotable";
import Papa from "papaparse";
import html2canvas from "html2canvas";

interface ExportTimeFrame {
  label: string;
  value: string;
  startDate: Date;
  endDate: Date;
}

interface AnalyticsData {
  totalClients: number;
  activeProjects: number;
  totalRevenue: number;
  completedProjects: number;
  averageProjectValue: number;
  totalCommissions: number;
  giftInteractionROI: number;
  averagePaybackPeriod: number;
  clientsByCategory: Record<string, number>;
  projectsByStatus: Record<string, number>;
  monthlyRevenue: Array<{ month: string; revenue: number }>;
  topClients: Array<{ name: string; company: string; totalValue: number }>;
  recentActivities: Array<{ type: string; description: string; date: string }>;
}

export function AnalyticsExport() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedTimeFrame, setSelectedTimeFrame] = useState<string>("last3months");
  const [customStartDate, setCustomStartDate] = useState("");
  const [customEndDate, setCustomEndDate] = useState("");
  const [isExporting, setIsExporting] = useState(false);

  // Generate time frame options
  const getTimeFrames = (): ExportTimeFrame[] => {
    const now = new Date();
    return [
      {
        label: "Last 30 Days",
        value: "last30days",
        startDate: subMonths(now, 1),
        endDate: now
      },
      {
        label: "Last 3 Months",
        value: "last3months",
        startDate: subMonths(now, 3),
        endDate: now
      },
      {
        label: "Last 6 Months",
        value: "last6months",
        startDate: subMonths(now, 6),
        endDate: now
      },
      {
        label: "Last 12 Months",
        value: "last12months",
        startDate: subMonths(now, 12),
        endDate: now
      },
      {
        label: "This Year",
        value: "thisyear",
        startDate: new Date(now.getFullYear(), 0, 1),
        endDate: now
      },
      {
        label: "Custom Range",
        value: "custom",
        startDate: customStartDate ? new Date(customStartDate) : subMonths(now, 3),
        endDate: customEndDate ? new Date(customEndDate) : now
      }
    ];
  };

  const timeFrames = getTimeFrames();
  const currentTimeFrame = timeFrames.find(tf => tf.value === selectedTimeFrame);

  // Fetch analytics data for the selected time frame
  const { data: analyticsData, isLoading } = useQuery<AnalyticsData>({
    queryKey: ["/api/analytics/export", selectedTimeFrame, customStartDate, customEndDate],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (currentTimeFrame) {
        params.append("startDate", currentTimeFrame.startDate.toISOString());
        params.append("endDate", currentTimeFrame.endDate.toISOString());
      }
      const response = await fetch(`/api/analytics/export?${params}`);
      if (!response.ok) throw new Error("Failed to fetch analytics data");
      return response.json();
    },
    enabled: !!currentTimeFrame
  });

  const exportToPDF = async () => {
    if (!analyticsData || !currentTimeFrame) return;
    
    setIsExporting(true);
    try {
      const pdf = new jsPDF();
      const pageWidth = pdf.internal.pageSize.getWidth();
      const margin = 20;

      // Title
      pdf.setFontSize(20);
      pdf.setFont("helvetica", "bold");
      pdf.text("FloorPro CRM - Business Overview Report", margin, 30);

      // Time frame
      pdf.setFontSize(12);
      pdf.setFont("helvetica", "normal");
      const timeFrameText = `Report Period: ${format(currentTimeFrame.startDate, "MMM dd, yyyy")} - ${format(currentTimeFrame.endDate, "MMM dd, yyyy")}`;
      pdf.text(timeFrameText, margin, 45);
      
      const generatedText = `Generated: ${format(new Date(), "MMM dd, yyyy 'at' h:mm a")}`;
      pdf.text(generatedText, margin, 55);

      let yPosition = 75;

      // Key Metrics Section
      pdf.setFontSize(16);
      pdf.setFont("helvetica", "bold");
      pdf.text("Key Performance Metrics", margin, yPosition);
      yPosition += 15;

      const keyMetrics = [
        ["Total Clients", analyticsData.totalClients.toString()],
        ["Active Projects", analyticsData.activeProjects.toString()],
        ["Total Revenue", `$${analyticsData.totalRevenue.toLocaleString()}`],
        ["Completed Projects", analyticsData.completedProjects.toString()],
        ["Average Project Value", `$${analyticsData.averageProjectValue.toLocaleString()}`],
        ["Total Commissions", `$${analyticsData.totalCommissions.toLocaleString()}`],
        ["Gift Interaction ROI", `${analyticsData.giftInteractionROI.toFixed(1)}%`],
        ["Average Payback Period", `${analyticsData.averagePaybackPeriod.toFixed(1)} months`]
      ];

      (pdf as any).autoTable({
        head: [["Metric", "Value"]],
        body: keyMetrics,
        startY: yPosition,
        theme: "grid",
        styles: { fontSize: 10 },
        headStyles: { fillColor: [59, 130, 246] }
      });

      yPosition = (pdf as any).lastAutoTable.finalY + 20;

      // Clients by Category
      if (yPosition > 200) {
        pdf.addPage();
        yPosition = 30;
      }

      pdf.setFontSize(16);
      pdf.setFont("helvetica", "bold");
      pdf.text("Clients by Category", margin, yPosition);
      yPosition += 15;

      const clientCategoryData = Object.entries(analyticsData.clientsByCategory).map(([category, count]) => [
        category.replace("_", " ").toUpperCase(),
        count.toString()
      ]);

      (pdf as any).autoTable({
        head: [["Category", "Count"]],
        body: clientCategoryData,
        startY: yPosition,
        theme: "striped",
        styles: { fontSize: 10 },
        headStyles: { fillColor: [34, 197, 94] }
      });

      yPosition = (pdf as any).lastAutoTable.finalY + 20;

      // Projects by Status
      if (yPosition > 200) {
        pdf.addPage();
        yPosition = 30;
      }

      pdf.setFontSize(16);
      pdf.setFont("helvetica", "bold");
      pdf.text("Projects by Status", margin, yPosition);
      yPosition += 15;

      const projectStatusData = Object.entries(analyticsData.projectsByStatus).map(([status, count]) => [
        status.toUpperCase(),
        count.toString()
      ]);

      (pdf as any).autoTable({
        head: [["Status", "Count"]],
        body: projectStatusData,
        startY: yPosition,
        theme: "striped",
        styles: { fontSize: 10 },
        headStyles: { fillColor: [168, 85, 247] }
      });

      yPosition = (pdf as any).lastAutoTable.finalY + 20;

      // Top Clients
      if (analyticsData.topClients.length > 0) {
        if (yPosition > 200) {
          pdf.addPage();
          yPosition = 30;
        }

        pdf.setFontSize(16);
        pdf.setFont("helvetica", "bold");
        pdf.text("Top Clients by Value", margin, yPosition);
        yPosition += 15;

        const topClientsData = analyticsData.topClients.map(client => [
          client.name,
          client.company,
          `$${client.totalValue.toLocaleString()}`
        ]);

        (pdf as any).autoTable({
          head: [["Client", "Company", "Total Value"]],
          body: topClientsData,
          startY: yPosition,
          theme: "grid",
          styles: { fontSize: 10 },
          headStyles: { fillColor: [245, 158, 11] }
        });
      }

      // Save the PDF
      const fileName = `FloorPro-Analytics-${format(currentTimeFrame.startDate, "yyyy-MM-dd")}-to-${format(currentTimeFrame.endDate, "yyyy-MM-dd")}.pdf`;
      pdf.save(fileName);

    } catch (error) {
      console.error("Error generating PDF:", error);
    } finally {
      setIsExporting(false);
    }
  };

  const exportToCSV = () => {
    if (!analyticsData || !currentTimeFrame) return;

    setIsExporting(true);
    try {
      // Prepare data for CSV export
      const csvData = [
        // Header
        ["FloorPro CRM - Business Overview Report"],
        [`Report Period: ${format(currentTimeFrame.startDate, "MMM dd, yyyy")} - ${format(currentTimeFrame.endDate, "MMM dd, yyyy")}`],
        [`Generated: ${format(new Date(), "MMM dd, yyyy 'at' h:mm a")}`],
        [],
        
        // Key Metrics
        ["Key Performance Metrics"],
        ["Metric", "Value"],
        ["Total Clients", analyticsData.totalClients],
        ["Active Projects", analyticsData.activeProjects],
        ["Total Revenue", `$${analyticsData.totalRevenue.toLocaleString()}`],
        ["Completed Projects", analyticsData.completedProjects],
        ["Average Project Value", `$${analyticsData.averageProjectValue.toLocaleString()}`],
        ["Total Commissions", `$${analyticsData.totalCommissions.toLocaleString()}`],
        ["Gift Interaction ROI", `${analyticsData.giftInteractionROI.toFixed(1)}%`],
        ["Average Payback Period", `${analyticsData.averagePaybackPeriod.toFixed(1)} months`],
        [],

        // Clients by Category
        ["Clients by Category"],
        ["Category", "Count"],
        ...Object.entries(analyticsData.clientsByCategory).map(([category, count]) => [
          category.replace("_", " ").toUpperCase(),
          count
        ]),
        [],

        // Projects by Status
        ["Projects by Status"],
        ["Status", "Count"],
        ...Object.entries(analyticsData.projectsByStatus).map(([status, count]) => [
          status.toUpperCase(),
          count
        ]),
        []
      ];

      // Add top clients if available
      if (analyticsData.topClients.length > 0) {
        csvData.push(
          ["Top Clients by Value"],
          ["Client", "Company", "Total Value"],
          ...analyticsData.topClients.map(client => [
            client.name,
            client.company,
            `$${client.totalValue.toLocaleString()}`
          ])
        );
      }

      // Convert to CSV and download
      const csv = Papa.unparse(csvData);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const fileName = `FloorPro-Analytics-${format(currentTimeFrame.startDate, "yyyy-MM-dd")}-to-${format(currentTimeFrame.endDate, "yyyy-MM-dd")}.csv`;
      
      link.href = URL.createObjectURL(blob);
      link.download = fileName;
      link.click();

    } catch (error) {
      console.error("Error generating CSV:", error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Download className="h-4 w-4 mr-2" />
          Export Analytics
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Analytics Export
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Time Frame Selection */}
          <div className="space-y-4">
            <Label className="text-base font-semibold">Select Time Frame</Label>
            <Select value={selectedTimeFrame} onValueChange={setSelectedTimeFrame}>
              <SelectTrigger>
                <SelectValue placeholder="Choose time frame" />
              </SelectTrigger>
              <SelectContent>
                {timeFrames.filter(tf => tf.value !== "custom").map((timeFrame) => (
                  <SelectItem key={timeFrame.value} value={timeFrame.value}>
                    {timeFrame.label}
                  </SelectItem>
                ))}
                <SelectItem value="custom">Custom Range</SelectItem>
              </SelectContent>
            </Select>

            {selectedTimeFrame === "custom" && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="startDate">Start Date</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={customStartDate}
                    onChange={(e) => setCustomStartDate(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="endDate">End Date</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={customEndDate}
                    onChange={(e) => setCustomEndDate(e.target.value)}
                  />
                </div>
              </div>
            )}

            {currentTimeFrame && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Calendar className="h-4 w-4" />
                <span>
                  {format(currentTimeFrame.startDate, "MMM dd, yyyy")} - {format(currentTimeFrame.endDate, "MMM dd, yyyy")}
                </span>
              </div>
            )}
          </div>

          <Separator />

          {/* Preview Section */}
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-sm text-gray-600">Loading analytics data...</p>
              </div>
            </div>
          ) : analyticsData ? (
            <div className="space-y-4">
              <Label className="text-base font-semibold">Report Preview</Label>
              
              {/* Key Metrics Preview */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="p-3">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-blue-600" />
                    <div>
                      <p className="text-xs text-gray-600">Clients</p>
                      <p className="font-semibold">{analyticsData.totalClients}</p>
                    </div>
                  </div>
                </Card>
                
                <Card className="p-3">
                  <div className="flex items-center gap-2">
                    <Briefcase className="h-4 w-4 text-green-600" />
                    <div>
                      <p className="text-xs text-gray-600">Projects</p>
                      <p className="font-semibold">{analyticsData.activeProjects}</p>
                    </div>
                  </div>
                </Card>
                
                <Card className="p-3">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-purple-600" />
                    <div>
                      <p className="text-xs text-gray-600">Revenue</p>
                      <p className="font-semibold">${analyticsData.totalRevenue.toLocaleString()}</p>
                    </div>
                  </div>
                </Card>
                
                <Card className="p-3">
                  <div className="flex items-center gap-2">
                    <Gift className="h-4 w-4 text-orange-600" />
                    <div>
                      <p className="text-xs text-gray-600">ROI</p>
                      <p className="font-semibold">{analyticsData.giftInteractionROI.toFixed(1)}%</p>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Categories Preview */}
              <div className="space-y-2">
                <p className="text-sm font-medium">Client Categories</p>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(analyticsData.clientsByCategory).map(([category, count]) => (
                    <Badge key={category} variant="secondary" className="text-xs">
                      {category.replace("_", " ").toUpperCase()}: {count}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium">Project Status</p>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(analyticsData.projectsByStatus).map(([status, count]) => (
                    <Badge key={status} variant="outline" className="text-xs">
                      {status.toUpperCase()}: {count}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <FileText className="h-8 w-8 mx-auto mb-2" />
              <p>No data available for the selected time frame</p>
            </div>
          )}

          <Separator />

          {/* Export Buttons */}
          <div className="space-y-4">
            <Label className="text-base font-semibold">Export Options</Label>
            <div className="grid grid-cols-2 gap-4">
              <Button
                onClick={exportToPDF}
                disabled={!analyticsData || isExporting}
                className="flex items-center gap-2"
              >
                {isExporting ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  <FileText className="h-4 w-4" />
                )}
                Export PDF
              </Button>
              
              <Button
                onClick={exportToCSV}
                disabled={!analyticsData || isExporting}
                variant="outline"
                className="flex items-center gap-2"
              >
                {isExporting ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600"></div>
                ) : (
                  <Download className="h-4 w-4" />
                )}
                Export CSV
              </Button>
            </div>

            <div className="text-xs text-gray-500 space-y-1">
              <p><strong>PDF:</strong> Complete formatted report with charts and professional layout</p>
              <p><strong>CSV:</strong> Raw data in spreadsheet format for further analysis</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}