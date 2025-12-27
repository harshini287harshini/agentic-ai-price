"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import ClientOnly from "../../components/ClientOnly";

export default function AdminDashboard() {
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);
  const [adminUser, setAdminUser] = useState<any>(null);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient) {
      // For admin access, we don't require authentication from main app
      // Admin sections have their own authentication
      // Just set a placeholder admin user to prevent redirect
      setAdminUser({ role: "admin_access", name: "Admin User" });
    }
  }, [router, isClient]);

  if (!isClient) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-pink-100 to-pink-200 flex items-center justify-center" suppressHydrationWarning>
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-pink-300 border-t-pink-600"></div>
          <p className="mt-4 text-pink-700 font-semibold">Loading Admin Dashboard...</p>
        </div>
      </div>
    );
  }

  if (!adminUser) {
    return <div suppressHydrationWarning></div>; // Will redirect to login
  }

  return (
    <ClientOnly>
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-pink-100 to-pink-200">
        <div className="container mx-auto px-4 py-8">
          {/* Header with FashioPulse name and Back Button */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push("/login")}
                className="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow-md hover:shadow-lg transition-all text-pink-600 hover:text-pink-700 font-semibold"
              >
                <span className="text-lg">←</span>
                <span>Back</span>
              </button>
              <h1 className="text-4xl bg-gradient-to-r from-pink-600 to-pink-800 bg-clip-text text-transparent font-[family-name:var(--font-great-vibes)]" style={{ fontWeight: 600, textShadow: '0 0 1px rgba(236, 64, 122, 0.3)' }}>
                FashioPulse
              </h1>
            </div>
          </div>

          {/* Dashboard Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {/* Pricing Management Card */}
            <Link href="/admin/pricing/login">
              <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group cursor-pointer border border-pink-200">
                <div className="p-8">
                  <h3 className="text-2xl font-bold text-gray-800 mb-4 text-center">
                    Pricing Management
                  </h3>
                  <p className="text-gray-600 text-center mb-6">
                    Manage product prices, discounts, and pricing strategies across all categories.
                  </p>
                </div>
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-4 text-center">
                  <span className="text-white font-semibold">Access Pricing Dashboard →</span>
                </div>
              </div>
            </Link>

            {/* Inventory Management Card */}
            <Link href="/admin/inventory/login">
              <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group cursor-pointer border border-pink-200">
                <div className="p-8">
                  <h3 className="text-2xl font-bold text-gray-800 mb-4 text-center">
                    Inventory Management
                  </h3>
                  <p className="text-gray-600 text-center mb-6">
                    Track stock levels, manage suppliers, and optimize inventory across all products.
                  </p>
                </div>
                <div className="bg-gradient-to-r from-green-500 to-green-600 p-4 text-center">
                  <span className="text-white font-semibold">Access Inventory Dashboard →</span>
                </div>
              </div>
            </Link>

            {/* Vendor Management Card */}
            <Link href="/admin/vendor/login">
              <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group cursor-pointer border border-pink-200">
                <div className="p-8">
                  <h3 className="text-2xl font-bold text-gray-800 mb-4 text-center">
                    Vendor Management
                  </h3>
                  <p className="text-gray-600 text-center mb-6">
                    Manage vendor relationships, onboarding, and performance tracking.
                  </p>
                </div>
                <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-4 text-center">
                  <span className="text-white font-semibold">Access Vendor Dashboard →</span>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </ClientOnly>
  );
}