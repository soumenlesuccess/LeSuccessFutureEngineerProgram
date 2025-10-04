import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, BookOpen, Clock, Award, CheckCircle, Download, Lock, Play, PlayCircle, Video as VideoIcon, GraduationCap } from 'lucide-react';
import VideoPlayer from '../components/VideoPlayer';
import Button from '../components/Button';
import { authState } from '../data/dummyUser';

const CourseContentPage = () => {
  const { courseId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [currentLesson, setCurrentLesson] = useState(0);
  const [currentVideo, setCurrentVideo] = useState(0);
  const [userProgress, setUserProgress] = useState({});

  useEffect(() => {
    const load = async () => {
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const search = new URLSearchParams(location.search);
      const lessonId = search.get('lesson');

      if (lessonId) {
        const res = await fetch(`${baseUrl}/api/courses/${courseId}/lessons/${lessonId}/with-progress`, { credentials: 'include' });
        if (res.status === 403) {
          navigate(`/course/${courseId}/lesson/${lessonId}`);
          return;
        }
        const json = await res.json();
        const data = json?.data;
        if (data?.lesson) {
          const correctedVideos = (data.lesson.videos || []).map(video => ({
            ...video,
            url: video.storagePath && video.storagePath.startsWith('/uploads')
              ? `${baseUrl}${video.storagePath}`
              : video.storagePath || video.url || '',
          }));

          const partialCourse = {
            id: data.course.id,
            title: `${data.course.title} – ${data.lesson.title}`,
            lessons: [{
              ...data.lesson,
              videos: correctedVideos,
            }],
            duration: `${correctedVideos.reduce((s, v) => s + (v.duration || 0), 0)} sec`,
          };

          setCourse(partialCourse);

          const map = {};
          for (const video of correctedVideos) {
            map[video.id] = { completed: !!video.completed, watchedDuration: video.watchedDuration || 0 };
          }
          setUserProgress(map);

          setCurrentLesson(0);
          const videoParam = search.get('video');
          if (videoParam) setCurrentVideo(Math.max(0, correctedVideos.findIndex(v => String(v.id) === String(videoParam))));
          return;
        }
      }

      const res = await fetch(`${baseUrl}/api/courses/${courseId}/with-progress`, { credentials: 'include' });
      if (res.status === 403) {
        navigate(`/course/${courseId}`);
        return;
      }
      const json = await res.json();
      const courseData = json?.data || null;
      if (courseData) {
        const correctedLessons = (courseData.lessons || []).map(lesson => ({
          ...lesson,
          videos: (lesson.videos || []).map(video => ({
            ...video,
            url: video.storagePath && video.storagePath.startsWith('/uploads')
              ? `${baseUrl}${video.storagePath}`
              : video.storagePath || video.url || '',
          })),
        }));
        const correctedCourse = {
          ...courseData,
          lessons: correctedLessons,
        };

        setCourse(correctedCourse);

        const map = {};
        for (const lesson of correctedLessons) {
          for (const video of lesson.videos || []) {
            map[video.id] = { completed: !!video.completed, watchedDuration: video.watchedDuration || 0 };
          }
        }
        setUserProgress(map);
      }
    };
    load();
  }, [courseId, location.search]);

  const handleVideoComplete = (videoId) => {
    const newProgress = { ...userProgress };
    newProgress[videoId] = {
      completed: true,
      watchedDuration: getCurrentVideo()?.duration || 0,
    };
    setUserProgress(newProgress);
    localStorage.setItem(`course_${courseId}_progress`, JSON.stringify(newProgress));
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    fetch(`${baseUrl}/api/progress/upsert`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ courseId: parseInt(courseId), videoId, watchedDuration: newProgress[videoId].watchedDuration, completed: true }),
    }).catch(() => {});

    const currentLessonData = course.lessons[currentLesson];
    const allVideosCompleted = currentLessonData.videos.every(video => newProgress[video.id]?.completed);

    if (allVideosCompleted) {
      authState.completeLessonProgress(parseInt(courseId), currentLesson);

      const allLessonsCompleted = course.lessons.every(lesson =>
        lesson.videos.every(video => newProgress[video.id]?.completed)
      );

      if (allLessonsCompleted) {
        authState.completeCourse(parseInt(courseId));
        fetch(`${baseUrl}/api/certificates/generate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ courseId: parseInt(courseId) }),
        })
          .then(res => res.json())
          .then(json => {
            const url = json?.data?.fileUrl;
            if (url) {
              window.open(`${baseUrl}${url}`, '_blank');
            }
          })
          .catch(() => {});
      }
    }

    moveToNextVideo();
  };

  const handleProgressUpdate = (videoId, watchedDuration) => {
    const newProgress = { ...userProgress };
    if (!newProgress[videoId]) {
      newProgress[videoId] = { completed: false };
    }
    newProgress[videoId].watchedDuration = watchedDuration;

    setUserProgress(newProgress);
    localStorage.setItem(`course_${courseId}_progress`, JSON.stringify(newProgress));
    if (!handleProgressUpdate._t) handleProgressUpdate._t = {};
    const key = String(videoId);
    const now = Date.now();
    if (!handleProgressUpdate._t[key] || now - handleProgressUpdate._t[key] > 3000) {
      handleProgressUpdate._t[key] = now;
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      fetch(`${baseUrl}/api/progress/upsert`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ courseId: parseInt(courseId), videoId, watchedDuration, completed: false }),
      }).catch(() => {});
    }
  };

  const getCurrentVideo = () => {
    if (!course || !course.lessons[currentLesson]) return null;
    return course.lessons[currentLesson].videos[currentVideo];
  };

  const isVideoUnlocked = (lessonIndex, videoIndex) => {
    const lesson = course.lessons[lessonIndex];
    if (!lesson?.enrolled) return false;
    if (videoIndex === 0) {
      if (lessonIndex === 0) return true;
      const prevLesson = course.lessons[lessonIndex - 1];
      return prevLesson.videos.every(video => userProgress[video.id]?.completed);
    }
    const prevVideo = course.lessons[lessonIndex].videos[videoIndex - 1];
    return !!userProgress[prevVideo.id]?.completed;
  };

  const moveToNextVideo = () => {
    const currentLessonData = course.lessons[currentLesson];

    if (currentVideo < currentLessonData.videos.length - 1) {
      setCurrentVideo(currentVideo + 1);
    } else if (currentLesson < course.lessons.length - 1) {
      setCurrentLesson(currentLesson + 1);
      setCurrentVideo(0);
    }
  };

  const selectVideo = (lessonIndex, videoIndex) => {
    if (isVideoUnlocked(lessonIndex, videoIndex)) {
      setCurrentLesson(lessonIndex);
      setCurrentVideo(videoIndex);
    }
  };

  const generateCertificate = () => {
    const allCompleted = course.lessons.every(lesson =>
      lesson.videos.every(video => userProgress[video.id]?.completed)
    );

    if (!allCompleted) {
      alert('Please complete all videos to generate your certificate.');
      return;
    }

    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    const search = new URLSearchParams(location.search);
    const lessonId = search.get('lesson');
    fetch(`${baseUrl}/api/certificates/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ courseId: parseInt(courseId), lessonId: lessonId ? parseInt(lessonId) : undefined }),
    })
      .then(res => res.json())
      .then(json => {
        const url = json?.data?.fileUrl;
        if (url) {
          window.open(`${baseUrl}${url}`, '_blank');
        } else {
          alert('Certificate generated, but no file URL was returned.');
        }
      })
      .catch(() => {
        alert('Failed to generate certificate. Please try again.');
      });
  };

  if (!course) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center p-8">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Loading Course Content</h3>
          <p className="text-gray-600">Please wait while we prepare your learning experience...</p>
        </div>
      </div>
    );
  }

  const currentVideoData = getCurrentVideo();
  const totalVideos = course.lessons.reduce((sum, lesson) => sum + lesson.videos.length, 0);
  const completedVideos = Object.values(userProgress).filter(p => p.completed).length;
  const overallProgress = (completedVideos / totalVideos) * 100;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Enhanced Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-start gap-6">
              <Button onClick={() => navigate('/courses')} variant="outline" className="flex-shrink-0">
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Courses
              </Button>
              <div className="min-w-0 flex-1">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">{course.title}</h1>
                <div className="flex items-center gap-6 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <PlayCircle className="w-4 h-4" />
                    <span>{completedVideos} of {totalVideos} videos completed</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>{course.duration}</span>
                  </div>
                </div>
              </div>
            </div>

            {overallProgress === 100 && (
              <div className="flex-shrink-0">
                <Button onClick={generateCertificate} className="bg-green-600 hover:bg-green-700 shadow-lg">
                  <Award className="w-5 h-5 mr-2" />
                  Download Certificate
                </Button>
              </div>
            )}
          </div>

          {/* Enhanced Progress Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-gray-700">Course Progress</span>
              <span className="font-semibold text-blue-600">{Math.round(overallProgress)}% Complete</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all duration-500 shadow-sm"
                style={{ width: `${overallProgress}%` }}
              />
            </div>
            {overallProgress === 100 && (
              <div className="flex items-center gap-2 text-green-700 text-sm font-medium">
                <CheckCircle className="w-4 h-4" />
                Congratulations! You've completed this course.
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Video Player Section */}
          <div className="xl:col-span-2 space-y-6">
            {currentVideoData && (
              <>
                <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                  <VideoPlayer
                    video={{
                      ...currentVideoData,
                      completed: userProgress[currentVideoData.id]?.completed || false,
                      watchedDuration: userProgress[currentVideoData.id]?.watchedDuration || 0,
                    }}
                    onVideoComplete={handleVideoComplete}
                    onProgressUpdate={handleProgressUpdate}
                    isUnlocked={isVideoUnlocked(currentLesson, currentVideo)}
                  />
                </div>

                {/* Video Info Card */}
                <div className="bg-white rounded-xl shadow-md p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h2 className="text-xl font-semibold text-gray-900 mb-2">
                        {currentVideoData.title}
                      </h2>
                      <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {Math.floor(currentVideoData.duration / 60)} minutes
                        </div>
                        {userProgress[currentVideoData.id]?.completed && (
                          <div className="flex items-center gap-1 text-green-600">
                            <CheckCircle className="w-4 h-4" />
                            Completed
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Manual completion button */}
                  {!userProgress[currentVideoData.id]?.completed && (
                    <div className="pt-4">
                      <Button
                        onClick={async () => {
                          const vid = currentVideoData.id;
                          const updated = {
                            ...userProgress,
                            [vid]: { completed: true, watchedDuration: currentVideoData.duration || 0 },
                          };
                          setUserProgress(updated);
                          localStorage.setItem(`course_${courseId}_progress`, JSON.stringify(updated));
                          const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
                          try {
                            await fetch(`${baseUrl}/api/progress/complete`, {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              credentials: 'include',
                              body: JSON.stringify({ courseId: parseInt(courseId), videoId: vid }),
                            });
                          } catch (_) {}
                        }}
                        variant="outline"
                        className="bg-green-50 text-green-700 hover:bg-green-100"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Mark as Complete
                      </Button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Enhanced Sidebar */}
          <div className="xl:col-span-1 space-y-6">
            {/* Course Overview Card */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6">
                <div className="flex items-center gap-3 mb-3">
                  <BookOpen className="w-6 h-6 text-blue-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Course Overview</h3>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Clock className="w-4 h-4" />
                      <span>Duration: {course.duration}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <PlayCircle className="w-4 h-4" />
                      <span>{totalVideos} video lessons</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 space-y-3">
                {course.liveClassUrl && (
                  <Button
                    variant="outline"
                    onClick={() => window.open(course.liveClassUrl, '_blank')}
                    className="w-full bg-purple-50 text-purple-700 hover:bg-purple-100"
                  >
                    <VideoIcon className="w-4 h-4 mr-2" />
                    Enter Live Class (Google Meet)
                  </Button>
                )}
                {course.assessmentUrl && (
                  <Button
                    variant="outline"
                    onClick={() => window.open(course.assessmentUrl, '_blank')}
                    className="w-full bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                  >
                    <GraduationCap className="w-4 h-4 mr-2" />
                    Open Classroom (Assessment)
                  </Button>
                )}
              </div>
            </div>

            {/* Enhanced Lessons List */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Course Content</h3>
                <p className="text-sm text-gray-600">Track your progress through each lesson</p>
              </div>

              <div className="max-h-96 overflow-y-auto">
                <div className="divide-y divide-gray-100">
                  {course.lessons.map((lesson, lessonIndex) => {
                    const lessonCompleted = lesson.videos.every(video => userProgress[video.id]?.completed);
                    const lessonProgress = lesson.videos.filter(video => userProgress[video.id]?.completed).length;

                    return (
                      <div key={lesson.id} className="p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium text-gray-900 text-sm">{lesson.title}</h4>
                          {lessonCompleted && (
                            <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                              <CheckCircle className="w-4 h-4 text-green-600" />
                            </div>
                          )}
                        </div>

                        <div className="text-xs text-gray-500 mb-3">
                          {lessonProgress} of {lesson.videos.length} videos completed
                        </div>

                        <div className="space-y-2">
                          {lesson.videos.map((video, videoIndex) => {
                            const isCompleted = userProgress[video.id]?.completed;
                            const isUnlocked = isVideoUnlocked(lessonIndex, videoIndex);
                            const isCurrent = currentLesson === lessonIndex && currentVideo === videoIndex;
                            const watchedPercent = userProgress[video.id]?.watchedDuration > 0
                              ? Math.round((userProgress[video.id].watchedDuration / video.duration) * 100)
                              : 0;

                            return (
                              <button
                                key={video.id}
                                onClick={() => selectVideo(lessonIndex, videoIndex)}
                                disabled={!isUnlocked}
                                className={`w-full text-left p-3 rounded-lg text-sm transition-all duration-200 ${
                                  isCurrent
                                    ? 'bg-blue-100 text-blue-900 shadow-sm'
                                    : isCompleted
                                    ? 'bg-green-50 text-green-800 hover:bg-green-100'
                                    : isUnlocked
                                    ? 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                }`}
                              >
                                <div className="flex items-center justify-between mb-2">
                                  <span className="flex-1 truncate font-medium">{video.title}</span>
                                  <div className="flex items-center gap-2 ml-3">
                                    {isCurrent && (
                                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                                    )}
                                    {isCompleted && (
                                      <CheckCircle className="w-4 h-4 text-green-600" />
                                    )}
                                    {!isUnlocked && (
                                      <Lock className="w-4 h-4 text-gray-400" />
                                    )}
                                  </div>
                                </div>

                                <div className="flex items-center justify-between text-xs">
                                  <span className="text-gray-500">
                                    {Math.floor(video.duration / 60)} min {video.duration % 60}s
                                  </span>
                                  {watchedPercent > 0 && !isCompleted && (
                                    <span className="text-blue-600 font-medium">
                                      {watchedPercent}% watched
                                    </span>
                                  )}
                                </div>

                                {watchedPercent > 0 && !isCompleted && (
                                  <div className="mt-2">
                                    <div className="w-full bg-gray-200 rounded-full h-1">
                                      <div
                                        className="bg-blue-500 h-1 rounded-full transition-all duration-300"
                                        style={{ width: `${watchedPercent}%` }}
                                      />
                                    </div>
                                  </div>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseContentPage;
