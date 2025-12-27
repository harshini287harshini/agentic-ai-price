"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ClientOnly from "../../../components/ClientOnly";

interface Product {
  id: number;
  name: string;
  image: string;
  sku: string;
  category: string;
  description: string;
  color: string;
  size: string;
  gender: string;
  currentPrice: number;
  originalPrice: number;
  stock: number;
  quantity: number;
  demand: 'Low' | 'Medium' | 'High' | 'Very High';
  lastUpdated: string;
  status: 'Active' | 'Inactive' | 'Out of Stock';
  created_at: string;
}

interface Statistics {
  totalProducts: number;
  totalRevenue: number;
  averagePrice: number;
  lowStockCount: number;
  outOfStockCount: number;
  profitMargin: number;
  priceUpdatesToday: number;
  notificationsSent: number;
}

export default function PricingManagement() {
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);
  const [adminUser, setAdminUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [statistics, setStatistics] = useState<Statistics>({
    totalProducts: 0,
    totalRevenue: 0,
    averagePrice: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
    profitMargin: 0,
    priceUpdatesToday: 0,
    notificationsSent: 0
  });
  const [categories, setCategories] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showProductModal, setShowProductModal] = useState(false);
  const [trackingProducts, setTrackingProducts] = useState<Product[]>([]);
  const [cartItems, setCartItems] = useState<Product[]>([]);
  const [wishlistItems, setWishlistItems] = useState<Product[]>([]);
  const [activeTrackingTab, setActiveTrackingTab] = useState<'cart' | 'wishlist'>('cart');
  const [notificationProducts, setNotificationProducts] = useState<Product[]>([]);
  const itemsPerPage = 10;

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient) {
      // Check if pricing user is logged in
      const pricingUser = localStorage.getItem("pricing_user");
      if (pricingUser) {
        setAdminUser(JSON.parse(pricingUser));
        loadProducts();
      } else {
        // Redirect to pricing login if not authenticated
        router.push("/admin/pricing/login");
      }
    }
  }, [router, isClient]);

  // Reload products when search term, category, or page changes
  useEffect(() => {
    if (adminUser) {
      loadProducts();
      loadTrackingProducts(); // Load tracking data
      loadNotificationProducts(); // Load notification products
    }
  }, [searchTerm, selectedCategory, currentPage, adminUser]);

  const loadProducts = async () => {
    setLoading(true);
    try {
      // Build query parameters
      const params = new URLSearchParams();
      params.append('limit', itemsPerPage.toString());
      params.append('offset', ((currentPage - 1) * itemsPerPage).toString());
      
      if (selectedCategory !== 'all') {
        params.append('category', selectedCategory);
      }
      
      if (searchTerm) {
        params.append('search', searchTerm);
      }

      const response = await fetch(`/api/pricing/products?${params.toString()}`);
      const data = await response.json();

      if (data.success) {
        setProducts(data.products);
        setStatistics(data.statistics);
        
        // Calculate total pages
        const totalItems = data.pagination?.total || data.products.length;
        setTotalPages(Math.ceil(totalItems / itemsPerPage));
        
        // Extract unique categories for filter dropdown
        const uniqueCategories = [...new Set(data.products.map((p: Product) => p.category))].filter(Boolean) as string[];
        setCategories(uniqueCategories);
        
        console.log(`✅ Loaded ${data.products.length} products for pricing management (Page ${currentPage})`);
      } else {
        console.error('Failed to load products:', data.error);
        setProducts([]);
      }
    } catch (error) {
      console.error('Error loading products:', error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const loadTrackingProducts = async () => {
    try {
      // Load products for tracking (simulate cart and wishlist items)
      const response = await fetch('/api/pricing/products?limit=20');
      const data = await response.json();

      if (data.success && data.products.length > 0) {
        const allProducts = data.products;
        
        // Simulate cart items (first 6 products)
        const simulatedCartItems = allProducts.slice(0, 6).map((product: any, index: number) => ({
          ...product,
          // Add mock user data
          userId: `UID0${index + 4}`,
          userName: ['Vikram Singh', 'Neha Gupta', 'Amit Verma', 'Priya Sharma', 'Rahul Kumar', 'Anita Patel'][index],
          addedAt: new Date(Date.now() - (index + 1) * 3600000).toISOString(), // Hours ago
          // Calculate pricing metrics
          originalPrice: product.currentPrice * (1 + Math.random() * 0.3), // 0-30% higher original price
          priceChange: (Math.random() - 0.5) * 0.2, // -10% to +10% change
          demand: Math.random(),
          aiPrediction: product.currentPrice * (0.9 + Math.random() * 0.2), // ±10% prediction
          predictionDirection: Math.random() > 0.5 ? 'increase' : 'decrease'
        }));

        // Simulate wishlist items (next 6 products)
        const simulatedWishlistItems = allProducts.slice(6, 12).map((product: any, index: number) => ({
          ...product,
          // Add mock user data
          userId: `UID${index + 10}`,
          userName: ['Sanjay Gupta', 'Meera Joshi', 'Karan Singh', 'Deepika Rao', 'Arjun Nair', 'Kavya Reddy'][index],
          addedAt: new Date(Date.now() - (index + 1) * 7200000).toISOString(), // Hours ago
          // Calculate pricing metrics
          originalPrice: product.currentPrice * (1 + Math.random() * 0.3),
          priceChange: (Math.random() - 0.5) * 0.2,
          demand: Math.random(),
          aiPrediction: product.currentPrice * (0.9 + Math.random() * 0.2),
          predictionDirection: Math.random() > 0.5 ? 'increase' : 'decrease'
        }));

        setCartItems(simulatedCartItems);
        setWishlistItems(simulatedWishlistItems);
        setTrackingProducts([...simulatedCartItems, ...simulatedWishlistItems]);
        
        console.log(`✅ Loaded ${simulatedCartItems.length} cart items and ${simulatedWishlistItems.length} wishlist items`);
      }
    } catch (error) {
      console.error('Error loading tracking products:', error);
    }
  };

  const loadNotificationProducts = async () => {
    try {
      // Load products for notifications
      const response = await fetch('/api/pricing/products?limit=10');
      const data = await response.json();

      if (data.success && data.products.length > 0) {
        setNotificationProducts(data.products);
        console.log(`✅ Loaded ${data.products.length} products for notifications`);
      }
    } catch (error) {
      console.error('Error loading notification products:', error);
    }
  };

  const getDemandColor = (demand: string) => {
    switch (demand) {
      case 'Very High': return 'text-red-600 bg-red-100';
      case 'High': return 'text-orange-600 bg-orange-100';
      case 'Medium': return 'text-yellow-600 bg-yellow-100';
      case 'Low': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPriceChangeIcon = (current: number, original: number) => {
    if (current > original) return <span className="text-green-600">↗</span>;
    if (current < original) return <span className="text-red-600">↘</span>;
    return <span className="text-gray-600">→</span>;
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours === 1) return '1 hour ago';
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays === 1) return '1 day ago';
    return `${diffInDays} days ago`;
  };

  const generateNotificationsFromProducts = () => {
    if (notificationProducts.length === 0) return [];

    const notificationTypes = ['Price Increase', 'Price Decrease', 'Stock Alert'];
    const userNames = [
      'Priya Sharma', 'Neha Gupta', 'Anita Patel', 'Rahul Kumar', 'Amit Verma', 
      'Deepika Rao', 'Kavya Reddy', 'Sanjay Gupta', 'Meera Joshi', 'Karan Singh'
    ];
    const emails = [
      'priya.s@email.com', 'neha.g@email.com', 'anita.p@email.com', 'rahul.k@email.com', 
      'amit.v@email.com', 'deepika.r@email.com', 'kavya.r@email.com', 'sanjay.g@email.com',
      'meera.j@email.com', 'karan.s@email.com'
    ];

    return notificationProducts.slice(0, 3).map((product, index) => {
      const type = notificationTypes[index];
      const isIncrease = type === 'Price Increase';
      const isDecrease = type === 'Price Decrease';
      const isStock = type === 'Stock Alert';

      // Calculate realistic price changes
      const basePrice = product.currentPrice;
      const oldPrice = isIncrease ? Math.round(basePrice * 0.85) : 
                      isDecrease ? Math.round(basePrice * 1.15) : basePrice;
      const newPrice = basePrice;
      const changePercent = Math.abs(Math.round(((newPrice - oldPrice) / oldPrice) * 100));

      // Generate affected users
      const numUsers = Math.floor(Math.random() * 3) + 2; // 2-4 users
      const affectedUsers = Array.from({ length: numUsers }, (_, i) => ({
        name: userNames[i],
        email: emails[i],
        action: Math.random() > 0.5 ? 'Cart' : 'Wishlist'
      }));

      const recipients = Math.floor(Math.random() * 50) + 15; // 15-65 recipients
      const delivered = recipients - Math.floor(Math.random() * 3); // Almost all delivered
      const opened = Math.floor(delivered * (0.7 + Math.random() * 0.25)); // 70-95% open rate
      const clicked = Math.floor(opened * (0.2 + Math.random() * 0.3)); // 20-50% click rate

      return {
        id: index + 1,
        type,
        product: {
          name: product.name,
          image: product.image,
          sku: product.sku,
          category: product.category
        },
        pricing: {
          oldPrice,
          newPrice,
          change: changePercent,
          direction: isIncrease ? 'increase' : isDecrease ? 'decrease' : 'stable'
        },
        notification: {
          title: isIncrease ? 'Price Alert: Item in Your Cart' :
                  isDecrease ? 'Great News! Price Drop Alert' :
                  'Hurry! Only Few Left in Stock',
          message: isIncrease ? 'The price of this item has increased. Buy now before it goes higher!' :
                   isDecrease ? 'The item in your wishlist is now available at a lower price!' :
                   `Only ${product.stock} units left! Buy now before it runs out of stock.`,
          recipients,
          delivered,
          opened,
          clicked,
          time: `${index + 2} hours ago`,
          status: 'Delivered'
        },
        affectedUsers
      };
    });
  };

  const calculatePriceChangePercentage = (current: number, original: number) => {
    return ((current - original) / original * 100).toFixed(1);
  };

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
    setShowProductModal(true);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1); // Reset to first page when searching
  };

  const handleCategoryChange = (value: string) => {
    setSelectedCategory(value);
    setCurrentPage(1); // Reset to first page when filtering
  };

  if (!isClient) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-pink-100 to-pink-200 flex items-center justify-center" suppressHydrationWarning>
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-pink-300 border-t-pink-600"></div>
          <p className="mt-4 text-pink-700 font-semibold">Loading Pricing Dashboard...</p>
        </div>
      </div>
    );
  }

  if (!adminUser) {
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
                <h1 className="text-2xl font-bold text-gray-900">Pricing Management</h1>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-green-600">AI Agent Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Enhanced Dashboard Header */}
          <div className="bg-gradient-to-r from-pink-500 to-pink-600 rounded-2xl p-8 mb-8 text-white shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold mb-2">Admin Dashboard</h2>
                <p className="text-pink-100">Monitor pricing performance and key business metrics in real-time</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="bg-white/20 backdrop-blur-sm rounded-lg px-4 py-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium">AI Agent Active</span>
                  </div>
                </div>
                <button className="bg-white text-pink-600 px-6 py-2 rounded-lg font-semibold hover:bg-pink-50 transition-colors">
                  Configure
                </button>
              </div>
            </div>
          </div>

          {/* Key Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Total Revenue */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center">
                  <span className="text-white text-xl font-bold">₹</span>
                </div>
                <span className="text-green-500 text-sm font-semibold bg-green-50 px-2 py-1 rounded-full">
                  +12.5%
                </span>
              </div>
              <div>
                <p className="text-gray-500 text-sm font-medium">Total Revenue</p>
                <p className="text-3xl font-bold text-gray-900">₹{(statistics.totalRevenue / 100000).toFixed(1)}L</p>
                <p className="text-gray-400 text-xs mt-1">vs last month</p>
              </div>
            </div>

            {/* Total Products */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center">
                  <span className="text-white text-xl font-bold">📦</span>
                </div>
                <span className="text-blue-500 text-sm font-semibold bg-blue-50 px-2 py-1 rounded-full">
                  +8.2%
                </span>
              </div>
              <div>
                <p className="text-gray-500 text-sm font-medium">Total Products</p>
                <p className="text-3xl font-bold text-gray-900">{statistics.totalProducts}</p>
                <p className="text-gray-400 text-xs mt-1">active listings</p>
              </div>
            </div>

            {/* Profit Margin */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center">
                  <span className="text-white text-xl font-bold">%</span>
                </div>
                <span className="text-green-500 text-sm font-semibold bg-green-50 px-2 py-1 rounded-full">
                  +2.1%
                </span>
              </div>
              <div>
                <p className="text-gray-500 text-sm font-medium">Avg Profit Margin</p>
                <p className="text-3xl font-bold text-gray-900">{statistics.profitMargin}%</p>
                <p className="text-gray-400 text-xs mt-1">across all products</p>
              </div>
            </div>

            {/* Price Updates */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center">
                  <span className="text-white text-xl font-bold">🔄</span>
                </div>
                <span className="text-orange-500 text-sm font-semibold bg-orange-50 px-2 py-1 rounded-full">
                  Today
                </span>
              </div>
              <div>
                <p className="text-gray-500 text-sm font-medium">Price Updates</p>
                <p className="text-3xl font-bold text-gray-900">{statistics.priceUpdatesToday}</p>
                <p className="text-gray-400 text-xs mt-1">automated changes</p>
              </div>
            </div>
          </div>

          {/* Secondary Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* Low Stock Alert */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 bg-red-500 rounded-lg flex items-center justify-center">
                  <span className="text-white text-sm font-bold">⚠️</span>
                </div>
                <span className="text-red-500 text-xs font-semibold">URGENT</span>
              </div>
              <div>
                <p className="text-gray-500 text-sm font-medium">Low Stock Items</p>
                <p className="text-2xl font-bold text-red-600">{statistics.lowStockCount}</p>
                <p className="text-gray-400 text-xs mt-1">need restocking</p>
              </div>
            </div>

            {/* Notifications Sent */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 bg-indigo-500 rounded-lg flex items-center justify-center">
                  <span className="text-white text-sm font-bold">🔔</span>
                </div>
                <span className="text-indigo-500 text-xs font-semibold">24H</span>
              </div>
              <div>
                <p className="text-gray-500 text-sm font-medium">Notifications Sent</p>
                <p className="text-2xl font-bold text-indigo-600">{statistics.notificationsSent}</p>
                <p className="text-gray-400 text-xs mt-1">user alerts</p>
              </div>
            </div>

            {/* Average Price */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 bg-teal-500 rounded-lg flex items-center justify-center">
                  <span className="text-white text-sm font-bold">💰</span>
                </div>
                <span className="text-teal-500 text-xs font-semibold">AVG</span>
              </div>
              <div>
                <p className="text-gray-500 text-sm font-medium">Average Price</p>
                <p className="text-2xl font-bold text-teal-600">₹{statistics.averagePrice?.toLocaleString() || '2,450'}</p>
                <p className="text-gray-400 text-xs mt-1">per product</p>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="bg-white rounded-lg shadow mb-8">
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-8 px-6">
                {[
                  { id: 'overview', name: 'Overview', icon: '📊' },
                  { id: 'products', name: 'Product Pricing', icon: '🏷️' },
                  { id: 'tracking', name: 'User Tracking', icon: '👥' },
                  { id: 'notifications', name: 'Notifications', icon: '🔔' },
                  { id: 'analytics', name: 'Analytics', icon: '📈' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`${
                      activeTab === tab.id
                        ? 'border-pink-500 text-pink-600'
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
              {activeTab === 'overview' && (
                <div className="space-y-8">
                  {/* Pricing Insights Section */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Pricing Trends */}
                    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-semibold text-gray-900">Pricing Trends</h3>
                        <select className="text-sm border border-gray-300 rounded-lg px-3 py-1">
                          <option>Last 7 days</option>
                          <option>Last 30 days</option>
                          <option>Last 90 days</option>
                        </select>
                      </div>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-200">
                          <div className="flex items-center gap-3">
                            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                            <div>
                              <p className="font-medium text-gray-900">Price Increases</p>
                              <p className="text-sm text-gray-600">47 products optimized upward</p>
                            </div>
                          </div>
                          <span className="text-green-600 font-semibold">+8.2%</span>
                        </div>
                        <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200">
                          <div className="flex items-center gap-3">
                            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                            <div>
                              <p className="font-medium text-gray-900">Price Decreases</p>
                              <p className="text-sm text-gray-600">23 products adjusted downward</p>
                            </div>
                          </div>
                          <span className="text-blue-600 font-semibold">-3.1%</span>
                        </div>
                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
                          <div className="flex items-center gap-3">
                            <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
                            <div>
                              <p className="font-medium text-gray-900">Stable Prices</p>
                              <p className="text-sm text-gray-600">215 products unchanged</p>
                            </div>
                          </div>
                          <span className="text-gray-600 font-semibold">0%</span>
                        </div>
                      </div>
                    </div>

                    {/* Recent Price Agent Activity */}
                    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                      <h3 className="text-lg font-semibold text-gray-900 mb-6">Recent Price Agent Activity</h3>
                      <div className="space-y-4">
                        {[
                          {
                            action: 'Price Increased',
                            product: "Women's Black Maxi Dress",
                            change: '₹2,499 → ₹2,799',
                            reason: 'High demand, low stock',
                            time: '2 hours ago',
                            type: 'increase'
                          },
                          {
                            action: 'Price Decreased',
                            product: "Men's Cotton Shirt",
                            change: '₹1,299 → ₹1,099',
                            reason: 'Low demand, high stock',
                            time: '4 hours ago',
                            type: 'decrease'
                          },
                          {
                            action: 'Stock Alert',
                            product: "Designer Saree",
                            change: 'Only 3 units left',
                            reason: 'Automatic restock notification',
                            time: '6 hours ago',
                            type: 'alert'
                          },
                          {
                            action: 'Notifications Sent',
                            product: '156 users notified',
                            change: 'Cart & wishlist alerts',
                            reason: 'Price change notifications',
                            time: '1 hour ago',
                            type: 'notification'
                          }
                        ].map((activity, index) => (
                          <div key={index} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors">
                            <div className="flex items-center gap-3">
                              <div className={`w-2 h-2 rounded-full ${
                                activity.type === 'increase' ? 'bg-green-500' :
                                activity.type === 'decrease' ? 'bg-blue-500' : 
                                activity.type === 'alert' ? 'bg-red-500' : 'bg-purple-500'
                              }`}></div>
                              <div>
                                <p className="font-medium text-gray-900 text-sm">{activity.action}</p>
                                <p className="text-xs text-gray-600">{activity.product} - {activity.change}</p>
                                <p className="text-xs text-gray-500">{activity.reason}</p>
                              </div>
                            </div>
                            <span className="text-xs text-gray-500">{activity.time}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Performance Metrics */}
                  <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-semibold text-gray-900">Performance Metrics</h3>
                      <div className="flex gap-2">
                        <button className="text-sm bg-gray-100 text-gray-700 px-3 py-1 rounded-lg hover:bg-gray-200">
                          Export
                        </button>
                        <button className="text-sm bg-pink-500 text-white px-3 py-1 rounded-lg hover:bg-pink-600">
                          View Details
                        </button>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                      <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg">
                        <div className="text-2xl font-bold text-blue-600">87%</div>
                        <div className="text-sm text-blue-700 font-medium">Price Optimization</div>
                        <div className="text-xs text-blue-600 mt-1">Success Rate</div>
                      </div>
                      <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg">
                        <div className="text-2xl font-bold text-green-600">₹2.4L</div>
                        <div className="text-sm text-green-700 font-medium">Revenue Increase</div>
                        <div className="text-xs text-green-600 mt-1">This Month</div>
                      </div>
                      <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg">
                        <div className="text-2xl font-bold text-purple-600">156</div>
                        <div className="text-sm text-purple-700 font-medium">Active Rules</div>
                        <div className="text-xs text-purple-600 mt-1">Pricing Rules</div>
                      </div>
                      <div className="text-center p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg">
                        <div className="text-2xl font-bold text-orange-600">92%</div>
                        <div className="text-sm text-orange-700 font-medium">User Satisfaction</div>
                        <div className="text-xs text-orange-600 mt-1">Feedback Score</div>
                      </div>
                    </div>
                  </div>

                  {/* AI Agent Status */}
                  <div className="bg-gradient-to-r from-pink-500 to-pink-600 rounded-xl p-6 text-white">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                          <span className="text-2xl font-bold">AI</span>
                        </div>
                        <div>
                          <h3 className="text-xl font-bold mb-1">AI Pricing Agent Status</h3>
                          <p className="text-pink-100">Automatically optimizing prices for {statistics.totalProducts} products</p>
                          <div className="flex items-center gap-4 mt-2 text-sm">
                            <span className="flex items-center gap-1">
                              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                              Active
                            </span>
                            <span>Last Update: 5 minutes ago</span>
                            <span>Next Scan: 15 minutes</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <button className="bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-lg font-medium hover:bg-white/30 transition-colors">
                          View Logs
                        </button>
                        <button className="bg-white text-pink-600 px-4 py-2 rounded-lg font-medium hover:bg-pink-50 transition-colors">
                          Configure
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'products' && (
                <div className="space-y-6">
                  {/* Search and Filters */}
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1">
                      <input
                        type="text"
                        placeholder="Search products..."
                        value={searchTerm}
                        onChange={(e) => handleSearchChange(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <select
                      value={selectedCategory}
                      onChange={(e) => handleCategoryChange(e.target.value)}
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="all">All Categories</option>
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                    <button className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium">
                      Export Data
                    </button>
                  </div>

                  {/* Products Table */}
                  <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                    {loading ? (
                      <div className="flex items-center justify-center py-12">
                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-300 border-t-blue-600"></div>
                        <span className="ml-3 text-gray-600">Loading products...</span>
                      </div>
                    ) : products.length === 0 ? (
                      <div className="text-center py-12">
                        <div className="text-4xl mb-4">📦</div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No Products Found</h3>
                        <p className="text-gray-500">Try adjusting your search or filter criteria</p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SKU</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Current Price</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Demand</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Updated</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {products.map((product) => (
                            <tr 
                              key={product.id} 
                              className="hover:bg-gray-50 cursor-pointer"
                              onClick={() => handleProductClick(product)}
                            >
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center">
                                  <div className="flex-shrink-0 h-12 w-12">
                                    <img
                                      src={product.image}
                                      alt={product.name}
                                      className="h-12 w-12 rounded-lg object-cover"
                                      onError={(e) => {
                                        const target = e.target as HTMLImageElement;
                                        target.src = '/assets/products/default.jpg';
                                      }}
                                    />
                                  </div>
                                  <div className="ml-4">
                                    <div className="text-sm font-medium text-gray-900">{product.name}</div>
                                    <div className="text-sm text-gray-500">{product.category}</div>
                                    <div className="text-xs text-gray-400">{product.color} • {product.size} • {product.gender}</div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{product.sku}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{product.category}</td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-medium text-gray-900">₹{product.currentPrice.toLocaleString()}</span>
                                  {getPriceChangeIcon(product.currentPrice, product.originalPrice)}
                                </div>
                                {product.currentPrice !== product.originalPrice && (
                                  <div className="text-xs text-gray-500">was ₹{product.originalPrice.toLocaleString()}</div>
                                )}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`text-sm ${product.stock <= 5 ? 'text-red-600 font-medium' : 'text-gray-900'}`}>
                                  {product.stock} units
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getDemandColor(product.demand)}`}>
                                  {product.demand}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.lastUpdated}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <button 
                                  className="text-blue-600 hover:text-blue-900 mr-3"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    console.log('Edit product:', product.id);
                                  }}
                                >
                                  Edit
                                </button>
                                <button 
                                  className="text-gray-600 hover:text-gray-900"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleProductClick(product);
                                  }}
                                >
                                  View
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  
                  {/* Pagination */}
                  {!loading && products.length > 0 && totalPages > 1 && (
                    <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
                      <div className="flex-1 flex justify-between sm:hidden">
                        <button
                          onClick={() => handlePageChange(currentPage - 1)}
                          disabled={currentPage === 1}
                          className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Previous
                        </button>
                        <button
                          onClick={() => handlePageChange(currentPage + 1)}
                          disabled={currentPage === totalPages}
                          className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Next
                        </button>
                      </div>
                      <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                        <div>
                          <p className="text-sm text-gray-700">
                            Showing{' '}
                            <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span>
                            {' '}to{' '}
                            <span className="font-medium">
                              {Math.min(currentPage * itemsPerPage, statistics.totalProducts)}
                            </span>
                            {' '}of{' '}
                            <span className="font-medium">{statistics.totalProducts}</span>
                            {' '}results
                          </p>
                        </div>
                        <div>
                          <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                            <button
                              onClick={() => handlePageChange(currentPage - 1)}
                              disabled={currentPage === 1}
                              className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <span className="sr-only">Previous</span>
                              <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            </button>
                            
                            {/* Page Numbers */}
                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                              let pageNum;
                              if (totalPages <= 5) {
                                pageNum = i + 1;
                              } else if (currentPage <= 3) {
                                pageNum = i + 1;
                              } else if (currentPage >= totalPages - 2) {
                                pageNum = totalPages - 4 + i;
                              } else {
                                pageNum = currentPage - 2 + i;
                              }
                              
                              return (
                                <button
                                  key={pageNum}
                                  onClick={() => handlePageChange(pageNum)}
                                  className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                                    currentPage === pageNum
                                      ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                                      : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                                  }`}
                                >
                                  {pageNum}
                                </button>
                              );
                            })}
                            
                            <button
                              onClick={() => handlePageChange(currentPage + 1)}
                              disabled={currentPage === totalPages}
                              className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <span className="sr-only">Next</span>
                              <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                              </svg>
                            </button>
                          </nav>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                </div>
              )}

              {activeTab === 'tracking' && (
                <div className="space-y-6">
                  {/* Header Section */}
                  <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-6 text-white mb-8">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                        <span className="text-xl">👁️</span>
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold">User Tracking & Price Monitoring</h2>
                        <p className="text-blue-100">Track cart and wishlist items with real-time price changes and AI predictions</p>
                      </div>
                    </div>
                  </div>

                  {/* Tab Navigation for Cart/Wishlist */}
                  <div className="flex gap-4 mb-6">
                    <button 
                      onClick={() => setActiveTrackingTab('cart')}
                      className={`flex-1 py-3 px-6 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 ${
                        activeTrackingTab === 'cart' 
                          ? 'bg-blue-500 text-white' 
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      <span>🛒</span>
                      <span>Cart Items ({cartItems.length})</span>
                    </button>
                    <button 
                      onClick={() => setActiveTrackingTab('wishlist')}
                      className={`flex-1 py-3 px-6 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 ${
                        activeTrackingTab === 'wishlist' 
                          ? 'bg-pink-500 text-white' 
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      <span>❤️</span>
                      <span>Wishlist Items ({wishlistItems.length})</span>
                    </button>
                  </div>

                  {/* Product Cards */}
                  <div className="space-y-6">
                    {(activeTrackingTab === 'cart' ? cartItems : wishlistItems).map((product: any, index: number) => {
                      const priceChangePercent = calculatePriceChangePercentage(product.currentPrice, product.originalPrice);
                      const isIncrease = product.currentPrice > product.originalPrice;
                      const predictionIncrease = product.predictionDirection === 'increase';
                      
                      return (
                        <div 
                          key={`${activeTrackingTab}-${product.id}`}
                          className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all cursor-pointer"
                          onClick={() => handleProductClick(product)}
                        >
                          <div className="flex gap-6">
                            {/* Product Image */}
                            <div className="w-24 h-24 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                              <img
                                src={product.image}
                                alt={product.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  const target = e.target as HTMLImageElement;
                                  target.src = `https://via.placeholder.com/200x200/f3f4f6/6b7280?text=${encodeURIComponent(product.name.substring(0, 10))}`;
                                }}
                              />
                            </div>

                            {/* Product Details */}
                            <div className="flex-1">
                              <div className="flex items-start justify-between mb-4">
                                <div>
                                  <h3 className="text-lg font-semibold text-gray-900 mb-1">{product.name}</h3>
                                  <div className="flex items-center gap-4 text-sm text-gray-600">
                                    <span>{product.gender}</span>
                                    <span>User: {product.userName} ({product.userId})</span>
                                    <span>{formatTimeAgo(product.addedAt)}</span>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <div className="flex items-center gap-2 text-purple-600 text-sm font-medium mb-1">
                                    <span>✨</span>
                                    <span>AI Prediction</span>
                                  </div>
                                  <div className="text-purple-600 font-semibold">
                                    ₹ {Math.round(product.aiPrediction).toLocaleString()} {predictionIncrease ? '↗' : '↘'}
                                  </div>
                                </div>
                              </div>

                              {/* Pricing Information */}
                              <div className="grid grid-cols-2 gap-6 mb-4">
                                <div>
                                  <div className="text-sm text-gray-500 mb-1">Past Price</div>
                                  <div className="text-lg font-bold text-gray-900">₹ {Math.round(product.originalPrice).toLocaleString()}</div>
                                </div>
                                <div>
                                  <div className="text-sm text-gray-500 mb-1">Current Price</div>
                                  <div className="text-lg font-bold text-gray-900">
                                    ₹ {product.currentPrice.toLocaleString()} 
                                    <span className={`text-sm ml-2 ${isIncrease ? 'text-green-500' : 'text-red-500'}`}>
                                      {isIncrease ? '↗' : '↘'} {isIncrease ? '+' : ''}{priceChangePercent}%
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* Stock and Demand */}
                              <div className="flex items-center gap-6 mb-4">
                                <div className="flex items-center gap-2">
                                  <span className="text-blue-600 font-medium">Stock:</span>
                                  <span className="text-blue-800 font-bold">{product.stock}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="text-purple-600 font-medium">Demand:</span>
                                  <span className="text-purple-800 font-bold">{product.demand.toFixed(2)}</span>
                                </div>
                              </div>

                              {/* Price Alert */}
                              <div className={`rounded-lg p-3 mb-4 ${
                                predictionIncrease 
                                  ? 'bg-orange-50 border border-orange-200' 
                                  : 'bg-green-50 border border-green-200'
                              }`}>
                                <div className={`flex items-center gap-2 ${
                                  predictionIncrease ? 'text-orange-700' : 'text-green-700'
                                }`}>
                                  <span>{predictionIncrease ? '⚡' : '💡'}</span>
                                  <span className="font-medium">
                                    {predictionIncrease 
                                      ? 'Price increasing soon - Buy now!' 
                                      : 'Price decreasing soon - Wait to buy!'
                                    }
                                  </span>
                                </div>
                              </div>

                              {/* Action Buttons */}
                              <div className="flex gap-3">
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    console.log('Send notification for product:', product.id);
                                  }}
                                  className="bg-blue-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-600 transition-colors flex items-center gap-2"
                                >
                                  <span>🔔</span>
                                  <span>Send Notification to User</span>
                                </button>
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    console.log('View impact analysis for product:', product.id);
                                  }}
                                  className="bg-purple-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-purple-600 transition-colors flex items-center gap-2"
                                >
                                  <span>📊</span>
                                  <span>View Impact Analysis</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Show loading state */}
                  {loading && (
                    <div className="text-center py-8">
                      <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-300 border-t-blue-600"></div>
                      <p className="mt-2 text-gray-600">Loading tracking data...</p>
                    </div>
                  )}

                  {/* Show empty state */}
                  {!loading && (activeTrackingTab === 'cart' ? cartItems : wishlistItems).length === 0 && (
                    <div className="text-center py-12">
                      <div className="text-4xl mb-4">{activeTrackingTab === 'cart' ? '🛒' : '❤️'}</div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        No {activeTrackingTab === 'cart' ? 'Cart' : 'Wishlist'} Items Found
                      </h3>
                      <p className="text-gray-500">
                        {activeTrackingTab === 'cart' 
                          ? 'No products are currently in user carts' 
                          : 'No products are currently in user wishlists'
                        }
                      </p>
                    </div>
                  )}

                  {/* Tracking Summary */}
                  <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 mt-8">
                    <h3 className="text-lg font-semibold text-gray-900 mb-6">Tracking Summary</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                      <div className="text-center p-4 bg-blue-50 rounded-lg">
                        <div className="text-2xl font-bold text-blue-600 mb-1">{cartItems.length}</div>
                        <div className="text-sm text-blue-700 font-medium">Items in Carts</div>
                      </div>
                      <div className="text-center p-4 bg-pink-50 rounded-lg">
                        <div className="text-2xl font-bold text-pink-600 mb-1">{wishlistItems.length}</div>
                        <div className="text-sm text-pink-700 font-medium">Items in Wishlists</div>
                      </div>
                      <div className="text-center p-4 bg-orange-50 rounded-lg">
                        <div className="text-2xl font-bold text-orange-600 mb-1">
                          {[...cartItems, ...wishlistItems].filter((p: any) => p.predictionDirection === 'increase').length}
                        </div>
                        <div className="text-sm text-orange-700 font-medium">Price Increases Predicted</div>
                      </div>
                      <div className="text-center p-4 bg-green-50 rounded-lg">
                        <div className="text-2xl font-bold text-green-600 mb-1">
                          {[...cartItems, ...wishlistItems].filter((p: any) => p.predictionDirection === 'decrease').length}
                        </div>
                        <div className="text-sm text-green-700 font-medium">Price Decreases Predicted</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'notifications' && (
                <div className="space-y-6">
                  {/* Header Section */}
                  <div className="bg-gradient-to-r from-pink-500 to-pink-600 rounded-2xl p-6 text-white mb-8">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                          <span className="text-2xl">🔔</span>
                        </div>
                        <div>
                          <h2 className="text-2xl font-bold">Notification Management</h2>
                          <p className="text-pink-100">Monitor and manage all pricing notifications sent to users</p>
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <button className="bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-lg font-medium hover:bg-white/30 transition-colors">
                          Configure Rules
                        </button>
                        <button className="bg-white text-pink-600 px-4 py-2 rounded-lg font-medium hover:bg-pink-50 transition-colors">
                          Send New
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Notification Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center">
                          <span className="text-white text-xl font-bold">📧</span>
                        </div>
                        <span className="text-green-500 text-sm font-semibold bg-green-50 px-2 py-1 rounded-full">
                          +15%
                        </span>
                      </div>
                      <div>
                        <p className="text-gray-500 text-sm font-medium">Total Sent</p>
                        <p className="text-3xl font-bold text-gray-900">{statistics.notificationsSent}</p>
                        <p className="text-gray-400 text-xs mt-1">this month</p>
                      </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center">
                          <span className="text-white text-xl font-bold">📈</span>
                        </div>
                        <span className="text-blue-500 text-sm font-semibold bg-blue-50 px-2 py-1 rounded-full">
                          Active
                        </span>
                      </div>
                      <div>
                        <p className="text-gray-500 text-sm font-medium">Price Alerts</p>
                        <p className="text-3xl font-bold text-gray-900">156</p>
                        <p className="text-gray-400 text-xs mt-1">automated alerts</p>
                      </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center">
                          <span className="text-white text-xl font-bold">⚠️</span>
                        </div>
                        <span className="text-orange-500 text-sm font-semibold bg-orange-50 px-2 py-1 rounded-full">
                          Urgent
                        </span>
                      </div>
                      <div>
                        <p className="text-gray-500 text-sm font-medium">Stock Alerts</p>
                        <p className="text-3xl font-bold text-gray-900">23</p>
                        <p className="text-gray-400 text-xs mt-1">low stock items</p>
                      </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center">
                          <span className="text-white text-xl font-bold">📊</span>
                        </div>
                        <span className="text-purple-500 text-sm font-semibold bg-purple-50 px-2 py-1 rounded-full">
                          89%
                        </span>
                      </div>
                      <div>
                        <p className="text-gray-500 text-sm font-medium">Open Rate</p>
                        <p className="text-3xl font-bold text-gray-900">89%</p>
                        <p className="text-gray-400 text-xs mt-1">avg engagement</p>
                      </div>
                    </div>
                  </div>

                  {/* Filter and Search */}
                  <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 mb-8">
                    <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                      <div className="flex gap-4 flex-1">
                        <input
                          type="text"
                          placeholder="Search notifications..."
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                        />
                        <select className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent">
                          <option value="all">All Types</option>
                          <option value="price">Price Alerts</option>
                          <option value="stock">Stock Alerts</option>
                          <option value="wishlist">Wishlist Alerts</option>
                          <option value="cart">Cart Reminders</option>
                        </select>
                        <select className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent">
                          <option value="all">All Status</option>
                          <option value="delivered">Delivered</option>
                          <option value="pending">Pending</option>
                          <option value="failed">Failed</option>
                        </select>
                      </div>
                      <button className="px-6 py-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600 font-medium">
                        Export Report
                      </button>
                    </div>
                  </div>

                  {/* Detailed Notification Cards */}
                  <div className="space-y-6">
                    {generateNotificationsFromProducts().map((notification) => (
                      <div key={notification.id} className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all">
                        {/* Notification Header */}
                        <div className={`px-6 py-4 ${
                          notification.type === 'Price Increase' ? 'bg-gradient-to-r from-red-50 to-orange-50 border-b border-red-100' :
                          notification.type === 'Price Decrease' ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-b border-green-100' :
                          'bg-gradient-to-r from-orange-50 to-yellow-50 border-b border-orange-100'
                        }`}>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                                notification.type === 'Price Increase' ? 'bg-red-500' :
                                notification.type === 'Price Decrease' ? 'bg-green-500' :
                                'bg-orange-500'
                              }`}>
                                <span className="text-white text-lg font-bold">
                                  {notification.type === 'Price Increase' ? '📈' :
                                   notification.type === 'Price Decrease' ? '📉' : '⚠️'}
                                </span>
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${
                                    notification.type === 'Price Increase' ? 'bg-red-100 text-red-800' :
                                    notification.type === 'Price Decrease' ? 'bg-green-100 text-green-800' :
                                    'bg-orange-100 text-orange-800'
                                  }`}>
                                    {notification.type}
                                  </span>
                                  <span className="inline-flex px-3 py-1 text-sm font-semibold rounded-full bg-blue-100 text-blue-800">
                                    {notification.notification.status}
                                  </span>
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mt-1">{notification.notification.title}</h3>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-sm text-gray-500">{notification.notification.time}</div>
                              <div className="text-sm font-medium text-gray-900">
                                {notification.notification.recipients} users notified
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Notification Content */}
                        <div className="p-6">
                          <div className="flex gap-6">
                            {/* Product Image */}
                            <div className="w-24 h-24 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                              <img
                                src={notification.product.image}
                                alt={notification.product.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  const target = e.target as HTMLImageElement;
                                  target.src = `https://via.placeholder.com/200x200/f3f4f6/6b7280?text=${encodeURIComponent(notification.product.name.substring(0, 10))}`;
                                }}
                              />
                            </div>

                            {/* Product Details */}
                            <div className="flex-1">
                              <div className="flex items-start justify-between mb-4">
                                <div>
                                  <h4 className="text-xl font-bold text-gray-900 mb-1">{notification.product.name}</h4>
                                  <div className="flex items-center gap-4 text-sm text-gray-600">
                                    <span>SKU: {notification.product.sku}</span>
                                    <span>Category: {notification.product.category}</span>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <div className="text-sm text-gray-500 mb-1">Price Change</div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-lg font-bold text-gray-900">
                                      ₹{notification.pricing.oldPrice.toLocaleString()} → ₹{notification.pricing.newPrice.toLocaleString()}
                                    </span>
                                    {notification.pricing.direction !== 'stable' && (
                                      <span className={`text-sm font-semibold ${
                                        notification.pricing.direction === 'increase' ? 'text-red-600' : 'text-green-600'
                                      }`}>
                                        {notification.pricing.direction === 'increase' ? '+' : '-'}{notification.pricing.change}%
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              {/* Notification Message */}
                              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                                <p className="text-gray-700 font-medium">{notification.notification.message}</p>
                              </div>

                              {/* Performance Metrics */}
                              <div className="grid grid-cols-4 gap-4 mb-4">
                                <div className="text-center p-3 bg-blue-50 rounded-lg">
                                  <div className="text-lg font-bold text-blue-600">{notification.notification.delivered}</div>
                                  <div className="text-xs text-blue-700">Delivered</div>
                                </div>
                                <div className="text-center p-3 bg-green-50 rounded-lg">
                                  <div className="text-lg font-bold text-green-600">{notification.notification.opened}</div>
                                  <div className="text-xs text-green-700">Opened</div>
                                </div>
                                <div className="text-center p-3 bg-purple-50 rounded-lg">
                                  <div className="text-lg font-bold text-purple-600">{notification.notification.clicked}</div>
                                  <div className="text-xs text-purple-700">Clicked</div>
                                </div>
                                <div className="text-center p-3 bg-orange-50 rounded-lg">
                                  <div className="text-lg font-bold text-orange-600">
                                    {Math.round((notification.notification.opened / notification.notification.delivered) * 100)}%
                                  </div>
                                  <div className="text-xs text-orange-700">Open Rate</div>
                                </div>
                              </div>

                              {/* Affected Users Preview */}
                              <div className="mb-4">
                                <div className="text-sm font-medium text-gray-700 mb-2">Affected Users (showing {Math.min(3, notification.affectedUsers.length)} of {notification.notification.recipients})</div>
                                <div className="flex gap-2">
                                  {notification.affectedUsers.slice(0, 3).map((user, index) => (
                                    <div key={index} className="flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-2">
                                      <div className="w-6 h-6 bg-pink-500 rounded-full flex items-center justify-center">
                                        <span className="text-white text-xs font-bold">{user.name.charAt(0)}</span>
                                      </div>
                                      <span className="text-sm font-medium text-gray-700">{user.name}</span>
                                      <span className={`text-xs px-2 py-1 rounded-full ${
                                        user.action === 'Cart' ? 'bg-blue-100 text-blue-700' : 'bg-pink-100 text-pink-700'
                                      }`}>
                                        {user.action}
                                      </span>
                                    </div>
                                  ))}
                                  {notification.notification.recipients > 3 && (
                                    <div className="flex items-center justify-center bg-gray-100 rounded-lg px-3 py-2">
                                      <span className="text-sm text-gray-600">+{notification.notification.recipients - 3} more</span>
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Action Buttons */}
                              <div className="flex gap-3 flex-wrap">
                                <button 
                                  onClick={() => console.log('Approve notification:', notification.id)}
                                  className="bg-green-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-600 transition-colors flex items-center gap-2"
                                >
                                  <span>✅</span>
                                  <span>Approve</span>
                                </button>
                                <button 
                                  onClick={() => console.log('Reject notification:', notification.id)}
                                  className="bg-red-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-600 transition-colors flex items-center gap-2"
                                >
                                  <span>❌</span>
                                  <span>Reject</span>
                                </button>
                                <button 
                                  onClick={() => console.log('Override price for:', notification.id)}
                                  className="bg-orange-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-orange-600 transition-colors flex items-center gap-2"
                                >
                                  <span>🔧</span>
                                  <span>Override Price</span>
                                </button>
                                <button 
                                  onClick={() => console.log('View affected users for:', notification.id)}
                                  className="bg-blue-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-600 transition-colors flex items-center gap-2"
                                >
                                  <span>👥</span>
                                  <span>View Affected Users</span>
                                </button>
                                <button 
                                  onClick={() => console.log('Resend notification:', notification.id)}
                                  className="bg-purple-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-purple-600 transition-colors flex items-center gap-2"
                                >
                                  <span>🔄</span>
                                  <span>Resend</span>
                                </button>
                                <button 
                                  onClick={() => console.log('View analytics for:', notification.id)}
                                  className="bg-gray-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-gray-600 transition-colors flex items-center gap-2"
                                >
                                  <span>📊</span>
                                  <span>Analytics</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                    
                  {/* Pagination for notifications */}
                  <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-700">
                        Showing <span className="font-medium">1</span> to <span className="font-medium">3</span> of <span className="font-medium">47</span> notifications
                      </p>
                      <div className="flex gap-2">
                        <button className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 font-medium">
                          Previous
                        </button>
                        <button className="px-4 py-2 bg-pink-500 text-white rounded-lg text-sm hover:bg-pink-600 font-medium">
                          1
                        </button>
                        <button className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 font-medium">
                          2
                        </button>
                        <button className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 font-medium">
                          3
                        </button>
                        <button className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 font-medium">
                          Next
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'analytics' && (
                <div className="space-y-6">
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">📈</div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Pricing Analytics</h3>
                    <p className="text-gray-500">View detailed pricing performance and trends</p>
                    <button className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">
                      View Analytics
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Product Details Modal */}
        {showProductModal && selectedProduct && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
              <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setShowProductModal(false)}></div>

              <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

              <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <div className="flex items-start justify-between mb-6">
                    <h3 className="text-2xl font-bold text-gray-900">Product Details</h3>
                    <button
                      onClick={() => setShowProductModal(false)}
                      className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
                    >
                      ×
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Product Image */}
                    <div className="space-y-4">
                      <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                        <img
                          src={selectedProduct.image}
                          alt={selectedProduct.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = '/assets/products/default.jpg';
                          }}
                        />
                      </div>
                      
                      {/* AI Pricing Status */}
                      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                            <span className="text-white text-xs font-bold">AI</span>
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-900">AI Pricing Status</h4>
                            <p className="text-sm text-gray-600">
                              Price {selectedProduct.currentPrice > selectedProduct.originalPrice ? 'increased' : 
                                    selectedProduct.currentPrice < selectedProduct.originalPrice ? 'decreased' : 'maintained'} 
                              {' '}based on {selectedProduct.demand.toLowerCase()} demand
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Product Information */}
                    <div className="space-y-6">
                      <div>
                        <h4 className="text-xl font-bold text-gray-900 mb-2">{selectedProduct.name}</h4>
                        <p className="text-gray-600 text-sm">{selectedProduct.description}</p>
                      </div>

                      {/* Product Details Grid */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">SKU</label>
                          <p className="text-sm font-semibold text-gray-900">{selectedProduct.sku}</p>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">Category</label>
                          <p className="text-sm font-semibold text-gray-900">{selectedProduct.category}</p>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">Color</label>
                          <p className="text-sm font-semibold text-gray-900">{selectedProduct.color}</p>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">Size</label>
                          <p className="text-sm font-semibold text-gray-900">{selectedProduct.size}</p>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">Gender</label>
                          <p className="text-sm font-semibold text-gray-900">{selectedProduct.gender}</p>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">Status</label>
                          <p className="text-sm font-semibold text-gray-900">{selectedProduct.status}</p>
                        </div>
                      </div>

                      {/* Pricing Information */}
                      <div className="border-t pt-6">
                        <h5 className="text-lg font-semibold text-gray-900 mb-4">Pricing Information</h5>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
                            <label className="text-xs font-medium text-green-600 uppercase tracking-wider">Current Price</label>
                            <div className="flex items-center gap-2">
                              <p className="text-2xl font-bold text-green-700">₹{selectedProduct.currentPrice.toLocaleString()}</p>
                              {getPriceChangeIcon(selectedProduct.currentPrice, selectedProduct.originalPrice)}
                            </div>
                          </div>
                          <div className="bg-gray-50 p-4 rounded-lg">
                            <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">Original Price</label>
                            <p className="text-2xl font-bold text-gray-700">₹{selectedProduct.originalPrice.toLocaleString()}</p>
                          </div>
                        </div>
                        
                        {selectedProduct.currentPrice !== selectedProduct.originalPrice && (
                          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                            <p className="text-sm text-yellow-800">
                              <strong>Price Change:</strong> 
                              {selectedProduct.currentPrice > selectedProduct.originalPrice ? ' Increased by ' : ' Decreased by '}
                              ₹{Math.abs(selectedProduct.currentPrice - selectedProduct.originalPrice).toLocaleString()}
                              {' '}({Math.abs(((selectedProduct.currentPrice - selectedProduct.originalPrice) / selectedProduct.originalPrice) * 100).toFixed(1)}%)
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Stock & Demand Information */}
                      <div className="border-t pt-6">
                        <h5 className="text-lg font-semibold text-gray-900 mb-4">Stock & Demand</h5>
                        <div className="grid grid-cols-3 gap-4">
                          <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg text-center">
                            <label className="text-xs font-medium text-blue-600 uppercase tracking-wider">Stock Level</label>
                            <p className={`text-2xl font-bold ${selectedProduct.stock <= 5 ? 'text-red-600' : 'text-blue-700'}`}>
                              {selectedProduct.stock}
                            </p>
                            <p className="text-xs text-blue-600">units</p>
                          </div>
                          <div className="bg-purple-50 border border-purple-200 p-4 rounded-lg text-center">
                            <label className="text-xs font-medium text-purple-600 uppercase tracking-wider">Quantity</label>
                            <p className="text-2xl font-bold text-purple-700">{selectedProduct.quantity}</p>
                            <p className="text-xs text-purple-600">total</p>
                          </div>
                          <div className="bg-orange-50 border border-orange-200 p-4 rounded-lg text-center">
                            <label className="text-xs font-medium text-orange-600 uppercase tracking-wider">Demand Level</label>
                            <span className={`inline-flex px-3 py-1 text-sm font-medium rounded-full ${getDemandColor(selectedProduct.demand)}`}>
                              {selectedProduct.demand}
                            </span>
                          </div>
                        </div>
                        
                        {selectedProduct.stock <= 5 && (
                          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-sm text-red-800">
                              <strong>⚠️ Low Stock Alert:</strong> Only {selectedProduct.stock} units remaining. Consider restocking soon.
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Timestamps */}
                      <div className="border-t pt-6">
                        <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                          <div>
                            <label className="font-medium">Last Updated:</label>
                            <p>{selectedProduct.lastUpdated}</p>
                          </div>
                          <div>
                            <label className="font-medium">Created:</label>
                            <p>{new Date(selectedProduct.created_at).toLocaleDateString()}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="button"
                    className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm"
                    onClick={() => {
                      // Handle edit price action
                      console.log('Edit price for product:', selectedProduct.id);
                    }}
                  >
                    Edit Price
                  </button>
                  <button
                    type="button"
                    className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                    onClick={() => setShowProductModal(false)}
                  >
                    Close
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