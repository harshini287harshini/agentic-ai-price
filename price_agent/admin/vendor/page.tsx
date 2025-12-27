"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ClientOnly from "../../../components/ClientOnly";

interface AdminRequest {
  id: number;
  title: string;
  description: string;
  category: string;
  quantity: number;
  deadline: string;
  status: 'pending' | 'accepted' | 'rejected' | 'in_progress' | 'submitted' | 'approved';
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
  rejectionReason?: string;
}

interface Collection {
  id: number;
  requestId: number;
  name: string;
  products: CollectionProduct[];
  status: 'draft' | 'submitted' | 'approved' | 'rejected';
  submittedAt?: string;
  feedback?: string;
}

interface CollectionProduct {
  id: number;
  name: string;
  images: string[];
  sizes: string[];
  quantity: number;
  price: number;
  description: string;
}

export default function VendorManagement() {
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);
  const [vendorUser, setVendorUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [requests, setRequests] = useState<AdminRequest[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<AdminRequest | null>(null);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showCollectionModal, setShowCollectionModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient) {
      // Check if vendor user is logged in
      const vendorUserData = localStorage.getItem("vendor_user");
      if (vendorUserData) {
        setVendorUser(JSON.parse(vendorUserData));
        loadMockData();
      } else {
        // Redirect to vendor login if not authenticated
        router.push("/admin/vendor/login");
      }
    }
  }, [router, isClient]);

  const loadMockData = () => {
    // Mock admin requests
    const mockRequests: AdminRequest[] = [
      {
        id: 1,
        title: "Summer Collection 2024",
        description: "Need trendy summer outfits for women including dresses, tops, and accessories",
        category: "Women's Fashion",
        quantity: 50,
        deadline: "2024-02-15",
        status: 'pending',
        priority: 'high',
        createdAt: "2024-01-10"
      },
      {
        id: 2,
        title: "Men's Formal Wear",
        description: "Professional formal shirts and trousers for office wear collection",
        category: "Men's Fashion",
        quantity: 30,
        deadline: "2024-02-20",
        status: 'accepted',
        priority: 'medium',
        createdAt: "2024-01-08"
      },
      {
        id: 3,
        title: "Kids Winter Collection",
        description: "Warm and comfortable winter clothing for children aged 5-12",
        category: "Kids Fashion",
        quantity: 25,
        deadline: "2024-01-30",
        status: 'submitted',
        priority: 'low',
        createdAt: "2024-01-05"
      }
    ];

    // Mock collections
    const mockCollections: Collection[] = [
      {
        id: 1,
        requestId: 2,
        name: "Professional Formal Collection",
        status: 'submitted',
        submittedAt: "2024-01-12",
        products: [
          {
            id: 1,
            name: "Classic White Shirt",
            images: ["https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400"],
            sizes: ["S", "M", "L", "XL"],
            quantity: 15,
            price: 1299,
            description: "Premium cotton formal shirt"
          },
          {
            id: 2,
            name: "Black Formal Trousers",
            images: ["https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=400"],
            sizes: ["S", "M", "L", "XL"],
            quantity: 15,
            price: 1899,
            description: "Slim fit formal trousers"
          }
        ]
      }
    ];

    setRequests(mockRequests);
    setCollections(mockCollections);
  };

  const handleAcceptRequest = (requestId: number) => {
    setRequests(prev => prev.map(req => 
      req.id === requestId ? { ...req, status: 'accepted' } : req
    ));
  };

  const handleRejectRequest = (requestId: number, reason: string) => {
    setRequests(prev => prev.map(req => 
      req.id === requestId ? { ...req, status: 'rejected', rejectionReason: reason } : req
    ));
    setRejectionReason('');
    setShowRequestModal(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'accepted': return 'bg-blue-100 text-blue-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'in_progress': return 'bg-purple-100 text-purple-800';
      case 'submitted': return 'bg-green-100 text-green-800';
      case 'approved': return 'bg-emerald-100 text-emerald-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600';
      case 'medium': return 'text-orange-600';
      case 'low': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  if (!isClient) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" suppressHydrationWarning>
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-pink-300 border-t-pink-600"></div>
          <p className="mt-4 text-pink-700 font-semibold">Loading Vendor Dashboard...</p>
        </div>
      </div>
    );
  }

  if (!vendorUser) {
    return <div suppressHydrationWarning></div>; // Will redirect to login
  }

  return (
    <ClientOnly>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => router.push("/admin")}
                  className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium"
                >
                  <span className="text-lg">←</span>
                  <span>Back</span>
                </button>
                <div className="h-6 w-px bg-gray-300"></div>
                <h1 className="text-2xl font-bold text-gray-900">Vendor Dashboard</h1>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-sm text-gray-600">
                  Welcome, <span className="font-semibold">{vendorUser.name || 'Vendor'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Dashboard Header */}
          <div className="bg-gradient-to-r from-purple-600 to-purple-800 rounded-2xl p-8 mb-8 text-white">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <span className="text-2xl">🏪</span>
              </div>
              <div>
                <h2 className="text-3xl font-bold">Vendor Management System</h2>
                <p className="text-purple-100">Manage requests, collections, and submissions efficiently</p>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-yellow-500 rounded-xl flex items-center justify-center">
                  <span className="text-white text-xl font-bold">📋</span>
                </div>
                <span className="text-yellow-500 text-sm font-semibold bg-yellow-50 px-2 py-1 rounded-full">
                  Pending
                </span>
              </div>
              <div>
                <p className="text-gray-500 text-sm font-medium">Pending Requests</p>
                <p className="text-3xl font-bold text-gray-900">{requests.filter(r => r.status === 'pending').length}</p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center">
                  <span className="text-white text-xl font-bold">✅</span>
                </div>
                <span className="text-blue-500 text-sm font-semibold bg-blue-50 px-2 py-1 rounded-full">
                  Active
                </span>
              </div>
              <div>
                <p className="text-gray-500 text-sm font-medium">Accepted Requests</p>
                <p className="text-3xl font-bold text-gray-900">{requests.filter(r => r.status === 'accepted').length}</p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center">
                  <span className="text-white text-xl font-bold">📦</span>
                </div>
                <span className="text-green-500 text-sm font-semibold bg-green-50 px-2 py-1 rounded-full">
                  Ready
                </span>
              </div>
              <div>
                <p className="text-gray-500 text-sm font-medium">Collections Submitted</p>
                <p className="text-3xl font-bold text-gray-900">{collections.filter(c => c.status === 'submitted').length}</p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center">
                  <span className="text-white text-xl font-bold">💰</span>
                </div>
                <span className="text-purple-500 text-sm font-semibold bg-purple-50 px-2 py-1 rounded-full">
                  Revenue
                </span>
              </div>
              <div>
                <p className="text-gray-500 text-sm font-medium">Total Earnings</p>
                <p className="text-3xl font-bold text-gray-900">₹2.4L</p>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="bg-white rounded-lg shadow mb-8">
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-8 px-6">
                {[
                  { id: 'dashboard', name: 'Dashboard', icon: '🏠' },
                  { id: 'requests', name: 'Admin Requests', icon: '📋' },
                  { id: 'collections', name: 'My Collections', icon: '📦' },
                  { id: 'upload', name: 'Upload Collection', icon: '⬆️' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`${
                      activeTab === tab.id
                        ? 'border-purple-500 text-purple-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2`}
                  >
                    <span>{tab.icon}</span>
                    {tab.name}
                  </button>
                ))}
              </nav>
            </div>

            {/* Tab Content */}
            <div className="p-6">
              {activeTab === 'dashboard' && (
                <div className="space-y-6">
                  {/* Workflow Steps */}
                  <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-xl p-6 border border-purple-200">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">📋 Vendor Workflow</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-white rounded-lg p-4 border border-purple-200">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm">1</div>
                          <h4 className="font-semibold text-gray-900">View Requests</h4>
                        </div>
                        <p className="text-sm text-gray-600">Check admin requests and requirements</p>
                      </div>
                      <div className="bg-white rounded-lg p-4 border border-purple-200">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm">2</div>
                          <h4 className="font-semibold text-gray-900">Accept/Reject</h4>
                        </div>
                        <p className="text-sm text-gray-600">Accept requests or provide rejection reason</p>
                      </div>
                      <div className="bg-white rounded-lg p-4 border border-purple-200">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm">3</div>
                          <h4 className="font-semibold text-gray-900">Upload Collection</h4>
                        </div>
                        <p className="text-sm text-gray-600">Prepare and submit outfit collections</p>
                      </div>
                    </div>
                  </div>

                  {/* Recent Activity */}
                  <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          <div>
                            <p className="font-medium text-gray-900">Collection Submitted</p>
                            <p className="text-sm text-gray-600">Professional Formal Collection submitted for review</p>
                          </div>
                        </div>
                        <span className="text-sm text-gray-500">2 hours ago</span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          <div>
                            <p className="font-medium text-gray-900">Request Accepted</p>
                            <p className="text-sm text-gray-600">Men's Formal Wear request accepted</p>
                          </div>
                        </div>
                        <span className="text-sm text-gray-500">1 day ago</span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                          <div>
                            <p className="font-medium text-gray-900">New Request Received</p>
                            <p className="text-sm text-gray-600">Summer Collection 2024 request from admin</p>
                          </div>
                        </div>
                        <span className="text-sm text-gray-500">2 days ago</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'requests' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900">Admin Requests</h3>
                    <div className="flex gap-2">
                      <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
                        <option>All Status</option>
                        <option>Pending</option>
                        <option>Accepted</option>
                        <option>Rejected</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {requests.map((request) => (
                      <div key={request.id} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h4 className="text-lg font-semibold text-gray-900">{request.title}</h4>
                              <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(request.status)}`}>
                                {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                              </span>
                              <span className={`text-sm font-medium ${getPriorityColor(request.priority)}`}>
                                {request.priority.toUpperCase()} PRIORITY
                              </span>
                            </div>
                            <p className="text-gray-600 mb-3">{request.description}</p>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                              <div>
                                <span className="text-gray-500">Category:</span>
                                <span className="ml-1 font-medium">{request.category}</span>
                              </div>
                              <div>
                                <span className="text-gray-500">Quantity:</span>
                                <span className="ml-1 font-medium">{request.quantity} items</span>
                              </div>
                              <div>
                                <span className="text-gray-500">Deadline:</span>
                                <span className="ml-1 font-medium">{request.deadline}</span>
                              </div>
                              <div>
                                <span className="text-gray-500">Created:</span>
                                <span className="ml-1 font-medium">{request.createdAt}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {request.status === 'pending' && (
                          <div className="flex gap-3 pt-4 border-t border-gray-200">
                            <button
                              onClick={() => handleAcceptRequest(request.id)}
                              className="bg-green-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-600 transition-colors flex items-center gap-2"
                            >
                              <span>✅</span>
                              Accept Request
                            </button>
                            <button
                              onClick={() => {
                                setSelectedRequest(request);
                                setShowRequestModal(true);
                              }}
                              className="bg-red-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-600 transition-colors flex items-center gap-2"
                            >
                              <span>❌</span>
                              Reject Request
                            </button>
                          </div>
                        )}

                        {request.status === 'rejected' && request.rejectionReason && (
                          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-sm text-red-800">
                              <strong>Rejection Reason:</strong> {request.rejectionReason}
                            </p>
                          </div>
                        )}

                        {request.status === 'accepted' && (
                          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                            <p className="text-sm text-blue-800">
                              <strong>Status:</strong> Request accepted. You can now prepare the collection.
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'collections' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900">My Collections</h3>
                    <button
                      onClick={() => setActiveTab('upload')}
                      className="bg-purple-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-purple-600 transition-colors flex items-center gap-2"
                    >
                      <span>⬆️</span>
                      Upload New Collection
                    </button>
                  </div>

                  <div className="space-y-4">
                    {collections.map((collection) => (
                      <div key={collection.id} className="bg-white border border-gray-200 rounded-xl p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h4 className="text-lg font-semibold text-gray-900">{collection.name}</h4>
                              <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(collection.status)}`}>
                                {collection.status.charAt(0).toUpperCase() + collection.status.slice(1)}
                              </span>
                            </div>
                            <p className="text-gray-600 mb-3">
                              {collection.products.length} products • Request ID: {collection.requestId}
                            </p>
                            {collection.submittedAt && (
                              <p className="text-sm text-gray-500">
                                Submitted: {new Date(collection.submittedAt).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                          {collection.products.map((product) => (
                            <div key={product.id} className="border border-gray-200 rounded-lg p-4">
                              <div className="aspect-square bg-gray-100 rounded-lg mb-3 overflow-hidden">
                                <img
                                  src={product.images[0]}
                                  alt={product.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <h5 className="font-medium text-gray-900 mb-1">{product.name}</h5>
                              <p className="text-sm text-gray-600 mb-2">{product.description}</p>
                              <div className="flex items-center justify-between text-sm">
                                <span className="font-medium text-purple-600">₹{product.price}</span>
                                <span className="text-gray-500">{product.quantity} units</span>
                              </div>
                              <div className="mt-2">
                                <span className="text-xs text-gray-500">Sizes: {product.sizes.join(', ')}</span>
                              </div>
                            </div>
                          ))}
                        </div>

                        {collection.feedback && (
                          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                            <p className="text-sm text-yellow-800">
                              <strong>Admin Feedback:</strong> {collection.feedback}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}

                    {collections.length === 0 && (
                      <div className="text-center py-12">
                        <div className="text-4xl mb-4">📦</div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No Collections Yet</h3>
                        <p className="text-gray-500 mb-4">Start by accepting admin requests and creating collections</p>
                        <button
                          onClick={() => setActiveTab('upload')}
                          className="bg-purple-500 text-white px-6 py-3 rounded-lg font-medium hover:bg-purple-600 transition-colors"
                        >
                          Upload Your First Collection
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'upload' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-gray-900">Upload Collection</h3>
                  
                  <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-xl p-6 border border-purple-200">
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">📋 Collection Upload Process</h4>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="bg-white rounded-lg p-4 border border-purple-200">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm">1</div>
                          <h5 className="font-semibold text-gray-900">Select Request</h5>
                        </div>
                        <p className="text-sm text-gray-600">Choose accepted admin request</p>
                      </div>
                      <div className="bg-white rounded-lg p-4 border border-purple-200">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm">2</div>
                          <h5 className="font-semibold text-gray-900">Add Products</h5>
                        </div>
                        <p className="text-sm text-gray-600">Upload product details and images</p>
                      </div>
                      <div className="bg-white rounded-lg p-4 border border-purple-200">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm">3</div>
                          <h5 className="font-semibold text-gray-900">Set Details</h5>
                        </div>
                        <p className="text-sm text-gray-600">Add sizes, quantities, and prices</p>
                      </div>
                      <div className="bg-white rounded-lg p-4 border border-purple-200">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm">4</div>
                          <h5 className="font-semibold text-gray-900">Submit</h5>
                        </div>
                        <p className="text-sm text-gray-600">Submit for admin review</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-xl p-6">
                    <form className="space-y-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Select Admin Request
                        </label>
                        <select className="w-full border border-gray-300 rounded-lg px-3 py-2">
                          <option>Choose a request...</option>
                          {requests.filter(r => r.status === 'accepted').map(request => (
                            <option key={request.id} value={request.id}>
                              {request.title} - {request.category}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Collection Name
                        </label>
                        <input
                          type="text"
                          className="w-full border border-gray-300 rounded-lg px-3 py-2"
                          placeholder="Enter collection name..."
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Product Details
                        </label>
                        <div className="space-y-4">
                          <div className="border border-gray-200 rounded-lg p-4">
                            <h5 className="font-medium text-gray-900 mb-3">Product 1</h5>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
                                <input type="text" className="w-full border border-gray-300 rounded px-3 py-2" placeholder="Product name" />
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹)</label>
                                <input type="number" className="w-full border border-gray-300 rounded px-3 py-2" placeholder="0" />
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                                <input type="number" className="w-full border border-gray-300 rounded px-3 py-2" placeholder="0" />
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Available Sizes</label>
                                <div className="flex gap-2">
                                  {['S', 'M', 'L', 'XL'].map(size => (
                                    <label key={size} className="flex items-center">
                                      <input type="checkbox" className="mr-1" />
                                      <span className="text-sm">{size}</span>
                                    </label>
                                  ))}
                                </div>
                              </div>
                            </div>
                            <div className="mt-4">
                              <label className="block text-sm font-medium text-gray-700 mb-1">Product Images</label>
                              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                                <div className="text-4xl mb-2">📷</div>
                                <p className="text-gray-500">Click to upload product images</p>
                                <input type="file" multiple accept="image/*" className="hidden" />
                              </div>
                            </div>
                            <div className="mt-4">
                              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                              <textarea className="w-full border border-gray-300 rounded px-3 py-2" rows={3} placeholder="Product description..."></textarea>
                            </div>
                          </div>
                        </div>
                        
                        <button type="button" className="mt-4 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors">
                          + Add Another Product
                        </button>
                      </div>

                      <div className="flex gap-4 pt-6 border-t border-gray-200">
                        <button
                          type="button"
                          className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                        >
                          Save as Draft
                        </button>
                        <button
                          type="submit"
                          className="flex-1 bg-purple-500 text-white py-3 rounded-lg font-medium hover:bg-purple-600 transition-colors"
                        >
                          Submit Collection to Admin
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Request Rejection Modal */}
        {showRequestModal && selectedRequest && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
              <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setShowRequestModal(false)}></div>
              <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
              <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Reject Request</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Please provide a reason for rejecting "{selectedRequest.title}"
                  </p>
                  <textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    rows={4}
                    placeholder="Enter rejection reason..."
                  />
                </div>
                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    onClick={() => handleRejectRequest(selectedRequest.id, rejectionReason)}
                    disabled={!rejectionReason.trim()}
                    className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Reject Request
                  </button>
                  <button
                    onClick={() => setShowRequestModal(false)}
                    className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </ClientOnly>
  );
}