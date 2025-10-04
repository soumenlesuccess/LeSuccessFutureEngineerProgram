import React, { useEffect, useState } from 'react';

/**
 * Animated Progress Bar component with red theme
 * Props:
 * - progress: number (0-100)
 * - height: 'sm', 'md', 'lg'
 * - showLabel: boolean
 * - animated: boolean
 * - className: additional classes
 */
const ProgressBar = ({ 
  progress = 0, 
  height = 'md', 
  showLabel = true, 
  animated = true,
  className = '' 
}) => {
  const [animatedProgress, setAnimatedProgress] = useState(0);
  
  useEffect(() => {
    if (animated) {
      const timer = setTimeout(() => {
        setAnimatedProgress(progress);
      }, 100);
      return () => clearTimeout(timer);
    } else {
      setAnimatedProgress(progress);
    }
  }, [progress, animated]);
  
  const heights = {
    sm: "h-2",
    md: "h-3",
    lg: "h-4"
  };
  
  const clampedProgress = Math.max(0, Math.min(100, animatedProgress));
  
  return (
    <div className={`w-full ${className}`}>
      <div className={`bg-gray-200 rounded-full overflow-hidden ${heights[height]}`}>
        <div 
          className="bg-primary-600 h-full rounded-full transition-all duration-1000 ease-out"
          style={{ width: `${clampedProgress}%` }}
        />
      </div>
      {showLabel && (
        <div className="flex justify-between items-center mt-1">
          <span className="text-sm text-gray-600">Progress</span>
          <span className="text-sm font-medium text-primary-600">{Math.round(clampedProgress)}%</span>
        </div>
      )}
    </div>
  );
};

export default ProgressBar;