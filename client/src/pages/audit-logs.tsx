import { AuditLogViewer } from "@/components/AuditLogViewer";
import { MobileHeader } from "@/components/mobile/MobileHeader";

export default function AuditLogs() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50/50 to-white">
      <MobileHeader title="Audit Logs" showBack={true} />
      <div className="max-w-7xl mx-auto px-6 sm:px-8 md:px-12 py-8">
        <AuditLogViewer />
      </div>
    </div>
  );
}