import Head from "next/head";
import { useAuth } from "@/hooks/useAuth";
import DashboardPage from "@/modules/dashboard/DashboardPage";

export default function Home() {
  const { loading, isAuthenticated } = useAuth(true); // requireAuth = true

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-500 text-sm">Loading RTCMS...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return null; // redirect handled by useAuth

  return (
    <>
      <Head>
        <title>RTCMS - Dashboard</title>
        <meta name="description" content="Recurring Task & Client Management System" />
      </Head>
      <DashboardPage />
    </>
  );
}
