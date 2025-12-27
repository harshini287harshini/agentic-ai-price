"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ClientOnly from "../../../components/ClientOnly";

export default function InventoryManagement() {
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);
  const [adminUser, setAdminUser] = useState<any>(null);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient) {
      // Check if inventory user is logged in
      const inventoryUser = localStorage.getItem("inventory_user");
      if (inventoryUser) {
        setAdminUser(JSON.parse(inventoryUser));
      } else {
        // Redirect to inventory login if not authenticated
        router.push("/admin/inventory/login");
      }
    }
  }, [router, isClient]);

  if (!isClient) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-pink-100 to-pink-200 flex items-center justify-center" suppressHydrationWarning>
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-pink-300 border-t-pink-600"></div>
          <p className="mt-4 text-pink-700 font-semibold">Loading Inventory Dashboard...</p>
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
          {/* Back Button */}
          <div className="mb-8">
            <button
              onClick={() => router.push("/admin")}
              className="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow-md hover:shadow-lg transition-all text-pink-600 hover:text-pink-700 font-semibold"
            >
              <span className="text-lg">←</span>
              <span>Back</span>
            </button>
          </div>

          {/* Inventory Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white rounded-xl shadow-lg p-4 border border-green-200">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">285</div>
                <div className="text-sm text-green-700">Total Products</div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-4 border border-yellow-200">
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">5</div>
                <div className="text-sm text-yellow-700">Low Stock</div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-4 border border-red-200">
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">2</div>
                <div className="text-sm text-red-700">Out of Stock</div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-4 border border-blue-200">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">12</div>
                <div className="text-sm text-blue-700">Suppliers</div>
              </div>
            </div>
          </div>

          {/* Inventory Tools Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {/* Stock Monitoring */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-green-200 hover:shadow-xl transition-shadow">
              <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full mb-4">
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">Stock Monitoring</h3>
              <p className="text-gray-600 text-sm mb-4">
                Real-time stock level tracking with automated alerts for low inventory.
              </p>
              <button className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-2 rounded-lg font-semibold hover:from-blue-600 hover:to-blue-700 transition-all">
                View Stock Levels
              </button>
            </div>

            {/* Supplier Management */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-green-200 hover:shadow-xl transition-shadow">
              <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-full mb-4">
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">Supplier Management</h3>
              <p className="text-gray-600 text-sm mb-4">
                Manage supplier relationships, track delivery performance, and handle orders.
              </p>
              <button className="w-full bg-gradient-to-r from-purple-500 to-purple-600 text-white py-2 rounded-lg font-semibold hover:from-purple-600 hover:to-purple-700 transition-all">
                Manage Suppliers
              </button>
            </div>

            {/* Reorder Alerts */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-green-200 hover:shadow-xl transition-shadow">
              <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-r from-orange-500 to-orange-600 rounded-full mb-4">
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">Reorder Alerts</h3>
              <p className="text-gray-600 text-sm mb-4">
                Automated reorder points and purchase order generation for optimal stock levels.
              </p>
              <button className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white py-2 rounded-lg font-semibold hover:from-orange-600 hover:to-orange-700 transition-all">
                Setup Alerts
              </button>
            </div>

            {/* Inventory Reports */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-green-200 hover:shadow-xl transition-shadow">
              <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-full mb-4">
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">Inventory Reports</h3>
              <p className="text-gray-600 text-sm mb-4">
                Detailed analytics on inventory turnover, aging stock, and performance metrics.
              </p>
              <button className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white py-2 rounded-lg font-semibold hover:from-green-600 hover:to-green-700 transition-all">
                Generate Reports
              </button>
            </div>

            {/* Warehouse Management */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-green-200 hover:shadow-xl transition-shadow">
              <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full mb-4">
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">Warehouse Management</h3>
              <p className="text-gray-600 text-sm mb-4">
                Organize warehouse locations, track product movements, and optimize storage.
              </p>
              <button className="w-full bg-gradient-to-r from-indigo-500 to-indigo-600 text-white py-2 rounded-lg font-semibold hover:from-indigo-600 hover:to-indigo-700 transition-all">
                Manage Warehouse
              </button>
            </div>

            {/* Batch Tracking */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-green-200 hover:shadow-xl transition-shadow">
              <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-r from-teal-500 to-teal-600 rounded-full mb-4">
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">Batch Tracking</h3>
              <p className="text-gray-600 text-sm mb-4">
                Track product batches, expiry dates, and quality control for better traceability.
              </p>
              <button className="w-full bg-gradient-to-r from-teal-500 to-teal-600 text-white py-2 rounded-lg font-semibold hover:from-teal-600 hover:to-teal-700 transition-all">
                Track Batches
              </button>
            </div>
          </div>

          {/* Low Stock Alerts */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-green-200 mb-8">
            <h3 className="text-xl font-bold text-gray-800 mb-4">🚨 Low Stock Alerts</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div>
                  <div className="font-semibold text-gray-800">Women's Black Maxi Dress</div>
                  <div className="text-sm text-gray-600">Only 3 units remaining • Reorder threshold: 5 units</div>
                </div>
                <div className="flex gap-2">
                  <button className="bg-yellow-500 text-white px-3 py-1 rounded text-sm hover:bg-yellow-600 transition-colors">
                    Reorder
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div>
                  <div className="font-semibold text-gray-800">Men's Cotton Shirt - Blue</div>
                  <div className="text-sm text-gray-600">Only 2 units remaining • Reorder threshold: 5 units</div>
                </div>
                <div className="flex gap-2">
                  <button className="bg-yellow-500 text-white px-3 py-1 rounded text-sm hover:bg-yellow-600 transition-colors">
                    Reorder
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 bg-red-50 border border-red-200 rounded-lg">
                <div>
                  <div className="font-semibold text-gray-800">Ethnic Kurta Set - Red</div>
                  <div className="text-sm text-gray-600">Out of stock • Last sold: 2 days ago</div>
                </div>
                <div className="flex gap-2">
                  <button className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600 transition-colors">
                    Urgent Reorder
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ClientOnly>
  );
}