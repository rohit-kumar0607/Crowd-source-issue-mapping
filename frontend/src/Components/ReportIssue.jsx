import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ApiService from "../services/api";
import {
  Upload,
  Camera,
  Mic,
  FileX,
  ArrowRight,
  ArrowLeft,
  MapPin,
  Clock,
  User,
  AlertCircle,
  Check,
  X,
  Play,
  Pause,
  Volume2,
} from "lucide-react";

export default function ReportIssueFlow({ user }) {
  const [step, setStep] = useState(1);
  const [issueType, setIssueType] = useState("");
  const [photo, setPhoto] = useState(null);
  const [description, setDescription] = useState("");
  const [voiceNote, setVoiceNote] = useState(null);
  const [location, setLocation] = useState(null);
  const [address, setAddress] = useState("");
  const [recording, setRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [errors, setErrors] = useState({});
  const [cameraMode, setCameraMode] = useState(false);
  const [uniqueId] = useState("CIV-" + Date.now());
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const audioRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [videoReady, setVideoReady] = useState(false);

  const issueTypes = [
    {
      id: "garbage",
      name: "Garbage Collection",
      icon: "🗑️",
      color: "from-red-500 to-red-600",
    },
    {
      id: "road",
      name: "Road Damage",
      icon: "🛣️",
      color: "from-orange-500 to-orange-600",
    },
    {
      id: "water",
      name: "Water Supply",
      icon: "💧",
      color: "from-blue-500 to-blue-600",
    },
    {
      id: "light",
      name: "Street Light",
      icon: "💡",
      color: "from-yellow-500 to-yellow-600",
    },
    {
      id: "other",
      name: "Other Issues",
      icon: "⚙️",
      color: "from-gray-500 to-gray-600",
    },
  ];

  // 📍 Fetch Location & Reverse Geocoding
  // 📍 Replace your existing useEffect for location with this:
useEffect(() => {
  if ("geolocation" in navigator) {
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { latitude, longitude } = pos.coords;
      setLocation({ latitude, longitude });
      
      try {
        // Using a CORS-friendly geocoding service
        const res = await fetch(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
        );
        const data = await res.json();
        const formattedAddress = `${data.locality || ''}, ${data.principalSubdivision || ''}, ${data.countryName || ''}`.replace(/^,\s*|,\s*$/g, '');
        setAddress(formattedAddress || "Location not resolved");
      } catch (error) {
        console.error('Geocoding error:', error);
        setAddress(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
      }
    }, (error) => {
      console.error('Geolocation error:', error);
      setAddress("Location access denied");
    });
  } else {
    setAddress("Location not supported");
  }
}, []);

  // 📸 Start Camera
  // 📸 Start Camera
const startCamera = async () => {
  setCameraMode(true); // Ensure video element is rendered
  setVideoReady(false); // Reset video ready state

  // Wait for the video element to be in the DOM
  setTimeout(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" }, // Use back camera
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play();
          setVideoReady(true);
        };
      }
    } catch (err) {
      console.error("Camera error:", err);
      // Try with front camera if back camera fails
      try {
        const fallbackStream = await navigator.mediaDevices.getUserMedia({
          video: true,
        });
        if (videoRef.current) {
          videoRef.current.srcObject = fallbackStream;
          videoRef.current.onloadedmetadata = () => {
            videoRef.current.play();
            setVideoReady(true);
          };
        }
      } catch (fallbackErr) {
        console.error("Fallback camera error:", fallbackErr);
        alert(
          "Unable to access camera. Please check permissions and try again."
        );
      }
    }
  }, 100); // Small delay to ensure video element is in DOM
};

  // 📸 Capture Photo with Overlay
 const capturePhoto = () => {
  if (!videoRef.current || !canvasRef.current) return;
  const canvas = canvasRef.current;
  const ctx = canvas.getContext("2d");

  // 🔑 Match canvas size to video stream dimensions
  canvas.width = videoRef.current.videoWidth;
  canvas.height = videoRef.current.videoHeight;

  // Draw video frame
  ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);

  // Overlay details
  ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
  ctx.fillRect(0, canvas.height - 150, canvas.width, 150);

  ctx.fillStyle = "white";
  ctx.font = "14px Arial";
  ctx.textAlign = "left";

  const now = new Date().toLocaleString();
  const locText = location
    ? `${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}`
    : address || "Fetching location...";

  const overlay = [
    `📅 ${now}`,
    `📍 ${locText}`,
    `👤 User: ${user?.name || "Anonymous"}`,
    `⚠️ Issue: ${
      issueTypes.find((type) => type.id === issueType)?.name || issueType
    }`,
    `🆔 ID: ${uniqueId}`,
  ];

  overlay.forEach((line, i) => {
    ctx.fillText(line, 15, canvas.height - 120 + i * 20);
  });

  setPhoto(canvas.toDataURL("image/png"));
  stopCamera();
  setCameraMode(false);
};


  // 📸 Stop Camera
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setCameraMode(false);
  };

  // 📸 Capture from Camera (existing method for file input)
  const handleCapture = (event) => {
    const file = event.target.files[0];
    if (file) setPhoto(URL.createObjectURL(file));
  };

  // 📂 Upload from Gallery
  const handleUpload = (event) => {
    const file = event.target.files[0];
    if (file) setPhoto(URL.createObjectURL(file));
  };

  // 🎤 Voice Recording
  const startRecording = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(chunksRef.current, { type: "audio/webm" });
        setVoiceNote(URL.createObjectURL(audioBlob));
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setRecording(true);
    } catch (error) {
      console.error("Error accessing microphone:", error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  const togglePlayback = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  // Validation
  const validateStep = (currentStep) => {
    const newErrors = {};

    if (currentStep === 3) {
      if (!description.trim()) {
        newErrors.description = "Description is required";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = (nextStep) => {
    if (validateStep(step)) {
      setStep(nextStep);
    }
  };

  // ✅ Submit Handler
  const handleSubmit =async () => {
    try{
      const reportData={
        issueType:issueType,
        description:description,
        photo:photo,
        voiceNote:voiceNote,
        location: location,
      address: address,
      user: user || { name: "rohitkumar88829", email: null }
      };
      console.log('Submitting report data:', reportData);

      //send back to api
      const response=await ApiService.CreateIssue(reportData);
      console.log('Backend response:', response);

    // Show success message with issue ID
    alert(`✅ Issue reported successfully!\nIssue ID: ${response.data._id}\nStatus: ${response.data.status}`);

    // Reset form
    setStep(1);
    setPhoto(null);
    setDescription("");
    setVoiceNote(null);
    setIssueType("");
    setErrors({});
    
    }catch (error) {
    console.error('Error submitting issue:', error);
    alert(`❌ Failed to submit issue: ${error.message}`);
  }
    
  };


  const removePhoto = () => setPhoto(null);
  const removeVoiceNote = () => setVoiceNote(null);

  // Modal for full image view
  const [showImageModal, setShowImageModal] = useState(false);

  const StepIndicator = ({ currentStep, totalSteps }) => (
    <div className="flex items-center justify-center mb-8">
      {Array.from({ length: totalSteps }, (_, i) => i + 1).map((stepNum) => (
        <React.Fragment key={stepNum}>
          <div
            className={`
            flex items-center justify-center w-10 h-10 rounded-full text-sm font-semibold transition-all duration-300
            ${
              stepNum <= currentStep
                ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg"
                : "bg-gray-200 text-gray-500"
            }
          `}
          >
            {stepNum < currentStep ? <Check size={16} /> : stepNum}
          </div>
          {stepNum < totalSteps && (
            <div
              className={`
              w-12 h-1 mx-2 rounded-full transition-all duration-300
              ${
                stepNum < currentStep
                  ? "bg-gradient-to-r from-blue-500 to-purple-600"
                  : "bg-gray-200"
              }
            `}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );

  return (
      <div className="w-full max-w-2xl bg-white/80 backdrop-blur-xl shadow-2xl rounded-3xl border border-white/50 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-700 p-6 text-white">
          <h1 className="text-2xl font-bold mb-2">Report an Issue</h1>
          <p className="text-blue-100">Help us improve your community</p>
        </div>

        <div className="p-8">
          <StepIndicator currentStep={step} totalSteps={4} />

          <AnimatePresence mode="wait">
            {/* Step 1: Select Issue Type */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
              >
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">
                    What's the issue?
                  </h2>
                  <p className="text-gray-600">
                    Select the type of problem you want to report
                  </p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {issueTypes.map((type) => (
                    <motion.button
                      key={type.id}
                      onClick={() => {
                        setIssueType(type.id);
                        setStep(2);
                      }}
                      className={`
                        group relative p-6 rounded-2xl border-2 transition-all duration-300 hover:scale-105
                        ${
                          issueType === type.id
                            ? "border-blue-500 bg-blue-50"
                            : "border-gray-200 hover:border-gray-300 bg-white hover:bg-gray-50"
                        }
                      `}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className="flex flex-col items-center text-center">
                        <div
                          className={`
                          text-4xl mb-3 p-4 rounded-full bg-gradient-to-r ${type.color} 
                          text-white shadow-lg group-hover:shadow-xl transition-shadow
                        `}
                        >
                          {type.icon}
                        </div>
                        <h3 className="font-semibold text-gray-800">
                          {type.name}
                        </h3>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Step 2: Add Evidence */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
              >
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">
                    Add Evidence
                  </h2>
                  <p className="text-gray-600">
                    Photos help us understand the issue better
                  </p>
                </div>

                <div className="flex gap-4 mb-6 flex-wrap justify-center">
                  {/* Live Camera */}
                  <button
                    onClick={startCamera}
                    className="flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                  >
                    <Camera size={20} />
                    <span className="font-medium">Take Photo</span>
                  </button>

                  {/* Gallery */}
                  <label className="cursor-pointer group">
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleUpload}
                    />
                    <div className="flex items-center gap-3 px-6 py-3 bg-white border-2 border-gray-200 text-gray-700 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 group-hover:scale-105 hover:border-gray-300">
                      <Upload size={20} />
                      <span className="font-medium">Upload Image</span>
                    </div>
                  </label>

                  {/* Skip */}
                  <button
                    className="flex items-center gap-3 px-6 py-3 bg-gray-100 text-gray-600 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 hover:scale-105 hover:bg-gray-200"
                    onClick={() => setStep(3)}
                  >
                    <FileX size={20} />
                    <span className="font-medium">Skip Photo</span>
                  </button>
                </div>

                {/* Camera Mode */}
                {cameraMode && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="relative bg-gray-900 rounded-2xl overflow-hidden shadow-2xl border-4 border-blue-500 mb-6"
                  >
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-80 object-cover bg-gray-800"
                      onLoadedData={() => setVideoReady(true)}
                      onError={(e) => console.error("Video error:", e)}
                    />
                    {!videoReady && (
                      <div className="absolute inset-0 flex items-center justify-center bg-gray-800">
                        <div className="text-white text-center">
                          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                          <p>Starting camera...</p>
                        </div>
                      </div>
                    )}
                    <canvas
                      ref={canvasRef}
                      width="640"
                      height="480"
                      className="hidden"
                    />

                    {/* Camera Controls */}
                    <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-4">
                      <button
                        onClick={capturePhoto}
                        className="p-4 bg-white text-black rounded-full shadow-lg hover:bg-gray-100 transition-colors border-4 border-blue-500"
                      >
                        <Camera size={24} />
                      </button>
                      <button
                        onClick={stopCamera}
                        className="p-4 bg-red-500 text-white rounded-full shadow-lg hover:bg-red-600 transition-colors"
                      >
                        <X size={24} />
                      </button>
                    </div>

                    {/* Location overlay during camera mode */}
                    <div className="absolute top-4 left-4 bg-black/70 text-white px-3 py-2 rounded-lg text-sm">
                      <div className="flex items-center gap-2">
                        <MapPin size={16} />
                        <span>{address || "Getting location..."}</span>
                      </div>
                    </div>

                    {/* Loading indicator */}
                    {!videoRef.current?.srcObject && (
                      <div className="absolute inset-0 flex items-center justify-center bg-gray-800">
                        <div className="text-white text-center">
                          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                          <p>Starting camera...</p>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}

                {photo && !cameraMode && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="relative bg-white rounded-2xl overflow-hidden shadow-xl border border-gray-200"
                  >
                    <div className="relative">
                      <img
                        src={photo}
                        alt="Issue preview"
                        className="w-full h-64 object-cover"
                      />
                      <button
                        onClick={removePhoto}
                        className="absolute top-4 right-4 p-2 bg-red-500 text-white rounded-full shadow-lg hover:bg-red-600 transition-colors"
                      >
                        <X size={16} />
                      </button>
                    </div>

                    <div className="p-4 bg-gradient-to-r from-gray-800 to-gray-900 text-white">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <Clock size={16} className="text-blue-300" />
                          <span>{new Date().toLocaleString()}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <User size={16} className="text-green-300" />
                          <span>{user?.name || "Anonymous"}</span>
                        </div>
                        <div className="flex items-center gap-2 col-span-2">
                          <MapPin size={16} className="text-red-300" />
                          <span className="truncate">
                            {address || "Loading location..."}
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                <div className="flex justify-between mt-8">
                  <button
                    onClick={() => setStep(1)}
                    className="flex items-center gap-2 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors"
                  >
                    <ArrowLeft size={20} />
                    Back
                  </button>
                  <button
                    onClick={() => setStep(3)}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:shadow-lg transition-all duration-300"
                  >
                    Next
                    <ArrowRight size={20} />
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 3: Description + Voice Note */}
            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
              >
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">
                    Describe the Issue
                  </h2>
                  <p className="text-gray-600">
                    Please provide details about the problem
                  </p>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      placeholder="Please describe the issue in detail..."
                      value={description}
                      onChange={(e) => {
                        setDescription(e.target.value);
                        if (errors.description) setErrors({});
                      }}
                      className={`
                        w-full p-4 border-2 rounded-xl shadow-sm transition-all duration-300
                        focus:outline-none focus:ring-4 focus:ring-blue-100
                        ${
                          errors.description
                            ? "border-red-300 focus:border-red-500"
                            : "border-gray-200 focus:border-blue-500"
                        }
                      `}
                      rows="5"
                    />
                    {errors.description && (
                      <div className="flex items-center gap-2 mt-2 text-red-600">
                        <AlertCircle size={16} />
                        <span className="text-sm">{errors.description}</span>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-4">
                      Voice Note (Optional)
                    </label>

                    <div className="flex items-center gap-4">
                      {!recording ? (
                        <button
                          onClick={startRecording}
                          className="flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                        >
                          <Mic size={20} />
                          <span className="font-medium">Record Voice</span>
                        </button>
                      ) : (
                        <button
                          onClick={stopRecording}
                          className="flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 animate-pulse"
                        >
                          <div className="w-3 h-3 bg-white rounded-full animate-pulse" />
                          <span className="font-medium">Stop Recording</span>
                        </button>
                      )}

                      {voiceNote && (
                        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-200">
                          <button
                            onClick={togglePlayback}
                            className="p-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors"
                          >
                            {isPlaying ? (
                              <Pause size={16} />
                            ) : (
                              <Play size={16} />
                            )}
                          </button>
                          <Volume2 size={16} className="text-gray-500" />
                          <span className="text-sm text-gray-600">
                            Voice note recorded
                          </span>
                          <button
                            onClick={removeVoiceNote}
                            className="p-1 text-red-500 hover:bg-red-50 rounded transition-colors"
                          >
                            <X size={16} />
                          </button>
                          <audio
                            ref={audioRef}
                            src={voiceNote}
                            onEnded={() => setIsPlaying(false)}
                            className="hidden"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex justify-between mt-8">
                  <button
                    onClick={() => setStep(2)}
                    className="flex items-center gap-2 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors"
                  >
                    <ArrowLeft size={20} />
                    Back
                  </button>
                  <button
                    onClick={() => handleNext(4)}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:shadow-lg transition-all duration-300"
                  >
                    Preview
                    <ArrowRight size={20} />
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 4: Preview */}
            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
              >
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">
                    Review Your Report
                  </h2>
                  <p className="text-gray-600">
                    Please review all details before submitting
                  </p>
                </div>

                <div className="space-y-6">
                  {/* Issue Type */}
                  <div className="p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl border border-blue-100">
                    <h3 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                      <AlertCircle className="text-blue-600" size={20} />
                      Issue Type
                    </h3>
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">
                        {issueTypes.find((type) => type.id === issueType)?.icon}
                      </span>
                      <span className="font-medium text-gray-700">
                        {issueTypes.find((type) => type.id === issueType)?.name}
                      </span>
                    </div>
                  </div>

                  {/* Photo */}
                  {photo && (
                    <div className="p-6 bg-gray-50 rounded-2xl border border-gray-200">
                      <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <Camera className="text-green-600" size={20} />
                        Photo Evidence
                      </h3>
                      <img
                        src={photo}
                        alt="Issue evidence"
                        className="w-full h-48 object-cover rounded-xl cursor-pointer hover:opacity-80 transition"
                        onClick={() => setShowImageModal(true)}
                        title="Click to view full image"
                      />
                      {/* Modal for full image view */}
                      {showImageModal && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80" onClick={() => setShowImageModal(false)}>
                          <img
                            src={photo}
                            alt="Full Issue evidence"
                            className="max-w-3xl max-h-[90vh] rounded-xl shadow-2xl border-4 border-white"
                            onClick={e => e.stopPropagation()}
                          />
                          <button
                            className="absolute top-8 right-8 text-white bg-black/60 rounded-full p-2 hover:bg-black/80 transition"
                            onClick={() => setShowImageModal(false)}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Description */}
                  <div className="p-6 bg-gray-50 rounded-2xl border border-gray-200">
                    <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                      <FileX className="text-purple-600" size={20} />
                      Description
                    </h3>
                    <p className="text-gray-700 leading-relaxed">
                      {description}
                    </p>
                  </div>

                  {/* Voice Note */}
                  {voiceNote && (
                    <div className="p-6 bg-gray-50 rounded-2xl border border-gray-200">
                      <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <Mic className="text-red-600" size={20} />
                        Voice Note
                      </h3>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={togglePlayback}
                          className="p-3 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors"
                        >
                          {isPlaying ? <Pause size={20} /> : <Play size={20} />}
                        </button>
                        <span className="text-gray-600">
                          Click to play voice note
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Location */}
                  <div className="p-6 bg-gray-50 rounded-2xl border border-gray-200">
                    <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                      <MapPin className="text-red-600" size={20} />
                      Location
                    </h3>
                    <p className="text-gray-700">
                      {address || "Location not available"}
                    </p>
                    {location && (
                      <p className="text-sm text-gray-500 mt-2">
                        Coordinates: {location.latitude.toFixed(6)},{" "}
                        {location.longitude.toFixed(6)}
                      </p>
                    )}
                  </div>

                  {/* User & Timestamp */}
                  <div className="p-6 bg-gray-50 rounded-2xl border border-gray-200">
                    <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                      <User className="text-green-600" size={20} />
                      Report Details
                    </h3>
                    <div className="space-y-2 text-gray-700">
                      <p>
                        <strong>Reporter:</strong> {user?.name || "Anonymous"}
                      </p>
                      <p>
                        <strong>Timestamp:</strong>{" "}
                        {new Date().toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between mt-8">
                  <button
                    onClick={() => setStep(3)}
                    className="flex items-center gap-2 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors"
                  >
                    <ArrowLeft size={20} />
                    Back
                  </button>
                  <button
                    onClick={handleSubmit}
                    className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 font-semibold"
                  >
                    <Check size={20} />
                    Submit Report
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    
  );
}
