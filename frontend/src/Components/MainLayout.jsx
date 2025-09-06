import React, { useState, useEffect } from 'react';
import Navbar from '../Components/NavBar.jsx';
import Sidebar from '../Components/SideBar.jsx';
import RightSidebar from '../Components/RightSideBar.jsx';
import ReportIssueFlow from './ReportIssue.jsx';
import { Outlet } from 'react-router-dom';

const MainLayout = () => {
  const [showReportModal, setShowReportModal] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile/tablet screen size
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 1024); // lg breakpoint
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (showReportModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [showReportModal]);

  return (
    <div className="h-screen flex flex-col">
      {/* Fixed Navbar - Responsive */}
      <div className="flex-shrink-0 z-30">
        <Navbar />
      </div>

      {/* Main Content Area - Responsive Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar - Hidden on mobile, visible on desktop */}
        <Sidebar setShowReportModal={setShowReportModal} />

        {/* Main Content - Responsive padding and spacing */}
        <div className="flex-1 overflow-auto bg-gray-50">
          {/* Mobile: Top padding for hamburger button, Desktop: Normal padding */}
          <div className="pt-16 lg:pt-6 px-3 sm:px-4 lg:px-6 pb-20 lg:pb-6">
            {/* Responsive container */}
            <div className="max-w-4xl mx-auto">
              {/* Responsive Dashboard Title */}
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-4 sm:mb-6 text-center px-2">
                Dashboard
              </h1>
              
              {/* Report Issue Card - Responsive */}
              <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border mb-4 sm:mb-6 mx-2 sm:mx-0">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
                  <div className="flex-1">
                    <h2 className="text-lg font-semibold text-gray-800 mb-2">
                      Report a New Issue
                    </h2>
                    <p className="text-gray-600 text-sm leading-relaxed">
                      Help make your community better by reporting civic issues
                    </p>
                  </div>
                  {/* Desktop Report Button */}
                  <button
                    className="hidden sm:block bg-gradient-to-r from-blue-500 to-green-500 text-white px-6 py-3 rounded-lg font-medium hover:from-blue-600 hover:to-green-600 transition-all duration-200 shadow-md hover:shadow-lg flex-shrink-0 ml-4"
                    onClick={() => setShowReportModal(true)}
                  >
                    + Report Issue
                  </button>
                  {/* Mobile Report Button */}
                  <button
                    className="sm:hidden w-full bg-gradient-to-r from-blue-500 to-green-500 text-white py-3 rounded-lg font-medium hover:from-blue-600 hover:to-green-600 transition-all duration-200 shadow-md hover:shadow-lg"
                    onClick={() => setShowReportModal(true)}
                  >
                    + Report New Issue
                  </button>
                </div>
              </div>

              {/* Routed content with responsive margins */}
              <div className="mx-2 sm:mx-0">
                <Outlet />
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar - Hidden on mobile/tablet, visible on desktop */}
        <RightSidebar />
      </div>

      {/* Responsive Report Issue Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white rounded-xl sm:rounded-2xl shadow-2xl w-full max-w-lg relative max-h-[90vh] sm:max-h-[85vh] overflow-hidden">
            {/* Modal Header - Mobile optimized */}
            <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200 bg-white sticky top-0 z-10">
              <h3 className="text-lg sm:text-xl font-bold text-gray-800">Report New Issue</h3>
              <button
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                onClick={() => setShowReportModal(false)}
                aria-label="Close modal"
              >
                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            {/* Modal Content - Scrollable */}
            <div className="overflow-y-auto p-4 sm:p-6" style={{ maxHeight: 'calc(90vh - 80px)' }}>
              <ReportIssueFlow onClose={() => setShowReportModal(false)} />
            </div>
          </div>
        </div>
      )}

      

     

      {/* Responsive CSS for additional mobile optimizations */}
      <style jsx>{`
        /* Ensure proper spacing on very small screens */
        @media (max-width: 640px) {
          .max-w-4xl {
            max-width: none;
          }
        }
        
        /* Smooth scrolling for mobile */
        @media (max-width: 1024px) {
          .overflow-auto {
            -webkit-overflow-scrolling: touch;
          }
        }
        
        /* Modal backdrop blur for better mobile performance */
        @supports (backdrop-filter: blur(8px)) {
          .bg-black\/60 {
            backdrop-filter: blur(8px);
          }
        }
        
        /* Safe area padding for mobile devices with notches */
        @supports (padding: max(0px)) {
          .pt-16 {
            padding-top: max(4rem, env(safe-area-inset-top) + 1rem);
          }
          
          .pb-20 {
            padding-bottom: max(5rem, env(safe-area-inset-bottom) + 1rem);
          }
        }
      `}</style>
    </div>
  );
};

export default MainLayout;