import React, { useState, useEffect } from "react";
import ApiService from "../services/api"; // Add this import

const IssueFeed = () => {
  // Replace static issues with empty array and add loading/error states
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedStatus, setSelectedStatus] = useState("all");
  const [imagePreview, setImagePreview] = useState({
    isOpen: false,
    currentImage: null,
    currentIndex: 0,
    images: [],
    issueTitle: "",
  });

  // Keep your existing statusOptions but update counts dynamically
  const [statusCounts, setStatusCounts] = useState({
    pending: 0,
    "in-progress": 0,
    resolved: 0,
  });

  const statusOptions = [
    {
      id: "pending",
      name: "Pending",
      color: "text-amber-600",
      bgColor: "bg-amber-50",
      count: statusCounts.pending,
      icon: "⏳",
      gradient: "from-amber-400 to-orange-500",
    },
    {
      id: "progress",
      name: "In Progress",
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      count: statusCounts["in-progress"],
      icon: "🔄",
      gradient: "from-blue-400 to-indigo-500",
    },
    {
      id: "resolved",
      name: "Resolved",
      color: "text-emerald-600",
      bgColor: "bg-emerald-50",
      count: statusCounts.resolved,
      icon: "✅",
      gradient: "from-emerald-400 to-green-500",
    },
  ];

  // Add function to fetch issues from API
  const fetchIssues = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await ApiService.getAllIssues();
      const apiIssues = response.data || [];
      // ✅ Debug: Log the status values
      console.log("API Issues:", apiIssues);
      apiIssues.forEach((issue) => {
        console.log(
          "Issue status:",
          issue.status,
          "Type:",
          typeof issue.status
        );
      });
      // Transform API data to match your component's expected format
      // In the fetchIssues function, update the transformedIssues mapping:
      const transformedIssues = apiIssues.map((issue, index) => ({
        id: issue._id,
        user: {
          name: issue.user?.name || "Anonymous",
          avatar: issue.user?.name
            ? issue.user.name.substring(0, 2).toUpperCase()
            : "?",
          isAnonymous: !issue.user?.name || issue.user.name === "Anonymous",
        },
        timestamp: formatTimestamp(issue.createdAt),
        // ✅ Ensure status is valid, default to 'pending'
        status: ["pending", "in-progress", "resolved"].includes(issue.status)
          ? issue.status
          : "pending",
        title: `${getIssueTypeDisplay(issue.issueType)} Issue`,
        description: issue.description,
        images: issue.photo ? [{ url: issue.photo }] : [],
        location:
          issue.address ||
          `${issue.location?.latitude?.toFixed(
            4
          )}, ${issue.location?.longitude?.toFixed(4)}` ||
          "Location not available",
        upvotes: Math.floor(Math.random() * 50) + 1,
        comments: Math.floor(Math.random() * 20) + 1,
        category: getIssueTypeDisplay(issue.issueType),
        isUpvoted: false,
        resolvedBy: issue.status === "resolved" ? "Municipal Authority" : null,
      }));

      setIssues(transformedIssues);

      // Update status counts
      const counts = {
        pending: transformedIssues.filter((i) => i.status === "pending").length,
        "in-progress": transformedIssues.filter(
          (i) => i.status === "in-progress"
        ).length,
        resolved: transformedIssues.filter((i) => i.status === "resolved")
          .length,
      };
      setStatusCounts(counts);
    } catch (err) {
      console.error("Error fetching issues:", err);
      setError("Failed to load issues. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Helper function to format timestamp
  const formatTimestamp = (dateString) => {
    const now = new Date();
    const issueDate = new Date(dateString);
    const diffMs = now - issueDate;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 0) {
      return `${diffDays}d`;
    } else if (diffHours > 0) {
      return `${diffHours}h`;
    } else {
      return "Just now";
    }
  };

  // Helper function to get issue type display name
  const getIssueTypeDisplay = (issueType) => {
    const typeMap = {
      garbage: "Garbage Collection",
      road: "Roads",
      water: "Water Supply",
      light: "Street Lights",
      other: "Other",
    };
    return typeMap[issueType] || "Other";
  };

  // Fetch issues on component mount
  useEffect(() => {
    fetchIssues();
  }, []);

  // Keep all your existing useEffect hooks and functions
  useEffect(() => {
    if (imagePreview.isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [imagePreview.isOpen]);

  useEffect(() => {
    const handleKeyPress = (e) => {
      if (!imagePreview.isOpen) return;

      if (e.key === "Escape") {
        closeImagePreview();
      } else if (e.key === "ArrowRight") {
        navigateImage("next");
      } else if (e.key === "ArrowLeft") {
        navigateImage("prev");
      }
    };

    document.addEventListener("keydown", handleKeyPress);
    return () => document.removeEventListener("keydown", handleKeyPress);
  }, [imagePreview]);

  // Keep all your existing helper functions
  const openImagePreview = (image, index, allImages, issueTitle) => {
    setImagePreview({
      isOpen: true,
      currentImage: image,
      currentIndex: index,
      images: allImages,
      issueTitle: issueTitle,
    });
  };

  const closeImagePreview = () => {
    setImagePreview({
      isOpen: false,
      currentImage: null,
      currentIndex: 0,
      images: [],
      issueTitle: "",
    });
  };

  const navigateImage = (direction) => {
    const { images, currentIndex } = imagePreview;
    let newIndex;

    if (direction === "next") {
      newIndex = currentIndex < images.length - 1 ? currentIndex + 1 : 0;
    } else {
      newIndex = currentIndex > 0 ? currentIndex - 1 : images.length - 1;
    }

    setImagePreview((prev) => ({
      ...prev,
      currentIndex: newIndex,
      currentImage: images[newIndex],
    }));
  };

  const handleUpvote = (issueId) => {
    setIssues(
      issues.map((issue) => {
        if (issue.id === issueId) {
          return {
            ...issue,
            isUpvoted: !issue.isUpvoted,
            upvotes: issue.isUpvoted ? issue.upvotes - 1 : issue.upvotes + 1,
          };
        }
        return issue;
      })
    );
  };

  // Keep all your existing helper functions (getStatusBadge, getCategoryColor, etc.)
  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: {
        bg: "bg-gradient-to-r from-amber-100 to-orange-100",
        text: "text-amber-700",
        label: "Pending",
        border: "border-amber-200",
        icon: "⏳",
      },
      "in-progress": {
        bg: "bg-gradient-to-r from-blue-100 to-indigo-100",
        text: "text-blue-700",
        label: "In Progress",
        border: "border-blue-200",
        icon: "🔄",
      },
      resolved: {
        bg: "bg-gradient-to-r from-emerald-100 to-green-100",
        text: "text-emerald-700",
        label: "Resolved",
        border: "border-emerald-200",
        icon: "✅",
      },
      // Add default fallback
      default: {
        bg: "bg-gradient-to-r from-gray-100 to-gray-200",
        text: "text-gray-700",
        label: "Unknown",
        border: "border-gray-200",
        icon: "❓",
      },
    };

    // ✅ Safe access with fallback
    const config = statusConfig[status] || statusConfig.default;

    return (
      <div
        className={`inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 text-xs font-semibold rounded-full border ${config.bg} ${config.text} ${config.border} shadow-sm`}
      >
        <span className="text-xs">{config.icon}</span>
        <span className="hidden sm:inline">{config.label}</span>
      </div>
    );
  };
  const getCategoryColor = (category) => {
    const colors = {
      Roads:
        "bg-gradient-to-r from-orange-50 to-red-50 text-orange-700 border-orange-200 shadow-sm",
      "Street Lights":
        "bg-gradient-to-r from-yellow-50 to-amber-50 text-yellow-700 border-yellow-200 shadow-sm",
      "Garbage Collection":
        "bg-gradient-to-r from-emerald-50 to-green-50 text-emerald-700 border-emerald-200 shadow-sm",
      "Water Supply":
        "bg-gradient-to-r from-blue-50 to-cyan-50 text-blue-700 border-blue-200 shadow-sm",
      Other:
        "bg-gradient-to-r from-gray-50 to-slate-50 text-gray-700 border-gray-200 shadow-sm",
    };
    return (
      colors[category] ||
      "bg-gradient-to-r from-gray-50 to-slate-50 text-gray-700 border-gray-200 shadow-sm"
    );
  };

  const filteredIssues =
    selectedStatus === "all"
      ? issues
      : issues.filter((issue) =>
          selectedStatus === "progress"
            ? issue.status === "in-progress"
            : issue.status === selectedStatus
        );

  // Add loading state
  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6 p-2 sm:p-4">
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 shadow-xl border border-white/20 mb-6 sm:mb-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading community issues...</p>
          </div>
        </div>
      </div>
    );
  }

  // Add error state
  if (error) {
    return (
      <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6 p-2 sm:p-4">
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 shadow-xl border border-white/20 mb-6 sm:mb-8">
          <div className="text-center">
            <div className="text-red-500 text-4xl mb-4">⚠️</div>
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={fetchIssues}
              className="px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Keep the rest of your existing JSX exactly the same, just update the counts
  return (
    <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6 p-2 sm:p-4">
      {/* Mobile & Tablet Responsive Status Filter */}
      <div className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 shadow-xl border border-white/20 mb-6 sm:mb-8 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-purple-50/30 to-pink-50/50"></div>
        <div className="absolute top-0 right-0 w-20 h-20 sm:w-32 sm:h-32 bg-gradient-to-br from-blue-200/20 to-purple-200/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-16 h-16 sm:w-24 sm:h-24 bg-gradient-to-tr from-pink-200/20 to-orange-200/20 rounded-full blur-2xl"></div>

        <div className="relative">
          <div className="flex justify-between items-center mb-4 sm:mb-6">
            <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-800 bg-gradient-to-r from-gray-700 to-gray-900 bg-clip-text text-transparent">
              Community Issues
            </h2>
            <button
              onClick={fetchIssues}
              className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              title="Refresh issues"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
            </button>
          </div>

          {/* Mobile: Horizontal Scroll, Tablet+: Grid */}
          <div className="flex md:grid md:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 overflow-x-auto md:overflow-visible pb-2 md:pb-0 snap-x snap-mandatory md:snap-none">
            {/* All Issues Button */}
            <button
              onClick={() => setSelectedStatus("all")}
              className={`group relative px-4 sm:px-6 lg:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-bold transition-all duration-300 ease-out transform hover:scale-105 flex-shrink-0 snap-center md:snap-align-none min-w-[120px] sm:min-w-0 ${
                selectedStatus === "all"
                  ? "bg-gradient-to-r from-gray-600 to-gray-800 text-white shadow-xl border-2 border-gray-300 scale-105"
                  : "bg-white/70 hover:bg-white/90 text-gray-700 border-2 border-gray-200/50 hover:border-gray-300/70 shadow-lg hover:shadow-xl"
              }`}
            >
              <div className="flex flex-col items-center">
                <div className="text-lg sm:text-xl lg:text-2xl mb-1 sm:mb-2">
                  📊
                </div>
                <div className="whitespace-nowrap">All Issues</div>
                <div className="text-xs opacity-75 mt-1 hidden sm:block">
                  {issues.length} total
                </div>
              </div>
              {selectedStatus === "all" && (
                <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-6 sm:w-8 h-1 bg-white rounded-t-full opacity-80" />
              )}
            </button>

            {statusOptions.map((status) => {
              const isActive = selectedStatus === status.id;
              return (
                <button
                  key={status.id}
                  onClick={() => setSelectedStatus(status.id)}
                  className={`group relative px-4 sm:px-6 lg:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-bold transition-all duration-300 ease-out transform hover:scale-105 flex-shrink-0 snap-center md:snap-align-none min-w-[120px] sm:min-w-0 ${
                    isActive
                      ? `bg-gradient-to-r ${status.gradient} text-white shadow-xl border-2 border-white/30 scale-105`
                      : "bg-white/70 hover:bg-white/90 text-gray-700 border-2 border-gray-200/50 hover:border-gray-300/70 shadow-lg hover:shadow-xl"
                  }`}
                >
                  <div className="flex flex-col items-center">
                    <div className="text-lg sm:text-xl lg:text-2xl mb-1 sm:mb-2">
                      {status.icon}
                    </div>
                    <div className="whitespace-nowrap">{status.name}</div>
                    <div className="text-xs opacity-75 mt-1 hidden sm:block">
                      {status.count} issues
                    </div>
                  </div>
                  {isActive && (
                    <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-6 sm:w-8 h-1 bg-white rounded-t-full opacity-80" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      {/* Responsive Issue Feed */}
      <div className="space-y-4 sm:space-y-6">
        {filteredIssues.map((issue, index) => (
          <div
            key={issue.id}
            className="group bg-white/90 backdrop-blur-sm rounded-2xl sm:rounded-3xl shadow-lg border border-gray-200/50 overflow-hidden hover:shadow-2xl transition-all duration-300 ease-out relative"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            {/* Subtle gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/50 via-transparent to-gray-50/30 pointer-events-none"></div>

            {/* Responsive Header */}
            <div className="relative p-4 sm:p-6">
              {/* Mobile: Stack vertically, Tablet+: Side by side */}
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between space-y-3 sm:space-y-0">
                <div className="flex items-start space-x-3 sm:space-x-4 flex-1">
                  <div className="relative flex-shrink-0">
                    <div
                      className={`w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 rounded-xl sm:rounded-2xl flex items-center justify-center text-white font-bold text-sm sm:text-base lg:text-lg shadow-lg ${
                        issue.user.isAnonymous
                          ? "bg-gradient-to-br from-gray-400 to-gray-600"
                          : "bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500"
                      }`}
                    >
                      {issue.user.avatar}
                    </div>
                    {/* Online indicator - hidden on very small screens */}
                    {!issue.user.isAnonymous && (
                      <div className="absolute -bottom-0.5 -right-0.5 sm:-bottom-1 sm:-right-1 w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5 bg-emerald-400 border-2 sm:border-3 border-white rounded-full shadow-sm"></div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-center space-y-1 sm:space-y-0 sm:space-x-3 mb-2">
                      <span className="font-bold text-gray-900 text-base sm:text-lg truncate">
                        {issue.user.name}
                      </span>
                      <div className="flex items-center space-x-2">
                        <span className="text-gray-400 hidden sm:inline">
                          •
                        </span>
                        <span className="text-gray-500 text-xs sm:text-sm font-medium bg-gray-100 px-2 py-1 rounded-full">
                          {issue.timestamp}
                        </span>
                      </div>
                    </div>
                    <div
                      className={`inline-flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1 sm:py-1.5 text-xs font-semibold rounded-lg sm:rounded-xl border ${getCategoryColor(
                        issue.category
                      )}`}
                    >
                      <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-current opacity-60"></div>
                      <span className="truncate">{issue.category}</span>
                    </div>
                  </div>
                </div>
                <div className="flex-shrink-0 self-start sm:self-auto">
                  {getStatusBadge(issue.status)}
                </div>
              </div>
            </div>

            {/* Responsive Content */}
            <div className="relative px-4 sm:px-6 pb-4">
              <h3 className="font-bold text-lg sm:text-xl text-gray-900 mb-2 sm:mb-3 leading-tight">
                {issue.title}
              </h3>
              <p className="text-gray-700 text-sm sm:text-base mb-3 sm:mb-4 leading-relaxed">
                {issue.description}
              </p>

              {/* Responsive Images with Click to Preview */}
              <div className="space-y-3 sm:space-y-4 mb-3 sm:mb-4">
                {issue.images.map((image, imgIndex) => (
                  <div key={imgIndex} className="relative group/image">
                    <div
                      className="w-full h-48 sm:h-52 lg:h-56 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl sm:rounded-2xl overflow-hidden shadow-lg cursor-pointer"
                      onClick={() =>
                        openImagePreview(
                          image,
                          imgIndex,
                          issue.images,
                          issue.title
                        )
                      }
                    >
                      <img
                        src={image.url}
                        alt={`${issue.title} - ${
                          imgIndex === 0 ? "Before" : "After"
                        }`}
                        className="w-full h-full object-cover group-hover/image:scale-105 transition-transform duration-300"
                      />
                      {/* Image overlay with zoom icon */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover/image:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                        <div className="bg-white/90 backdrop-blur-sm rounded-full p-3 transform scale-75 group-hover/image:scale-100 transition-transform duration-300">
                          <svg
                            className="w-6 h-6 text-gray-700"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7"
                            />
                          </svg>
                        </div>
                      </div>
                    </div>

                    {/* AI Verified Badge - Responsive */}
                    {issue.status === "resolved" && imgIndex === 1 && (
                      <div className="absolute top-2 sm:top-4 right-2 sm:right-4 bg-gradient-to-r from-emerald-500 to-green-500 text-white text-xs font-bold px-2 sm:px-3 py-1 sm:py-2 rounded-lg sm:rounded-xl flex items-center shadow-lg backdrop-blur-sm">
                        <svg
                          className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-1.5"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                        <span className="hidden sm:inline">AI Verified</span>
                        <span className="sm:hidden">Verified</span>
                      </div>
                    )}

                    {/* Image Counter for Multiple Images */}
                    {issue.images.length > 1 && (
                      <div className="absolute bottom-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded-full backdrop-blur-sm">
                        {imgIndex + 1} / {issue.images.length}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Responsive Resolved by badge */}
              {issue.status === "resolved" && issue.resolvedBy && (
                <div className="mb-3 sm:mb-4 p-3 sm:p-4 bg-gradient-to-r from-emerald-50 to-green-50 rounded-xl sm:rounded-2xl border border-emerald-200 shadow-sm">
                  <div className="flex items-center text-xs sm:text-sm font-semibold text-emerald-800">
                    <div className="w-6 h-6 sm:w-8 sm:h-8 bg-emerald-500 rounded-full flex items-center justify-center mr-2 sm:mr-3 shadow-sm flex-shrink-0">
                      <svg
                        className="w-3 h-3 sm:w-4 sm:h-4 text-white"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                    <span className="truncate">
                      Resolved by {issue.resolvedBy}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Responsive Actions */}
            <div className="relative px-4 sm:px-6 py-3 sm:py-4 border-t border-gray-100 bg-gray-50/50">
              <div className="flex items-center justify-between">
                {/* Action buttons - Responsive spacing */}
                <div className="flex items-center space-x-4 sm:space-x-6 lg:space-x-8">
                  <button
                    onClick={() => handleUpvote(issue.id)}
                    className={`group flex items-center space-x-1.5 sm:space-x-2 text-xs sm:text-sm font-semibold transition-all duration-200 hover:scale-105 ${
                      issue.isUpvoted
                        ? "text-blue-600"
                        : "text-gray-600 hover:text-blue-600"
                    }`}
                  >
                    <div
                      className={`p-1.5 sm:p-2 rounded-lg sm:rounded-xl transition-all duration-200 ${
                        issue.isUpvoted
                          ? "bg-blue-100 shadow-sm"
                          : "bg-gray-100 group-hover:bg-blue-50 group-hover:shadow-sm"
                      }`}
                    >
                      <svg
                        className={`w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-200 group-hover:scale-110 ${
                          issue.isUpvoted ? "fill-current" : ""
                        }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L9 7m-5 13l5-10"
                        />
                      </svg>
                    </div>
                    <span className="font-bold">{issue.upvotes}</span>
                  </button>

                  <button className="group flex items-center space-x-1.5 sm:space-x-2 text-xs sm:text-sm font-semibold text-gray-600 hover:text-blue-600 transition-all duration-200 hover:scale-105">
                    <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-gray-100 group-hover:bg-blue-50 group-hover:shadow-sm transition-all duration-200">
                      <svg
                        className="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-200 group-hover:scale-110"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.418 8-12 8a8.958 8.958 0 01-4.126-1.013L3 20l1.988-4.126A8.967 8.967 0 013 12c0-4.418 4.418-8 12-8s12 3.582 12 8z"
                        />
                      </svg>
                    </div>
                    <span className="font-bold">{issue.comments}</span>
                  </button>

                  <button className="group flex items-center space-x-1.5 sm:space-x-2 text-xs sm:text-sm font-semibold text-gray-600 hover:text-blue-600 transition-all duration-200 hover:scale-105">
                    <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-gray-100 group-hover:bg-blue-50 group-hover:shadow-sm transition-all duration-200">
                      <svg
                        className="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-200 group-hover:scale-110"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z"
                        />
                      </svg>
                    </div>
                    <span className="font-bold hidden sm:inline">Share</span>
                  </button>
                </div>

                {/* Location - Responsive */}
                <div className="flex items-center text-xs sm:text-sm font-semibold text-gray-600 bg-gray-100 px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl max-w-[40%] sm:max-w-none">
                  <svg
                    className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2 flex-shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  <span className="truncate">{issue.location}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      {/* Responsive Empty state */}
      {filteredIssues.length === 0 && (
        <div className="text-center py-12 sm:py-16">
          <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-10 h-10 sm:w-12 sm:h-12 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">
            No issues found
          </h3>
          <p className="text-sm sm:text-base text-gray-600">
            No issues match the selected status filter.
          </p>
        </div>
      )}
     
      {/* Image Preview Modal - iOS Safe Area Fixed */}
      {imagePreview.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center">
          {/* Modal Content with iOS Safe Area Support */}
          <div className="relative w-full h-full max-w-6xl max-h-full flex flex-col">
            {/* Header with iOS Safe Area Padding */}
            <div className="flex items-center justify-between p-4 bg-black/50 backdrop-blur-sm ios-safe-header">
              <div className="flex-1 min-w-0">
                <h3 className="text-white font-semibold text-sm sm:text-base truncate">
                  {imagePreview.issueTitle}
                </h3>
                <p className="text-gray-300 text-xs sm:text-sm">
                  Image {imagePreview.currentIndex + 1} of{" "}
                  {imagePreview.images.length}
                </p>
              </div>

              {/* Close Button with Better iOS Positioning */}
              <button
                onClick={closeImagePreview}
                className="ml-4 p-3 text-white hover:bg-white/20 rounded-full transition-colors backdrop-blur-sm bg-black/30 border border-white/20 shadow-lg touch-target"
                aria-label="Close preview"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Main Image Container with Safe Area Consideration */}
            <div className="flex-1 flex items-center justify-center relative ios-safe-sides">
              <img
                src={imagePreview.currentImage?.url}
                alt={`${imagePreview.issueTitle} - Preview`}
                className="max-w-full max-h-full object-contain rounded-lg"
              />

              {/* Navigation Arrows with iOS Safe Area */}
              {imagePreview.images.length > 1 && (
                <>
                  {/* Previous Button */}
                  <button
                    onClick={() => navigateImage("prev")}
                    className="absolute top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-3 rounded-full transition-all duration-200 hover:scale-110 backdrop-blur-sm border border-white/20 touch-target nav-button-left"
                    aria-label="Previous image"
                  >
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M15 19l-7-7 7-7"
                      />
                    </svg>
                  </button>

                  {/* Next Button */}
                  <button
                    onClick={() => navigateImage("next")}
                    className="absolute top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-3 rounded-full transition-all duration-200 hover:scale-110 backdrop-blur-sm border border-white/20 touch-target nav-button-right"
                    aria-label="Next image"
                  >
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </button>
                </>
              )}
            </div>

            {/* Bottom Controls with iOS Safe Area */}
            <div className="p-4 bg-black/50 backdrop-blur-sm rounded-b-xl ios-safe-bottom">
              {/* Image Thumbnails */}
              {imagePreview.images.length > 1 && (
                <div className="flex space-x-2 sm:space-x-3 overflow-x-auto pb-2 mb-3">
                  {imagePreview.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() =>
                        setImagePreview((prev) => ({
                          ...prev,
                          currentIndex: index,
                          currentImage: image,
                        }))
                      }
                      className={`flex-shrink-0 w-12 h-12 sm:w-16 sm:h-16 rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                        index === imagePreview.currentIndex
                          ? "border-white shadow-lg scale-110"
                          : "border-gray-500 hover:border-gray-300"
                      }`}
                    >
                      <img
                        src={image.url}
                        alt={`Thumbnail ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-center space-x-4">
                <button
                  onClick={() => {
                    const link = document.createElement("a");
                    link.href = imagePreview.currentImage?.url;
                    link.download = `issue-image-${
                      imagePreview.currentIndex + 1
                    }`;
                    link.click();
                  }}
                  className="flex items-center space-x-2 bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-colors touch-target"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  <span className="text-sm">Download</span>
                </button>
              </div>

              {/* Keyboard Shortcuts Info */}
              <div className="mt-3 text-center text-gray-400 text-xs">
                <span className="hidden sm:inline">
                  Use ← → arrow keys to navigate • ESC to close
                </span>
                <span className="sm:hidden">
                  Swipe to navigate • Tap outside to close
                </span>
              </div>
            </div>
          </div>

          {/* Mobile: Tap outside to close */}
          <div className="absolute inset-0 -z-10" onClick={closeImagePreview} />
        </div>
      )}
      {/* iOS Safe Area CSS Styles */}
      <style jsx>{`
        /* iOS Safe Area Support */
        .ios-safe-header {
          padding-top: max(
            1rem,
            env(safe-area-inset-top, 0px) + 0.5rem
          ) !important;
          padding-left: max(
            1rem,
            env(safe-area-inset-left, 0px) + 1rem
          ) !important;
          padding-right: max(
            1rem,
            env(safe-area-inset-right, 0px) + 1rem
          ) !important;
        }

        .ios-safe-sides {
          padding-left: max(0.5rem, env(safe-area-inset-left, 0px)) !important;
          padding-right: max(
            0.5rem,
            env(safe-area-inset-right, 0px)
          ) !important;
        }

        .ios-safe-bottom {
          padding-bottom: max(
            1rem,
            env(safe-area-inset-bottom, 0px) + 1rem
          ) !important;
          padding-left: max(
            1rem,
            env(safe-area-inset-left, 0px) + 1rem
          ) !important;
          padding-right: max(
            1rem,
            env(safe-area-inset-right, 0px) + 1rem
          ) !important;
        }

        /* Touch-friendly button sizing for iOS */
        .touch-target {
          min-width: 44px !important;
          min-height: 44px !important;
        }

        /* Navigation button positioning with safe area */
        .nav-button-left {
          left: max(1rem, env(safe-area-inset-left, 0px) + 1rem) !important;
        }

        .nav-button-right {
          right: max(1rem, env(safe-area-inset-right, 0px) + 1rem) !important;
        }

        /* Specific iPhone adjustments */
        @supports (padding: max(0px)) {
          @media screen and (max-width: 428px) and (max-height: 926px) {
            /* iPhone 16/15/14 Pro Max */
            .ios-safe-header {
              padding-top: max(
                1rem,
                env(safe-area-inset-top, 0px) + 1rem
              ) !important;
            }
          }

          @media screen and (max-width: 393px) and (max-height: 852px) {
            /* iPhone 16/15/14 Pro */
            .ios-safe-header {
              padding-top: max(
                1rem,
                env(safe-area-inset-top, 0px) + 1rem
              ) !important;
            }
          }

          @media screen and (max-width: 390px) and (max-height: 844px) {
            /* iPhone 16/15/14 */
            .ios-safe-header {
              padding-top: max(
                1rem,
                env(safe-area-inset-top, 0px) + 1rem
              ) !important;
            }
          }
        }

        /* Ensure proper z-index stacking */
        .fixed.inset-0.z-50 {
          z-index: 9999 !important;
        }

        /* Additional iOS viewport fixes */
        @supports (-webkit-touch-callout: none) {
          /* iOS Safari specific */
          .ios-safe-header {
            padding-top: max(
              1rem,
              constant(safe-area-inset-top, 0px) + 1rem
            ) !important;
            padding-top: max(
              1rem,
              env(safe-area-inset-top, 0px) + 1rem
            ) !important;
          }

          .nav-button-left {
            left: max(
              1rem,
              constant(safe-area-inset-left, 0px) + 1rem
            ) !important;
            left: max(1rem, env(safe-area-inset-left, 0px) + 1rem) !important;
          }

          .nav-button-right {
            right: max(
              1rem,
              constant(safe-area-inset-right, 0px) + 1rem
            ) !important;
            right: max(1rem, env(safe-area-inset-right, 0px) + 1rem) !important;
          }
        }

        /* Line clamp utility */
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
};

export default IssueFeed;
