import ClientManagement from "@/modules/dashboard/ClientManagement";
import DashboardLayout from "@/layouts/DashboardLayout";

export default function ClientsPage() {
  return (
    <DashboardLayout>
      <ClientManagement />
    </DashboardLayout>
  );
}
