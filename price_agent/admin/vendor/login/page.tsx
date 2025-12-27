"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ClientOnly from "../../../../components/ClientOnly";

export default function VendorLogin() {
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showCreateAccount, setShowCreateAccount] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Placeholder login logic
    localStorage.setItem("vendor_user", JSON.stringify({ 
      role: "vendor", 
      name: "Vendor Manager",
      email: email,
      loginTime: new Date().toISOString()
    }));
    router.push("/admin/vendor");
  };

  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    // Placeholder account creation logic
    alert("Account creation functionality - Coming Soon!");
  };

  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    // Placeholder forgot password logic
    alert("Password reset link sent to your email!");
    setShowForgotPassword(false);
  };

  if (!isClient) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-pink-100 to-pink-200 flex items-center justify-center" suppressHydrationWarning>
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-pink-300 border-t-pink-600"></div>
          <p className="mt-4 text-pink-700 font-semibold">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <ClientOnly>
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-pink-100 to-pink-200">
        <div className="container mx-auto px-4 py-8">
          {/* Header with Back Button */}
          <div className="mb-8">
            <button
              onClick={() => router.push("/admin")}
              className="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow-md hover:shadow-lg transition-all text-pink-600 hover:text-pink-700 font-semibold"
            >
              <span className="text-lg">←</span>
              <span>Back</span>
            </button>
          </div>

          <div className="max-w-md mx-auto">
            <div className="bg-white rounded-xl shadow-lg p-8 border border-pink-200">
              {/* Header */}
              <div className="text-center mb-8">
                <h1 className="text-3xl bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent font-bold mb-2">
                  Vendor Management
                </h1>
                <p className="text-gray-600">
                  {showCreateAccount ? "Create your account" : showForgotPassword ? "Reset your password" : "Sign in to continue"}
                </p>
              </div>

              {/* Login Form */}
              {!showCreateAccount && !showForgotPassword && (
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full border-2 border-gray-300 rounded-lg px-3 py-2 focus:border-purple-500 focus:outline-none transition-colors"
                      placeholder="Enter your email"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Password
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full border-2 border-gray-300 rounded-lg px-3 py-2 focus:border-purple-500 focus:outline-none transition-colors"
                      placeholder="Enter your password"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-purple-500 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-purple-600 hover:to-purple-700 transition-all shadow-md hover:shadow-lg"
                  >
                    Sign In
                  </button>
                </form>
              )}

              {/* Create Account Form */}
              {showCreateAccount && (
                <form onSubmit={handleCreateAccount} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      className="w-full border-2 border-gray-300 rounded-lg px-3 py-2 focus:border-purple-500 focus:outline-none transition-colors"
                      placeholder="Enter your full name"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      className="w-full border-2 border-gray-300 rounded-lg px-3 py-2 focus:border-purple-500 focus:outline-none transition-colors"
                      placeholder="Enter your email"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Password
                    </label>
                    <input
                      type="password"
                      className="w-full border-2 border-gray-300 rounded-lg px-3 py-2 focus:border-purple-500 focus:outline-none transition-colors"
                      placeholder="Create a password"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-purple-500 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-purple-600 hover:to-purple-700 transition-all shadow-md hover:shadow-lg"
                  >
                    Create Account
                  </button>
                </form>
              )}

              {/* Forgot Password Form */}
              {showForgotPassword && (
                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      className="w-full border-2 border-gray-300 rounded-lg px-3 py-2 focus:border-purple-500 focus:outline-none transition-colors"
                      placeholder="Enter your email"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-purple-500 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-purple-600 hover:to-purple-700 transition-all shadow-md hover:shadow-lg"
                  >
                    Send Reset Link
                  </button>
                </form>
              )}

              {/* Footer Links */}
              <div className="mt-6 space-y-3">
                {!showCreateAccount && !showForgotPassword && (
                  <>
                    <div className="text-center">
                      <button
                        onClick={() => setShowForgotPassword(true)}
                        className="text-purple-600 hover:text-purple-700 text-sm font-medium"
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <div className="text-center">
                      <span className="text-gray-600 text-sm">Don't have an account? </span>
                      <button
                        onClick={() => setShowCreateAccount(true)}
                        className="text-purple-600 hover:text-purple-700 text-sm font-medium"
                      >
                        Create Account
                      </button>
                    </div>
                  </>
                )}

                {(showCreateAccount || showForgotPassword) && (
                  <div className="text-center">
                    <button
                      onClick={() => {
                        setShowCreateAccount(false);
                        setShowForgotPassword(false);
                      }}
                      className="text-purple-600 hover:text-purple-700 text-sm font-medium"
                    >
                      Back to Sign In
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ClientOnly>
  );
}