import UserManagement from "@/modules/dashboard/UserManagement";
import DashboardLayout from "@/layouts/DashboardLayout";

export default function UsersPage() {
  return (
    <DashboardLayout>
      <UserManagement />
    </DashboardLayout>
  );
}
