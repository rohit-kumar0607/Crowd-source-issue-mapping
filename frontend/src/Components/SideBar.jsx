import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const Sidebar = ({ setShowReportModal }) => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const [activeItem, setActiveItem] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const categories = [
    { id: "roads", name: "Roads & Potholes", icon: "🚧", count: 45 },
    { id: "garbage", name: "Garbage & Cleanliness", icon: "🗑️", count: 32 },
    { id: "lights", name: "Street Lights", icon: "💡", count: 18 },
    { id: "water", name: "Water Issues", icon: "💧", count: 23 },
    { id: "parks", name: "Parks & Greenery", icon: "🌳", count: 12 },
    { id: "electricity", name: "Electricity", icon: "⚡", count: 8 },
    { id: "other", name: "Other Issues", icon: "📢", count: 15 },
  ];

  // Close mobile menu when route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isMobileMenuOpen && !event.target.closest('.mobile-sidebar') && !event.target.closest('.mobile-menu-button')) {
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMobileMenuOpen]);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMobileMenuOpen]);

  const handleNavigation = (item, path) => {
    setActiveItem(item);
    navigate(path);
    setIsMobileMenuOpen(false);
  };

  const SidebarContent = () => (
    <div className="p-4 lg:p-6 space-y-4 lg:space-y-6 h-full overflow-y-auto">
      {/* Navigation Options */}
      <div className="bg-white/70 backdrop-blur-sm rounded-xl p-3 lg:p-4 shadow-sm border border-white/50 mb-2">
        <button
          className={`w-full flex items-center px-3 py-2 rounded-lg text-sm font-semibold transition-colors mb-2 ${
            activeItem === "dashboard"
              ? "bg-blue-500 text-white"
              : "text-gray-700 hover:bg-blue-100"
          }`}
          onClick={() => handleNavigation("dashboard", "/dashboard")}
        >
          <span className="mr-2">🏠</span>
          Dashboard
        </button>
        <button
          className={`w-full flex items-center px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
            activeItem === "heatmap"
              ? "bg-green-500 text-white"
              : "text-gray-700 hover:bg-green-100"
          }`}
          onClick={() => handleNavigation("heatmap", "/heatmap")}
        >
          <span className="mr-2">🗺️</span>
          Heatmap
        </button>
      </div>

      {/* Categories */}
      <div className="bg-white/70 backdrop-blur-sm rounded-xl p-3 lg:p-4 shadow-sm border border-white/50">
        <div className="flex items-center mb-3">
          <span className="text-lg">🏷️</span>
          <h3 className="text-sm font-semibold text-gray-700 ml-2">Categories</h3>
        </div>
        <div className="space-y-1">
          <button
            onClick={() => handleNavigation("all", "/dashboard?category=all")}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
              activeItem === "all"
                ? "bg-blue-500 text-white"
                : "hover:bg-gray-50 text-gray-700"
            }`}
          >
            <span className="flex items-center">
              <span className="mr-2">📋</span>
              All Issues
            </span>
            <span className="text-xs">153</span>
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => handleNavigation(category.id, `/dashboard?category=${category.id}`)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                activeItem === category.id
                  ? "bg-blue-500 text-white"
                  : "hover:bg-gray-50 text-gray-700"
              }`}
            >
              <span className="flex items-center">
                <span className="mr-2">{category.icon}</span>
                <span className="truncate">{category.name}</span>
              </span>
              <span className="text-xs flex-shrink-0 ml-2">{category.count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* My Complaints */}
      <div className="bg-white/70 backdrop-blur-sm rounded-xl p-3 lg:p-4 shadow-sm border border-white/50">
        <div className="flex items-center mb-3">
          <span className="text-lg">⭐</span>
          <h3 className="text-sm font-semibold text-gray-700 ml-2">My Complaints</h3>
        </div>
        <div className="space-y-2">
          <button className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm hover:bg-gray-50 text-gray-700 transition-colors">
            <span className="flex items-center">
              <div className="w-2 h-2 rounded-full bg-orange-500 mr-2 flex-shrink-0"></div>
              <span className="truncate">My Pending Issues</span>
            </span>
            <span className="text-xs flex-shrink-0 ml-2">7</span>
          </button>
          <button className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm hover:bg-gray-50 text-gray-700 transition-colors">
            <span className="flex items-center">
              <div className="w-2 h-2 rounded-full bg-blue-500 mr-2 flex-shrink-0"></div>
              <span className="truncate">In Progress</span>
            </span>
            <span className="text-xs flex-shrink-0 ml-2">3</span>
          </button>
          <button className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm hover:bg-gray-50 text-gray-700 transition-colors">
            <span className="flex items-center">
              <div className="w-2 h-2 rounded-full bg-green-500 mr-2 flex-shrink-0"></div>
              <span className="truncate">Resolved by Me</span>
            </span>
            <span className="text-xs flex-shrink-0 ml-2">12</span>
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white/70 backdrop-blur-sm rounded-xl p-3 lg:p-4 shadow-sm border border-white/50">
        <button 
          className="w-full bg-gradient-to-r from-blue-500 to-green-500 text-white px-4 py-3 rounded-lg font-medium hover:from-blue-600 hover:to-green-600 transition-all duration-200 shadow-md hover:shadow-lg"
          onClick={() => {
            setShowReportModal(true);
            setIsMobileMenuOpen(false);
          }}
        >
          + Report New Issue
        </button>
      </div>

      {/* Quick Stats */}
      <div className="bg-white/70 backdrop-blur-sm rounded-xl p-3 lg:p-4 shadow-sm border border-white/50">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">This Week</h3>
        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-gray-600">Total Reported</span>
            <span className="font-medium text-gray-800">23</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-gray-600">Resolved</span>
            <span className="font-medium text-green-600">15</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-gray-600">Response Rate</span>
            <span className="font-medium text-blue-600">65%</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Menu Button - Fixed position */}
      <button
        className="mobile-menu-button fixed top-18 left-4 z-50 lg:hidden bg-white/90 backdrop-blur-sm border border-gray-200 rounded-xl p-3 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        aria-label="Toggle menu"
      >
        <div className="relative w-6 h-6">
          {/* Hamburger Icon */}
          <span
            className={`absolute left-0 top-1 w-6 h-0.5 bg-gray-700 transition-all duration-300 ${
              isMobileMenuOpen ? 'rotate-45 top-3' : ''
            }`}
          />
          <span
            className={`absolute left-0 top-3 w-6 h-0.5 bg-gray-700 transition-all duration-300 ${
              isMobileMenuOpen ? 'opacity-0' : ''
            }`}
          />
          <span
            className={`absolute left-0 top-5 w-6 h-0.5 bg-gray-700 transition-all duration-300 ${
              isMobileMenuOpen ? '-rotate-45 top-3' : ''
            }`}
          />
        </div>
      </button>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300" />
      )}

      {/* Desktop Sidebar - Always visible on large screens */}
      <div className="hidden lg:block w-80 h-screen bg-gradient-to-br from-blue-50/30 via-white to-green-50/20 border-r border-gray-200 overflow-y-auto">
        <SidebarContent />
      </div>

      {/* Mobile Sidebar - Slide in from left */}
      <div
        className={`mobile-sidebar fixed top-0 left-0 h-full w-80 max-w-[85vw] bg-gradient-to-br from-blue-50/30 via-white to-green-50/20 border-r border-gray-200 z-40 lg:hidden transform transition-transform duration-300 ease-in-out ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Mobile Header with Close Button */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white/50">
          <h2 className="text-lg font-bold text-gray-800">Menu</h2>
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Close menu"
          >
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <SidebarContent />
      </div>

      {/* Quick Action Button for Mobile - Floating */}
      <button
        className="lg:hidden fixed bottom-6 right-6 z-30 bg-gradient-to-r from-blue-500 to-green-500 text-white p-4 rounded-full shadow-xl hover:shadow-2xl transition-all duration-200 hover:scale-110"
        onClick={() => setShowReportModal(true)}
        aria-label="Report new issue"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
        </svg>
      </button>
    </>
  );
};

export default Sidebar;