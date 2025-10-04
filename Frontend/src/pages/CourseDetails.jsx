import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, BookOpen, CheckCircle, Lock, Play, Award, Users, Video, Star } from 'lucide-react';
import Card from '../components/Card';
import ProgressBar from '../components/ProgressBar';
import Button from '../components/Button';
import { useEffect } from 'react';
import { initiatePayment } from "../utils/payment";

/**
 * Course Details Page Component
 */
const CourseDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [enrolling, setEnrolling] = useState(false);

  // Added missing state for payment processing ID
  const [processingCourseId, setProcessingCourseId] = useState(null);

  const [course, setCourse] = useState(null);

  useEffect(() => {
    const load = async () => {
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      try {
        const res = await fetch(`${baseUrl}/api/courses/${id}/with-progress`, { credentials: 'include' });
        if (res.status === 403) {
          // Not enrolled: load basic details instead
          const basicRes = await fetch(`${baseUrl}/api/courses/${id}`);
          const basicJson = await basicRes.json();
          setCourse(basicJson?.data ? { ...basicJson.data, enrolled: false } : null);
          return;
        }
        const json = await res.json();
        setCourse(json?.data ? { ...json.data, enrolled: true } : null);
      } catch (_) {
        setCourse(null);
      }
    };
    load();
  }, [id]);

  if (!course) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-lg font-medium text-gray-600 mb-6">Loading course details...</p>
          <Button onClick={() => navigate('/courses')} variant="outline">
            Back to Courses
          </Button>
        </div>
      </div>
    );
  }

  // Handle enrollment
  const handleEnroll = () => {
    initiatePayment(course, setEnrolling, setProcessingCourseId);
  };

  // Handle lesson click -- navigate to learning page lesson start
  const handleLessonClick = (lesson, lessonIndex) => {
    if (!lesson.unlocked) return;
    if (!course?.enrolled) { alert('Please enroll to access the content.'); return; }

    // Navigate to specific lesson in learning page
    navigate(`/course/${course.id}/learn?lesson=${lessonIndex}`);
  };

  // Get status color
  const getStatusColor = () => {
    switch (course.status) {
      case 'completed':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'in-progress':
        return 'text-primary-600 bg-primary-50 border-primary-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusLabel = () => {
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

  const completedLessons = course.lessons.filter(lesson => lesson.completed).length;
  const totalLessons = course.lessons.length;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Back Button */}
        <Button
          onClick={() => navigate('/courses')}
          variant="outline"
          size="sm"
          className="flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Coures
        </Button>

        {/* Course Header */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Hero Section */}
            <Card className="p-0 overflow-hidden">
              <div className="relative">
                <img
                  src={course.thumbnail}
                  alt={course.title}
                  className="w-full h-64 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute top-4 right-4">
                  <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor()}`}>
                    {course.status === 'completed' && <CheckCircle className="w-4 h-4" />}
                    {course.status === 'in-progress' && <Play className="w-4 h-4" />}
                    {getStatusLabel()}
                  </span>
                </div>
                <div className="absolute bottom-4 left-4 text-white">
                  <h1 className="text-2xl font-bold mb-2">{course.title}</h1>
                  <div className="flex items-center gap-4 text-white/80">
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span className="text-sm">{course.duration}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <BookOpen className="w-4 h-4" />
                      <span className="text-sm">{course.lessons.length} lessons</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* Course Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="text-center">
                <BookOpen className="w-8 h-8 text-primary-600 mx-auto mb-3" />
                <h3 className="text-2xl font-bold text-gray-900">{totalLessons}</h3>
                <p className="text-gray-600">Total Lessons</p>
              </Card>

              <Card className="text-center">
                <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-3" />
                <h3 className="text-2xl font-bold text-gray-900">{completedLessons}</h3>
                <p className="text-gray-600">Completed</p>
              </Card>

              <Card className="text-center">
                <Award className="w-8 h-8 text-orange-600 mx-auto mb-3" />
                <h3 className="text-2xl font-bold text-gray-900">{Math.round(course.progress || 0)}</h3>
                <p className="text-gray-600">% Complete</p>
              </Card>
            </div>

            {/* Course Description */}
            <Card>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">About This Course</h2>
              <p className="text-gray-600 leading-relaxed mb-6">{course.description}</p>

              {/* Tags */}
              <div className="flex flex-wrap gap-2">
                {course.tags.map(tag => (
                  <span key={tag} className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-sm font-medium">
                    {tag}
                  </span>
                ))}
              </div>
            </Card>

            {/* Progress */}
            {course.progress > 0 && (
              <Card>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Progress</h3>
                <ProgressBar progress={course.progress} height="lg" animated />
                <p className="text-gray-600 mt-2">
                  You've completed {completedLessons} of {totalLessons} lessons
                </p>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Enrollment Card */}
            <Card>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Get Started</h3>

              {course.status === 'not-started' ? (
                <Button
                  onClick={handleEnroll}
                  disabled={enrolling}
                  className="w-full mb-4 bg-primary-600 hover:bg-primary-700"
                  size="lg"
                >
                  {enrolling ? 'Enrolling...' : 'Enroll Now'}
                </Button>
              ) : (
                <Button
                  onClick={() => navigate(`/course/${course.id}/learn`)}
                  className="w-full mb-4 bg-primary-600 hover:bg-primary-700"
                  size="lg"
                >
                  <Play className="w-4 h-4 mr-2" />
                  {course.status === 'completed' ? 'Review Course' : 'Continue Learning'}
                </Button>
              )}

              {/* Enter Live Classroom Button */}
              <Button
                onClick={() => navigate(`/course/${course.id}/live`)}
                variant="outline"
                className="w-full mb-4"
                size="lg"
              >
                <Video className="w-4 h-4 mr-2" />
                Enter Live Classroom
              </Button>

              <div className="border-t border-gray-200 pt-4">
                <h4 className="font-medium text-gray-900 mb-3">What's included:</h4>
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span>Lifetime access</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-green-600" />
                    <span>Certificate of completion</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-green-600" />
                    <span>Self-paced learning</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Video className="w-4 h-4 text-green-600" />
                    <span>Live classroom access</span>
                  </div>
                </div>
              </div>
            </Card>

            {/* Course Stats */}
            <Card>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Course Info</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Clock className="w-4 h-4" />
                    <span className="text-sm">Duration</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">{course.duration}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gray-600">
                    <BookOpen className="w-4 h-4" />
                    <span className="text-sm">Lessons</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">{course.lessons.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Users className="w-4 h-4" />
                    <span className="text-sm">Level</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">Beginner</span>
                </div>
              </div>
            </Card>

            {/* Syllabus */}
            <Card>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Course Syllabus</h3>
              <div className="space-y-3">
                {course.syllabus.map((item, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-primary-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-medium text-primary-600">{index + 1}</span>
                    </div>
                    <span className="text-sm text-gray-600 leading-relaxed">{item}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>

        {/* Lessons */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Course Lessons</h2>
            <div className="text-sm text-gray-600">
              {completedLessons} of {totalLessons} completed
            </div>
          </div>
          
          <div className="space-y-4">
            {course.lessons.map((lesson, index) => (
              <Card
                key={lesson.id}
                hover={lesson.unlocked}
                className={`transition-all cursor-pointer ${
                  lesson.unlocked
                    ? 'hover:shadow-lg hover:border-primary-200'
                    : 'opacity-60 cursor-not-allowed'
                }`}
                onClick={() => handleLessonClick(lesson, index)}
              >
                <div className="flex items-center gap-4">
                  <div className="flex-shrink-0">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      lesson.completed 
                        ? 'bg-green-50 text-green-600' 
                        : lesson.unlocked 
                        ? 'bg-primary-50 text-primary-600' 
                        : 'bg-gray-100 text-gray-400'
                    }`}>
                      {lesson.completed ? (
                        <CheckCircle className="w-6 h-6" />
                      ) : lesson.unlocked ? (
                        <Play className="w-6 h-6" />
                      ) : (
                        <Lock className="w-6 h-6" />
                      )}
                    </div>
                  </div>

                  <div className="flex-1">
                    <h3 className={`font-semibold text-lg ${
                      lesson.unlocked ? 'text-gray-900' : 'text-gray-500'
                    }`}>
                      Lesson {index + 1}: {lesson.title}
                    </h3>
                    <p className="text-gray-600 mt-1">
                      {lesson.completed
                        ? 'Completed - Ready for review'
                        : lesson.unlocked
                        ? 'Ready to start learning'
                        : 'Complete previous lessons to unlock'}
                    </p>
                  </div>

                  <div className="flex-shrink-0">
                    {lesson.unlocked && (
                      <Button 
                        size="sm" 
                        variant={lesson.completed ? "outline" : "solid"}
                        className={lesson.completed ? "" : "bg-primary-600 hover:bg-primary-700"}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleLessonClick(lesson, index);
                        }}
                      >
                        {lesson.completed ? 'Review' : 'Start'}
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetails;