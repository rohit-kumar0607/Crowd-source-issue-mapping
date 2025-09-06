import React, { useState, useEffect } from 'react';

const RightSidebar = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('week');
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const trendingIssues = [
    { title: 'Pothole on Main Road Sector 12', category: 'Roads', reports: 23, trend: 'up' },
    { title: 'Street Light Not Working Block A', category: 'Lights', reports: 18, trend: 'up' },
    { title: 'Garbage Dump Near Park', category: 'Cleanliness', reports: 15, trend: 'down' },
    { title: 'Water Logging During Rain', category: 'Water', reports: 12, trend: 'stable' },
    { title: 'Broken Footpath Sector 8', category: 'Roads', reports: 9, trend: 'up' }
  ];

  const topContributors = [
    { name: 'Priya Sharma', avatar: 'PS', reports: 34, resolved: 28, badge: 'gold' },
    { name: 'Rajesh Kumar', avatar: 'RK', reports: 28, resolved: 22, badge: 'silver' },
    { name: 'Anita Singh', avatar: 'AS', reports: 22, resolved: 18, badge: 'bronze' },
    { name: 'Mohit Gupta', avatar: 'MG', reports: 19, resolved: 15, badge: null },
    { name: 'Sunita Devi', avatar: 'SD', reports: 16, resolved: 12, badge: null }
  ];

  // Prevent body scroll when mobile modal is open
  useEffect(() => {
    if (isMobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMobileOpen]);

  const getTrendIcon = (trend) => {
    switch(trend) {
      case 'up': return <span className="text-red-500 text-xs">↗</span>;
      case 'down': return <span className="text-green-500 text-xs">↘</span>;
      case 'stable': return <span className="text-gray-500 text-xs">→</span>;
      default: return null;
    }
  };

  const getBadgeColor = (badge) => {
    switch(badge) {
      case 'gold': return 'bg-yellow-400 text-yellow-800';
      case 'silver': return 'bg-gray-300 text-gray-700';
      case 'bronze': return 'bg-orange-400 text-orange-800';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const SidebarContent = () => (
    <div className="space-y-4 lg:space-y-6">
      {/* Trending Issues */}
      <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 lg:p-5 shadow-sm border border-white/50">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <span className="text-lg lg:text-xl mr-2">🔥</span>
            <h3 className="text-sm font-semibold text-gray-800">Trending in Greenfield</h3>
          </div>
          <span className="text-xs text-gray-500">Last 24h</span>
        </div>
        <div className="space-y-3">
          {trendingIssues.map((issue, index) => (
            <div key={index} className="flex items-start justify-between p-2 lg:p-3 hover:bg-gray-50/50 rounded-lg transition-colors cursor-pointer">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 line-clamp-2 lg:truncate">{issue.title}</p>
                <div className="flex items-center mt-1 flex-wrap gap-1">
                  <span className="text-xs text-gray-500">{issue.category}</span>
                  <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full whitespace-nowrap">
                    {issue.reports} reports
                  </span>
                </div>
              </div>
              <div className="ml-2 flex items-center flex-shrink-0">
                {getTrendIcon(issue.trend)}
              </div>
            </div>
          ))}
        </div>
        <button className="w-full mt-3 text-xs text-blue-600 hover:text-blue-800 font-medium">
          View all trending issues →
        </button>
      </div>

      {/* Stats Snapshot */}
      <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 lg:p-5 shadow-sm border border-white/50">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <span className="text-lg lg:text-xl mr-2">📊</span>
            <h3 className="text-sm font-semibold text-gray-800">Stats Snapshot</h3>
          </div>
          <select 
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="text-xs border border-gray-200 rounded px-2 py-1 bg-white/50"
          >
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
          </select>
        </div>
        
        <div className="grid grid-cols-2 gap-3 lg:gap-4 mb-4">
          <div className="text-center p-3 bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-lg">
            <div className="text-xl lg:text-2xl font-bold text-blue-700">156</div>
            <div className="text-xs text-blue-600">Total Reports</div>
            <div className="text-xs text-green-600 mt-1">+12 from last week</div>
          </div>
          <div className="text-center p-3 bg-gradient-to-br from-green-50 to-green-100/50 rounded-lg">
            <div className="text-xl lg:text-2xl font-bold text-green-700">68%</div>
            <div className="text-xs text-green-600">Resolved</div>
            <div className="text-xs text-green-600 mt-1">+5% improvement</div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Avg. Resolution Time</span>
            <span className="text-sm font-semibold text-gray-800">4.2 days</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div className="bg-gradient-to-r from-blue-500 to-green-500 h-2 rounded-full" style={{width: '68%'}}></div>
          </div>
          
          <div className="grid grid-cols-3 gap-2 text-xs mt-3">
            <div className="text-center">
              <div className="text-orange-600 font-medium">32%</div>
              <div className="text-gray-500">Pending</div>
            </div>
            <div className="text-center">
              <div className="text-blue-600 font-medium">15%</div>
              <div className="text-gray-500">In Progress</div>
            </div>
            <div className="text-center">
              <div className="text-green-600 font-medium">68%</div>
              <div className="text-gray-500">Resolved</div>
            </div>
          </div>
        </div>
      </div>

      {/* Top Contributors */}
      <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 lg:p-5 shadow-sm border border-white/50">
        <div className="flex items-center mb-4">
          <span className="text-lg lg:text-xl mr-2">🏆</span>
          <h3 className="text-sm font-semibold text-gray-800">Top Contributors</h3>
        </div>
        
        <div className="space-y-3">
          {topContributors.map((contributor, index) => (
            <div key={index} className="flex items-center justify-between p-2 lg:p-3 hover:bg-gray-50/50 rounded-lg transition-colors">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="w-8 h-8 lg:w-10 lg:h-10 bg-gradient-to-br from-blue-500 to-green-500 rounded-full flex items-center justify-center text-white text-xs lg:text-sm font-medium">
                    {contributor.avatar}
                  </div>
                  {contributor.badge && (
                    <div className={`absolute -top-1 -right-1 w-3 h-3 lg:w-4 lg:h-4 rounded-full text-xs flex items-center justify-center ${getBadgeColor(contributor.badge)}`}>
                      {index + 1}
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-gray-800 truncate">{contributor.name}</div>
                  <div className="text-xs text-gray-500">{contributor.reports} reports</div>
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="text-sm font-semibold text-green-600">{contributor.resolved}</div>
                <div className="text-xs text-gray-500">resolved</div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-4 p-3 bg-gradient-to-r from-blue-50 to-green-50 rounded-lg">
          <div className="text-sm font-medium text-gray-800 mb-1">Your Ranking</div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Position: #8</span>
            <span className="text-blue-600">12 resolved</span>
          </div>
          <div className="w-full bg-white/50 rounded-full h-1.5 mt-2">
            <div className="bg-gradient-to-r from-blue-500 to-green-500 h-1.5 rounded-full" style={{width: '60%'}}></div>
          </div>
          <div className="text-xs text-gray-500 mt-1">3 more to reach top 5!</div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 lg:p-5 shadow-sm border border-white/50">
        <h3 className="text-sm font-semibold text-gray-800 mb-3">Recent Activity</h3>
        <div className="space-y-3">
          <div className="flex items-start space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
            <div className="min-w-0">
              <div className="text-sm text-gray-800 line-clamp-2">Pothole on Sector 12 marked as resolved</div>
              <div className="text-xs text-gray-500">2 minutes ago</div>
            </div>
          </div>
          <div className="flex items-start space-x-2">
            <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
            <div className="min-w-0">
              <div className="text-sm text-gray-800 line-clamp-2">New streetlight issue reported</div>
              <div className="text-xs text-gray-500">15 minutes ago</div>
            </div>
          </div>
          <div className="flex items-start space-x-2">
            <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
            <div className="min-w-0">
              <div className="text-sm text-gray-800 line-clamp-2">Garbage complaint escalated</div>
              <div className="text-xs text-gray-500">1 hour ago</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Right Sidebar - Always visible on large screens */}
      <div className="hidden lg:block w-80 h-screen bg-gradient-to-bl from-green-50/30 via-white to-blue-50/20 border-l border-gray-200 overflow-y-auto">
        <div className="p-6">
          <SidebarContent />
        </div>
      </div>

      {/* Mobile Floating Button - Stats/Insights */}
      <button
        onClick={() => setIsMobileOpen(true)}
        className="lg:hidden fixed bottom-6 left-6 z-30 bg-gradient-to-r from-purple-500 to-pink-500 text-white p-4 rounded-full shadow-xl hover:shadow-2xl transition-all duration-200 hover:scale-110"
        aria-label="View insights and stats"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      </button>

      {/* Mobile Bottom Sheet/Modal */}
      {isMobileOpen && (
        <>
          {/* Overlay */}
          <div 
            className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity duration-300"
            onClick={() => setIsMobileOpen(false)}
          />
          
          {/* Bottom Sheet */}
          <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-gradient-to-bl from-green-50/30 via-white to-blue-50/20 rounded-t-3xl shadow-2xl border-t border-gray-200 max-h-[85vh] overflow-hidden animate-slide-up">
            {/* Handle */}
            <div className="flex justify-center pt-4 pb-2">
              <div className="w-12 h-1.5 bg-gray-300 rounded-full"></div>
            </div>
            
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-white/50">
              <div className="flex items-center">
                <span className="text-xl mr-2">📊</span>
                <h2 className="text-lg font-bold text-gray-800">Insights & Stats</h2>
              </div>
              <button
                onClick={() => setIsMobileOpen(false)}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                aria-label="Close insights"
              >
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            {/* Content */}
            <div className="overflow-y-auto p-4" style={{ maxHeight: 'calc(85vh - 120px)' }}>
              <SidebarContent />
            </div>
          </div>
        </>
      )}

      {/* Add CSS for slide-up animation */}
      <style jsx>{`
        @keyframes slide-up {
          from {
            transform: translateY(100%);
          }
          to {
            transform: translateY(0);
          }
        }
        
        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
        
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </>
  );
};

export default RightSidebar;