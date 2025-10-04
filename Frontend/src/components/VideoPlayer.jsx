import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, CheckCircle, Lock } from 'lucide-react';

const VideoPlayer = ({ 
  video, 
  onVideoComplete, 
  onProgressUpdate,
  isUnlocked = true 
}) => {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(video.watchedDuration || 0);
  const [isMuted, setIsMuted] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [videoError, setVideoError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const progressIntervalRef = useRef(null);

  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  // Construct full video URL with better error handling
  const videoUrl = React.useMemo(() => {
    if (!video) return '';
    
    // Try different URL sources in order of preference
    if (video.storagePath?.startsWith('/uploads')) {
      return `${baseUrl}${video.storagePath}`;
    }
    if (video.url?.startsWith('/uploads')) {
      return `${baseUrl}${video.url}`;
    }
    if (video.url?.startsWith('http')) {
      return video.url;
    }
    if (video.storagePath?.startsWith('http')) {
      return video.storagePath;
    }
    
    // Fallback to any available URL
    return video.url || video.storagePath || '';
  }, [video, baseUrl]);

  useEffect(() => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    // Reset states when video changes
    setVideoError(null);
    setIsLoading(true);
    setCurrentTime(0);

    // Set initial time to last watched position
    videoElement.currentTime = video.watchedDuration || 0;

    const handleTimeUpdate = () => {
      const current = videoElement.currentTime;
      setCurrentTime(current);

      // Allow fast-forwarding: just record progress
      if (current > video.watchedDuration) {
        onProgressUpdate(video.id, current);
      }

      // Check if video is completed (98% watched to account for buffering)
      if (current >= video.duration * 0.98 && !video.completed) {
        onVideoComplete(video.id);
        setIsPlaying(false);
      }
    };

    const handleLoadedMetadata = () => {
      videoElement.currentTime = video.watchedDuration || 0;
      setIsLoading(false);
    };

    const handleLoadStart = () => {
      setIsLoading(true);
      setVideoError(null);
    };

    const handleCanPlay = () => {
      setIsLoading(false);
    };

    const handleError = (e) => {
      console.error('Video error:', e);
      setIsLoading(false);
      setVideoError('Failed to load video. Please check your connection and try again.');
    };

    const handleLoad = () => {
      setIsLoading(false);
    };

    videoElement.addEventListener('timeupdate', handleTimeUpdate);
    videoElement.addEventListener('loadedmetadata', handleLoadedMetadata);
    videoElement.addEventListener('loadstart', handleLoadStart);
    videoElement.addEventListener('canplay', handleCanPlay);
    videoElement.addEventListener('error', handleError);
    videoElement.addEventListener('load', handleLoad);

    return () => {
      videoElement.removeEventListener('timeupdate', handleTimeUpdate);
      videoElement.removeEventListener('loadedmetadata', handleLoadedMetadata);
      videoElement.removeEventListener('loadstart', handleLoadStart);
      videoElement.removeEventListener('canplay', handleCanPlay);
      videoElement.removeEventListener('error', handleError);
      videoElement.removeEventListener('load', handleLoad);
    };
  }, [video, onVideoComplete, onProgressUpdate]);

  const togglePlay = () => {
    if (!isUnlocked) return;

    const videoElement = videoRef.current;
    if (!videoElement) return;

    if (isPlaying) {
      videoElement.pause();
    } else {
      videoElement.play();
      setHasStarted(true);
    }
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    videoElement.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const progressPercentage = (currentTime / video.duration) * 100;
  const watchedPercentage = (video.watchedDuration / video.duration) * 100;

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      {/* Video Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">{video.title}</h3>
          <div className="flex items-center gap-2">
            {video.completed ? (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                <CheckCircle className="w-4 h-4" />
                Completed
              </span>
            ) : isUnlocked ? (
              <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                In Progress
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-sm">
                <Lock className="w-4 h-4" />
                Locked
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Video Player */}
      <div className="relative bg-black">
        {!isUnlocked && (
          <div className="absolute inset-0 bg-black/80 z-20 flex items-center justify-center">
            <div className="text-center text-white">
              <Lock className="w-16 h-16 mx-auto mb-4 opacity-60" />
              <p className="text-lg font-medium">Complete previous videos to unlock</p>
            </div>
          </div>
        )}

        <video
          ref={videoRef}
          className="w-full h-64 md:h-96"
          poster={video.thumbnail || undefined}
          controls
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onContextMenu={(e) => e.preventDefault()} // Disable right-click
          controlsList="nodownload noremoteplayback" // Allow seek/forward
          disablePictureInPicture
          preload="metadata"
        >
          <source src={videoUrl} type="video/mp4" />
          <source src={videoUrl} type="video/webm" />
          <source src={videoUrl} type="video/ogg" />
          Your browser does not support the video tag.
        </video>

        {/* Loading overlay */}
        {isLoading && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10">
            <div className="text-center text-white">
              <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
              <p className="text-sm">Loading video...</p>
            </div>
          </div>
        )}

        {/* Error overlay */}
        {videoError && (
          <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-10">
            <div className="text-center text-white p-4">
              <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <p className="text-lg font-medium mb-2">Video Error</p>
              <p className="text-sm text-gray-300 mb-4">{videoError}</p>
              <button
                onClick={() => {
                  setVideoError(null);
                  setIsLoading(true);
                  if (videoRef.current) {
                    videoRef.current.load();
                  }
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded text-sm font-medium transition-colors"
              >
                Retry
              </button>
            </div>
          </div>
        )}
        {/* Using native controls; custom overlay removed to allow full seek/forward */}
      </div>

      {/* Video Info */}
      <div className="p-4">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>Duration: {formatTime(video.duration)}</span>
          <span>
            Progress: {Math.round((video.watchedDuration / video.duration) * 100)}%
          </span>
        </div>

        {/* Debug info - remove in production */}
        {process.env.NODE_ENV === 'development' && (
          <div className="mt-2 p-2 bg-gray-100 rounded text-xs text-gray-600">
            <div><strong>Video URL:</strong> {videoUrl}</div>
            <div><strong>Storage Path:</strong> {video.storagePath}</div>
            <div><strong>Video ID:</strong> {video.id}</div>
          </div>
        )}

        {/* Anti-skip Warning */}
        {hasStarted && !video.completed && (
          <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-amber-800 text-sm">
              ⚠️ This video cannot be fast-forwarded. Watch completely to mark as completed and unlock the next video.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoPlayer;
