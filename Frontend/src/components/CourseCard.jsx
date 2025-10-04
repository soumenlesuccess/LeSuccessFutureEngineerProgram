import React from 'react';
import { useNavigate } from 'react-router-dom'; // ← Add this import
import { 
  Lock, 
  Clock, 
  CheckCircle, 
  PlayCircle, 
  Users, 
  Star,
  BookOpen,
  Award,
  Eye
} from 'lucide-react';
import Card from './Card';
import ProgressBar from './ProgressBar';
import Button from './Button';

/**
 * Enhanced Course Card component with content masking
 * Props:
 * - course: course object
 * - isUnlocked: boolean
 * - onEnroll: enroll handler
 * - onViewDetails: view details handler
 * - onStartCourse: start course handler (optional)
 * - loading: boolean for loading state
 */
const CourseCard = ({ 
  course, 
  isUnlocked = true, 
  onEnroll, 
  onViewDetails,
  onStartCourse,
  loading = false 
}) => {
  const navigate = useNavigate(); // ← Add navigation hook

  // Loading state
  if (loading) {
    return (
      <Card className="animate-pulse">
        <div className="h-48 bg-gray-200 rounded-lg mb-4"></div>
        <div className="space-y-3">
          <div className="h-6 bg-gray-200 rounded w-3/4"></div>
          <div className="h-4 bg-gray-200 rounded w-full"></div>
          <div className="h-4 bg-gray-200 rounded w-2/3"></div>
          <div className="flex gap-2">
            <div className="h-8 bg-gray-200 rounded flex-1"></div>
            <div className="h-8 bg-gray-200 rounded flex-1"></div>
          </div>
        </div>
      </Card>
    );
  }
  
  // Status icons and colors
  const getStatusIcon = () => {
    if (!isUnlocked) {
      return <Lock className="w-4 h-4 text-gray-500" />;
    }
    
    switch (course.status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'in-progress':
        return <PlayCircle className="w-4 h-4 text-blue-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };
  
  const getStatusColor = () => {
    if (!isUnlocked) {
      return 'text-gray-600 bg-gray-100 border-gray-300';
    }
    
    switch (course.status) {
      case 'completed':
        return 'text-green-700 bg-green-100 border-green-200';
      case 'in-progress':
        return 'text-blue-700 bg-blue-100 border-blue-200';
      default:
        return 'text-gray-700 bg-gray-100 border-gray-200';
    }
  };
  
  const getStatusLabel = () => {
    if (!isUnlocked) {
      return 'Locked';
    }
    
    switch (course.status) {
      case 'completed':
        return 'Completed';
      case 'in-progress':
        return 'In Progress';
      case 'not-started':
        return 'Not Started';
      default:
        return 'Available';
    }
  };

  // Get difficulty color
  const getDifficultyColor = (difficulty) => {
    switch (difficulty?.toLowerCase()) {
      case 'beginner':
        return 'text-green-600 bg-green-50';
      case 'intermediate':
        return 'text-yellow-600 bg-yellow-50';
      case 'advanced':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  // Handle navigation to learning page
  const handleStartCourse = (courseId) => {
    navigate(`/course/${courseId}/learn`);
  };
  
  return (
    <Card 
      hover={isUnlocked} 
      className={`group relative transition-all duration-300 ${
        isUnlocked 
          ? 'hover:scale-[1.02] hover:shadow-lg cursor-pointer' 
          : 'opacity-90'
      }`}
    >
      {/* Lock Notification Banner - Only shown when locked */}
      {!isUnlocked && (
        <div className="absolute top-3 left-3 right-3 z-10">
          <div className="bg-amber-100 border border-amber-300 text-amber-800 px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm">
            <Lock className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">Complete previous courses to unlock</span>
          </div>
        </div>
      )}

      {/* Course Thumbnail */}
      <div className={`relative overflow-hidden rounded-lg mb-4 ${!isUnlocked ? 'mt-16' : ''}`}>
        <img 
          src={course.thumbnail || '/api/placeholder/400/200'} 
          alt={course.title}
          className={`w-full h-48 object-cover transition-transform duration-300 ${
            isUnlocked ? 'group-hover:scale-110' : 'scale-100'
          } ${!isUnlocked ? 'opacity-75' : ''}`}
          loading="lazy"
        />
        
        {/* Status Badge */}
        <div className="absolute top-3 right-3">
          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor()}`}>
            {getStatusIcon()}
            {getStatusLabel()}
          </span>
        </div>

        {/* Difficulty Badge */}
        {course.difficulty && (
          <div className="absolute top-3 left-3">
            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(course.difficulty)} ${!isUnlocked ? 'opacity-75' : ''}`}>
              <Award className="w-3 h-3" />
              {course.difficulty}
            </span>
          </div>
        )}

        {/* Progress Overlay for In-Progress Courses */}
        {course.status === 'in-progress' && course.progress > 0 && isUnlocked && (
          <div className="absolute bottom-0 left-0 right-0 bg-black/50 backdrop-blur-sm">
            <div className="p-2">
              <ProgressBar 
                progress={course.progress} 
                height="xs" 
                showLabel={true}
                className="text-white"
              />
            </div>
          </div>
        )}
      </div>
      
      {/* Course Info - Always shows real data */}
      <div className="space-y-3">
        <div className="space-y-2">
          <h3 className={`text-lg font-semibold line-clamp-2 transition-colors ${
            isUnlocked 
              ? 'text-gray-900 group-hover:text-blue-600' 
              : 'text-gray-700'
          }`}>
            {course.title}
          </h3>
          
          <p className={`text-sm line-clamp-2 ${
            isUnlocked ? 'text-gray-600' : 'text-gray-500'
          }`}>
            {course.description}
          </p>
        </div>
        
        {/* Course Meta Info */}
        <div className={`flex items-center justify-between text-sm ${
          isUnlocked ? 'text-gray-500' : 'text-gray-400'
        }`}>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {course.duration}
            </div>
            
            {/* Show lessons count from course.lessons array */}
            {course.lessons && course.lessons.length > 0 && (
              <div className="flex items-center gap-1">
                <BookOpen className="w-4 h-4" />
                {course.lessons.length} lessons
              </div>
            )}
          </div>

          {course.enrollmentCount && (
            <div className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              {course.enrollmentCount}
            </div>
          )}
        </div>

        {/* Rating */}
        {course.rating && (
          <div className="flex items-center gap-1">
            <Star className={`w-4 h-4 fill-yellow-400 text-yellow-400 ${!isUnlocked ? 'opacity-75' : ''}`} />
            <span className={`text-sm font-medium ${
              isUnlocked ? 'text-gray-700' : 'text-gray-500'
            }`}>
              {course.rating}
            </span>
            {course.reviewCount && (
              <span className={`text-sm ${
                isUnlocked ? 'text-gray-500' : 'text-gray-400'
              }`}>
                ({course.reviewCount} reviews)
              </span>
            )}
          </div>
        )}
        
        {/* Tags - Always visible with real data */}
        {course.tags && course.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {course.tags.slice(0, 3).map(tag => (
              <span 
                key={tag} 
                className={`px-2 py-1 text-xs rounded-full ${
                  isUnlocked 
                    ? 'bg-gray-100 text-gray-600' 
                    : 'bg-gray-50 text-gray-500 opacity-75'
                }`}
              >
                {tag}
              </span>
            ))}
            {course.tags.length > 3 && (
              <span className={`px-2 py-1 text-xs rounded-full ${
                isUnlocked 
                  ? 'bg-gray-100 text-gray-500' 
                  : 'bg-gray-50 text-gray-400 opacity-75'
              }`}>
                +{course.tags.length - 3} more
              </span>
            )}
          </div>
        )}
        
        {/* Progress Bar (only for started courses, not in overlay) */}
        {course.progress > 0 && course.status !== 'in-progress' && isUnlocked && (
          <ProgressBar 
            progress={course.progress} 
            height="sm" 
            showLabel={true}
          />
        )}
        
        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          {isUnlocked ? (
            <>
              <Button 
                onClick={() => onViewDetails?.(course.id)}
                variant="outline"
                size="sm"
                className="flex-1"
                disabled={loading}
              >
                View Details
              </Button>
              
              {course.status === 'not-started' ? (
                course.isEnrolled ? (
                  <Button 
                    onClick={() => handleStartCourse(course.id)}
                    size="sm"
                    className="flex-1"
                    disabled={loading}
                  >
                    <PlayCircle className="w-4 h-4 mr-1" />
                    Start Course
                  </Button>
                ) : (
                  <Button 
                    onClick={() => onEnroll?.(course.id)}
                    size="sm"
                    className="flex-1"
                    disabled={loading}
                  >
                    Enroll Now
                  </Button>
                )
              ) : course.status === 'completed' ? (
                <Button 
                  onClick={() => handleStartCourse(course.id)} // ← Navigate to learning page
                  size="sm"
                  className="flex-1"
                  variant="secondary"
                  disabled={loading}
                >
                  <PlayCircle className="w-4 h-4 mr-1" />
                  Review
                </Button>
              ) : (
                <Button 
                  onClick={() => handleStartCourse(course.id)} // ← Navigate to learning page
                  size="sm"
                  className="flex-1"
                  disabled={loading || !course.isEnrolled}
                >
                  <PlayCircle className="w-4 h-4 mr-1" />
                  {course.isEnrolled ? (course.status === 'in-progress' ? 'Continue' : 'Start Course') : 'Enroll to Start'}
                </Button>
              )}
            </>
          ) : (
            <>
              <Button 
                onClick={() => onViewDetails?.(course.id)}
                variant="outline"
                size="sm"
                className="flex-1"
                disabled={false} // Allow viewing details even when locked
              >
                <Eye className="w-4 h-4 mr-1" />
                Preview
              </Button>
              
              <Button 
                size="sm"
                className="flex-1 opacity-50 cursor-not-allowed bg-gray-300 text-gray-500 hover:bg-gray-300"
                disabled={true}
              >
                <Lock className="w-4 h-4 mr-1" />
                Locked
              </Button>
            </>
          )}
        </div>
      </div>
    </Card>
  );
};

export default CourseCard;
