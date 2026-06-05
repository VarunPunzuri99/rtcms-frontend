import TaskManagement from "@/modules/dashboard/TaskManagement";
import DashboardLayout from "@/layouts/DashboardLayout";

export default function TasksPage() {
  return (
    <DashboardLayout>
      <TaskManagement />
    </DashboardLayout>
  );
}
