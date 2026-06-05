import React from "react";

interface AuthLayoutProps {
  children: React.ReactNode;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-surface-page flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-[400px]">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2.5 mb-4">
            <div className="w-9 h-9 bg-brand rounded-lg flex items-center justify-center">
              <span className="font-bold text-sm text-white">RT</span>
            </div>
            <span className="text-xl font-semibold text-gray-900">RTCMS</span>
          </div>
          <p className="text-sm text-gray-500">Sign in to your workspace</p>
        </div>
        <div className="bg-white p-8 rounded-xl shadow-card border border-gray-200">
          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
