import { useRef, useState, useEffect } from "react";
import { Save, RotateCcw, Download, X, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

interface DigitalSignatureProps {
  onSave?: (signatureData: SignatureData) => void;
  onCancel?: () => void;
  documentTitle?: string;
  clientName?: string;
  projectName?: string;
}

interface SignatureData {
  signature: string; // Base64 encoded signature image
  signerName: string;
  signerTitle: string;
  signerEmail: string;
  documentTitle: string;
  timestamp: number;
  clientName?: string;
  projectName?: string;
}

export function DigitalSignature({
  onSave,
  onCancel,
  documentTitle = "Document",
  clientName,
  projectName
}: DigitalSignatureProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [lastPoint, setLastPoint] = useState<{ x: number; y: number } | null>(null);
  const [signerName, setSignerName] = useState("");
  const [signerTitle, setSignerTitle] = useState("");
  const [signerEmail, setSignerEmail] = useState("");
  const [hasSignature, setHasSignature] = useState(false);
  
  const { toast } = useToast();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas size
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    // Set drawing style
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Clear canvas with white background
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const getEventPos = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    setIsDrawing(true);
    const pos = getEventPos(e);
    setLastPoint(pos);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    if (!isDrawing || !lastPoint) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;

    const currentPos = getEventPos(e);

    ctx.beginPath();
    ctx.moveTo(lastPoint.x, lastPoint.y);
    ctx.lineTo(currentPos.x, currentPos.y);
    ctx.stroke();

    setLastPoint(currentPos);
    setHasSignature(true);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    setLastPoint(null);
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx || !canvas) return;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
  };

  const saveSignature = () => {
    if (!hasSignature) {
      toast({
        title: "Signature Required",
        description: "Please provide a signature before saving.",
        variant: "destructive",
      });
      return;
    }

    if (!signerName.trim()) {
      toast({
        title: "Name Required",
        description: "Please enter the signer's name.",
        variant: "destructive",
      });
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const signatureData: SignatureData = {
      signature: canvas.toDataURL("image/png"),
      signerName: signerName.trim(),
      signerTitle: signerTitle.trim(),
      signerEmail: signerEmail.trim(),
      documentTitle,
      timestamp: Date.now(),
      clientName,
      projectName,
    };

    onSave?.(signatureData);

    toast({
      title: "Signature Captured",
      description: "Digital signature has been saved successfully.",
    });
  };

  const downloadSignature = () => {
    if (!hasSignature) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement("a");
    link.download = `signature-${documentTitle}-${Date.now()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Digital Signature
        </CardTitle>
        <Button variant="ghost" size="sm" onClick={onCancel}>
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Document Info */}
        <div className="bg-gray-50 p-4 rounded-lg space-y-2">
          <div className="text-sm font-medium text-gray-900">Document: {documentTitle}</div>
          {clientName && (
            <div className="text-sm text-gray-600">Client: {clientName}</div>
          )}
          {projectName && (
            <div className="text-sm text-gray-600">Project: {projectName}</div>
          )}
          <div className="text-xs text-gray-500">
            {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()}
          </div>
        </div>

        {/* Signer Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="signerName">Signer Name *</Label>
            <Input
              id="signerName"
              value={signerName}
              onChange={(e) => setSignerName(e.target.value)}
              placeholder="Enter full name"
              className="text-base"
            />
          </div>
          <div>
            <Label htmlFor="signerTitle">Title/Position</Label>
            <Input
              id="signerTitle"
              value={signerTitle}
              onChange={(e) => setSignerTitle(e.target.value)}
              placeholder="e.g., Project Manager"
              className="text-base"
            />
          </div>
          <div className="md:col-span-2">
            <Label htmlFor="signerEmail">Email Address</Label>
            <Input
              id="signerEmail"
              type="email"
              value={signerEmail}
              onChange={(e) => setSignerEmail(e.target.value)}
              placeholder="signer@example.com"
              className="text-base"
            />
          </div>
        </div>

        {/* Signature Pad */}
        <div className="space-y-2">
          <Label>Signature *</Label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 bg-white">
            <canvas
              ref={canvasRef}
              className="w-full h-48 border border-gray-200 rounded cursor-crosshair touch-none"
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
            />
            <div className="text-xs text-gray-500 mt-2 text-center">
              Sign above using your finger or mouse
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={clearSignature}
            disabled={!hasSignature}
            className="flex items-center gap-2"
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
          
          <Button
            variant="outline"
            onClick={downloadSignature}
            disabled={!hasSignature}
            className="flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            Download
          </Button>

          <div className="flex-1" />

          <Button
            variant="outline"
            onClick={onCancel}
            className="flex items-center gap-2"
          >
            Cancel
          </Button>

          <Button
            onClick={saveSignature}
            disabled={!hasSignature || !signerName.trim()}
            className="flex items-center gap-2"
          >
            <Save className="h-4 w-4" />
            Save Signature
          </Button>
        </div>

        {/* Legal Notice */}
        <div className="bg-blue-50 p-3 rounded-lg text-xs text-blue-700">
          <strong>Legal Notice:</strong> By signing this document digitally, you acknowledge that this electronic signature has the same legal validity as a handwritten signature and that you agree to the terms specified in the document.
        </div>
      </CardContent>
    </Card>
  );
}