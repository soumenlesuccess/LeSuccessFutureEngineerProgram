import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Award, Eye, Download, TrendingUp, Star, ChevronRight, BookOpen, Clock, Play, Lock, CheckCircle, Users } from 'lucide-react';
import Switch from '../components/Switch';
import FilterBar from '../components/FilterBar';
import CourseCard from '../components/CourseCard';
import Button from '../components/Button';
import Card from '../components/Card';
import ProgressBar from '../components/ProgressBar';
import { initiatePayment } from '../utils/payment';
import { authState } from '../data/dummyUser';

/**
 * Enhanced Courses Page Component - View All Phases, Enroll Sequentially
 */
const Courses = () => {
  const navigate = useNavigate();
  const user = authState.user;

  const allPhases = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  const [selectedPhase, setSelectedPhase] = useState(1);
  const [searchValue, setSearchValue] = useState('');
  const [filterValue, setFilterValue] = useState('all');
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [loading, setLoading] = useState(false);

  const phaseOptions = allPhases.map(phase => ({
    value: phase,
    label: `Phase ${phase}`
  }));

  const filterOptions = [
    { value: 'all', label: 'All Courses' },
    { value: 'available', label: 'Available to Enroll' },
    { value: 'in-progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' },
    { value: 'preview', label: 'Preview Only' }
  ];

  const getCurrentUserPhase = user => {
    const completedCount = user?.completedCourses?.length || 0;
    return Math.min(completedCount + 1, allPhases.length);
  };

    const load = async () => {
      setLoading(true);
      try {
        const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
        const res = await fetch(
          `${baseUrl}/api/courses/with-status?phase=${selectedPhase}`,
          { credentials: 'include' }
        );
        const json = await res.json();
      let courses = json?.data || [];
      // Fallback to basic courses endpoint if none returned (e.g., auth/session/state issues)
      if (!Array.isArray(courses) || courses.length === 0) {
        const resBasic = await fetch(`${baseUrl}/api/courses?phase=${selectedPhase}`);
        const jsonBasic = await resBasic.json();
        courses = jsonBasic?.data || [];
      }
      // Apply client-side filters
      const q = (searchValue || '').toLowerCase();
      let filtered = courses.filter(c => {
        if (!q) return true;
        const hay = `${c.title || ''} ${c.description || ''}`.toLowerCase();
        return hay.includes(q);
      });

      if (filterValue === 'available') {
        filtered = filtered.filter(c => c.unlocked && !c.enrolled);
      } else if (filterValue === 'in-progress') {
        filtered = filtered.filter(c => c.status === 'in-progress');
      } else if (filterValue === 'completed') {
        filtered = filtered.filter(c => c.status === 'completed');
      } else if (filterValue === 'preview') {
        filtered = filtered.filter(c => !c.unlocked);
      }

      setFilteredCourses(filtered);
      } catch (error) {
        console.error('Error filtering courses:', error);
        setFilteredCourses([]);
      } finally {
        setLoading(false);
      }
    };

  useEffect(() => {
    load();
  }, [selectedPhase, searchValue, filterValue]);

  useEffect(() => {
    const onFocus = () => { load(); };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);

  const handlePhaseChange = phase => {
    setSelectedPhase(phase);
  };

  const [payLoading, setPayLoading] = useState(false);
  const [processingId, setProcessingId] = useState(null);

  const handleEnrollLesson = async (course, lesson) => {
    if (!lesson.unlocked) {
      alert('Please complete the previous subcourse to unlock this one.');
      return;
    }
    await initiatePayment(
      {
        id: course.id,
        title: `${course.title} – ${lesson.title}`,
        price: lesson.price || course.price || 39.99,
      },
      setPayLoading,
      setProcessingId,
      { lessonId: lesson.id, lessonTitle: lesson.title }
    );
  };

  const handleDownloadCertificate = () => {};

  const handleViewDetails = courseId => {
    navigate(`/course/${courseId}`);
  };

  const handleReset = () => {
    setSearchValue('');
    setFilterValue('all');
  };

  const handleDownloadBrochure = () => {
    const link = document.createElement('a');
    link.href = '/brochure.pdf';
    link.download = 'Course-Brochure.pdf';
    link.click();
  };

  const statusCounts = React.useMemo(
    () =>
      filteredCourses.reduce((acc, course) => {
        acc[course.userStatus] = (acc[course.userStatus] || 0) + 1;
        return acc;
      }, {}),
    [filteredCourses]
  );

  const currentUserPhase = getCurrentUserPhase(user);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-primary-50/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Enhanced Header Section */}
        <div className="relative overflow-hidden bg-gradient-to-r from-primary-600 via-primary-700 to-red-400 rounded-2xl shadow-xl">
          <div className="absolute inset-0 bg-gradient-to-r from-black/20 to-transparent"></div>
          <div className="relative p-8 text-white">
            <div className="flex items-center justify-between">
              <div className="space-y-3">
        <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                    <BookOpen className="w-6 h-6 text-white" />
                  </div>
                  <h1 className="text-4xl font-bold">Course Catalog</h1>
                </div>
                <p className="text-primary-100 text-lg max-w-md">
                  Explore our comprehensive learning phases and advance your skills with expert-led courses
                </p>
              </div>
              <Button
                onClick={handleDownloadBrochure}
                className="bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 border border-white/20 transition-all duration-300 hover:scale-105"
              >
                <Download className="w-4 h-4 mr-2" />
                Download Brochure
              </Button>
            </div>
          </div>
        </div>
  
        {/* Enhanced User Progress Overview */}
        <Card className="bg-gradient-to-br from-white to-primary-50/50 border-primary-100/50 shadow-lg hover:shadow-xl transition-all duration-300">
          <div className="flex items-center gap-6 mb-6">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center shadow-lg">
              <TrendingUp className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Your Learning Journey</h2>
              <p className="text-gray-600 text-lg">Currently in Phase {currentUserPhase} • Keep up the great work!</p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-700">Progress</span>
              <span className="text-sm font-bold text-primary-600">{Math.round((currentUserPhase / allPhases.length) * 100)}%</span>
            </div>
            <div className="w-full bg-gray-200/50 rounded-full h-4 shadow-inner">
              <div 
                className="bg-gradient-to-r from-primary-500 to-primary-600 h-4 rounded-full transition-all duration-700 ease-out shadow-sm relative overflow-hidden"
                style={{ width: `${(currentUserPhase / allPhases.length) * 100}%` }}
              >
                <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
              </div>
            </div>
            <p className="text-sm text-gray-600">
              <span className="font-semibold text-primary-600">{currentUserPhase}</span> of {allPhases.length} phases unlocked
            </p>
          </div>
        </Card>
  
        {/* Enhanced Phase Selection */}
        <Card className="border-primary-100/50 shadow-lg">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-2 h-10 bg-gradient-to-b from-primary-500 to-primary-600 rounded-full shadow-sm"></div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Select Learning Phase</h2>
              <p className="text-gray-600">Choose your current learning level</p>
            </div>
        </div>
        <Switch
          options={phaseOptions}
          value={selectedPhase}
          onChange={handlePhaseChange}
          disabled={[]}
            className="w-full mb-6"
          />
          <div className="bg-gradient-to-r from-primary-50 to-blue-50 border border-primary-100/50 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                <Award className="w-5 h-5 text-primary-600" />
              </div>
              <span className="text-primary-800 font-semibold text-lg">
                Current Phase: Phase {currentUserPhase}
              </span>
            </div>
      </div>
        </Card>

        {/* Enhanced Quick Stats */}


        {/* Enhanced Courses Grid */}
        <Card className="border-primary-100/50 shadow-lg bg-gradient-to-br from-white to-gray-50/50">
        {loading ? (
            <div className="text-center py-20">
              <div className="relative">
                <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary-200 border-t-primary-600 mx-auto mb-6"></div>
                <div className="absolute inset-0 rounded-full border-4 border-primary-100 mx-auto"></div>
              </div>
              <p className="text-xl font-medium text-gray-700">Loading amazing courses...</p>
              <p className="text-gray-500 mt-2">Preparing your personalized learning experience</p>
            </div>
        ) : filteredCourses.length > 0 ? (
          <>
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                  <div className="w-3 h-8 bg-gradient-to-b from-primary-500 to-primary-600 rounded-full"></div>
                  <h3 className="text-3xl font-bold text-gray-900">Phase {selectedPhase} Courses</h3>
                </div>
                <div className="bg-primary-50 px-4 py-2 rounded-full">
                  <span className="text-primary-700 font-medium">
                    {filteredCourses.length} course{filteredCourses.length !== 1 ? 's' : ''} available
                  </span>
                </div>
              </div>
              
            {filteredCourses.map(course => (
                <div key={course.id} className="space-y-8 mb-12">
                  {/* Enhanced Course Header */}
                <div className="bg-gradient-to-r from-gray-50 to-primary-50/30 rounded-2xl p-6 border border-primary-100/50">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center shadow-lg">
                        <BookOpen className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-gray-900">{course.title}</h3>
                        <p className="text-gray-600 text-lg leading-relaxed mt-2">{course.description}</p>
                      </div>
                    </div>
                  {(course.liveClassUrl || course.assessmentUrl) && (
                    <div className="flex flex-wrap items-center gap-3 mt-2">
                      {course.liveClassUrl && (
                        <Button
                          variant="outline"
                          onClick={() => window.open(course.liveClassUrl, '_blank')}
                          className="bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100"
                        >
                          Enter Live Class
                        </Button>
                      )}
                      {course.assessmentUrl && (
                        <Button
                          variant="outline"
                          onClick={() => window.open(course.assessmentUrl, '_blank')}
                          className="bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100"
                        >
                          Open Classroom (Assessment)
                        </Button>
                      )}
                    </div>
                  )}
                  </div>
                  
                  {/* Enhanced Lessons Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {(course.lessons || []).map((lesson) => (
                      <Card 
                        key={lesson.id} 
                        hover={lesson.unlocked}
                        className={`transition-all duration-300 ${
                          lesson.unlocked 
                            ? 'cursor-pointer hover:shadow-xl hover:-translate-y-1 hover:border-primary-200 bg-gradient-to-br from-white to-gray-50/30' 
                            : 'opacity-60 bg-gradient-to-br from-gray-50 to-gray-100/50'
                        } border-l-4 ${
                          lesson.completed 
                            ? 'border-l-green-500' 
                            : lesson.enrolled 
                            ? 'border-l-blue-500'
                            : lesson.unlocked 
                            ? 'border-l-primary-500' 
                            : 'border-l-gray-300'
                        }`}
                      >
                        <div className="flex items-start gap-4 mb-6">
                          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg transition-transform duration-300 hover:scale-110 ${
                            lesson.completed 
                              ? 'bg-gradient-to-br from-green-500 to-green-600 text-white' 
                              : lesson.enrolled 
                              ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white'
                              : lesson.unlocked 
                              ? 'bg-gradient-to-br from-primary-500 to-primary-600 text-white' 
                              : 'bg-gradient-to-br from-gray-400 to-gray-500 text-white'
                          }`}>
                            {lesson.completed ? (
                              <CheckCircle className="w-7 h-7" />
                            ) : lesson.enrolled ? (
                              <Play className="w-7 h-7" />
                            ) : lesson.unlocked ? (
                              <BookOpen className="w-7 h-7" />
                            ) : (
                              <Lock className="w-7 h-7" />
                            )}
                          </div>
                          
                          <div className="flex-1 space-y-3">
                            <h4 className="font-bold text-gray-900 text-lg">{lesson.title}</h4>
                            <div className="flex items-center gap-6 text-sm text-gray-600">
                              <div className="flex items-center gap-2 bg-blue-50 px-3 py-1 rounded-full">
                                <Play className="w-4 h-4 text-blue-600" />
                                <span className="font-medium text-blue-700">{(lesson.videos||[]).length} videos</span>
                              </div>
                              <div className="flex items-center gap-2 bg-orange-50 px-3 py-1 rounded-full">
                                <Clock className="w-4 h-4 text-orange-600" />
                                <span className="font-medium text-orange-700">2-3 hours</span>
                              </div>
                            </div>
                            
                            {!lesson.unlocked && (
                              <div className="inline-flex items-center gap-2 text-xs font-medium text-orange-600 bg-orange-50 px-3 py-2 rounded-full border border-orange-200">
                                <Lock className="w-3 h-3" />
                                Complete previous lesson to unlock
                              </div>
                            )}
                            
                            {lesson.enrolled && lesson.progress > 0 && (
                              <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                  <span className="text-gray-600 font-medium">Progress</span>
                                  <span className="text-primary-600 font-bold">{lesson.progress}%</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2 shadow-inner">
                                  <div 
                                    className="bg-gradient-to-r from-primary-500 to-primary-600 h-2 rounded-full transition-all duration-500"
                                    style={{ width: `${lesson.progress}%` }}
                                  ></div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate(`/course/${course.id}/lesson/${lesson.id}`)}
                            className="flex-1 hover:bg-gray-50 border-gray-200 hover:border-gray-300 transition-all duration-200"
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            View Details
                          </Button>
                          
                          {lesson.enrolled ? (
                            <Button
                              size="sm"
                              onClick={() => navigate(`/course/${course.id}/learn?lesson=${lesson.id}`)}
                              className="flex-1 bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 shadow-lg hover:shadow-xl transition-all duration-200"
                            >
                              <Play className="w-4 h-4 mr-2" />
                              {lesson.completed ? 'Review' : 'Continue'}
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              disabled={!lesson.unlocked || (payLoading && processingId === course.id)}
                              onClick={() => handleEnrollLesson(course, lesson)}
                              className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:opacity-50 shadow-lg hover:shadow-xl transition-all duration-200"
                            >
                              {payLoading && processingId === course.id ? (
                                <div className="flex items-center">
                                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                                  Processing...
                                </div>
                              ) : (
                                <>
                                  <Award className="w-4 h-4 mr-2" />
                                  Enroll Now
                                </>
                              )}
                            </Button>
                          )}
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
            ))}
          </>
        ) : (
            <div className="text-center py-20">
              <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center mx-auto mb-6 shadow-lg">
                <BookOpen className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-3xl font-bold text-gray-900 mb-4">No courses found</h3>
              <p className="text-gray-600 text-lg mb-8 max-w-md mx-auto leading-relaxed">
              {searchValue || filterValue !== 'all'
                ? 'Try adjusting your search or filter criteria to discover more courses'
                : `No courses are currently available for Phase ${selectedPhase}`}
            </p>
              <Button 
                onClick={handleReset} 
                variant="outline"
                className="bg-white hover:bg-gray-50 border-primary-200 text-primary-700 hover:border-primary-300 px-8 py-3"
              >
                <BookOpen className="w-4 h-4 mr-2" />
                Reset Filters
              </Button>
          </div>
        )}
        </Card>
      </div>
    </div>
  );
};

export default Courses;