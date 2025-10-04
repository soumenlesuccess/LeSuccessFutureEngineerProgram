import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, CheckCircle, Lock, Play, BookOpen, Users, Award } from 'lucide-react';
import Card from '../components/Card';
import Button from '../components/Button';
import ProgressBar from '../components/ProgressBar';

const LessonDetails = () => {
  const navigate = useNavigate();
  const { courseId, lessonId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      try {
        const res = await fetch(`${baseUrl}/api/courses/${courseId}/lessons/${lessonId}/with-progress`, { credentials: 'include' });
        if (res.status === 403) {
          const basic = await fetch(`${baseUrl}/api/courses/${courseId}/lessons/${lessonId}`);
          const bj = await basic.json();
          setData(bj?.data || null);
        } else {
          const j = await res.json();
          setData(j?.data || null);
        }
      } catch (_) {
        setData(null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [courseId, lessonId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <p className="text-center text-lg font-medium text-gray-600">
          Loading lesson details...
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-6">
        <Button 
          variant="outline" 
          onClick={() => navigate(`/courses`)} 
          className="mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Courses
        </Button>
        <Card className="text-center py-12">
          <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Lesson Not Found</h2>
          <p className="text-gray-600">The lesson you're looking for doesn't exist or has been moved.</p>
        </Card>
      </div>
    );
  }

  const { course, lesson } = data;
  const totalVideos = Array.isArray(lesson.videos) ? lesson.videos.length : 0;
  const completedVideos = (lesson.videos || []).filter(video => video.completed).length;
  const progressPercentage = totalVideos > 0 ? Math.round((completedVideos / totalVideos) * 100) : 0;
  const totalDuration = (lesson.videos || []).reduce((acc, video) => acc + (video.duration || 0), 0);

  // Unlock the first video in every lesson, then unlock the next only if previous is completed
  const processedVideos = (lesson.videos || []).map((video, idx, arr) => {
    if (idx === 0) return { ...video, unlocked: true };
    return { ...video, unlocked: arr[idx - 1].completed };
  });

  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  const thumbnailUrl = course.thumbnail?.startsWith('/uploads')
    ? `${baseUrl}${course.thumbnail}`
    : course.thumbnail;

  return (
    <div className="space-y-8">
      <button
        onClick={() => navigate(`/course/${course.id}`)}
        className="flex items-center gap-2 text-gray-600 hover:text-primary-600 transition-colors font-medium"
      >
        <ArrowLeft className="w-5 h-5" /> Back to Course
      </button>

      <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-lg p-8 text-white">
        <div className="flex flex-col lg:flex-row gap-6">
          <img 
            src={thumbnailUrl} 
            alt={course.title} 
            className="w-full lg:w-48 h-32 lg:h-32 object-cover rounded-lg border-4 border-white/20" 
          />
          <div className="flex-1">
            <h1 className="text-3xl font-bold mb-2">{course.title}</h1>
            <h2 className="text-xl font-semibold text-primary-100 mb-4">{lesson.title}</h2>
            <div className="flex flex-wrap gap-6 text-primary-200">
              <div className="flex items-center gap-2">
                <Play className="w-4 h-4" />
                <span>{totalVideos} videos</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>{Math.floor(totalDuration / 60)} minutes</span>
              </div>
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4" />
                <span>{completedVideos}/{totalVideos} completed</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Your Progress</h3>
            <ProgressBar progress={progressPercentage} height="lg" animated />
            <p className="text-gray-600 mt-2">
              You've completed {completedVideos} of {totalVideos} videos ({progressPercentage}%)
            </p>
          </Card>

          <Card>
            <h3 className="text-xl font-semibold text-gray-900 mb-6">Course Content</h3>
            <div className="space-y-3">
              {processedVideos.map((video, idx) => (
                <div 
                  key={video.id} 
                  className={`border rounded-lg p-4 transition-all ${
                    video.unlocked 
                      ? 'border-gray-200 hover:border-primary-300 hover:shadow-md' 
                      : 'border-gray-100 bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        video.completed 
                          ? 'bg-green-100 text-green-600' 
                          : video.unlocked 
                            ? 'bg-blue-100 text-blue-600' 
                            : 'bg-gray-100 text-gray-400'
                      }`}>
                        {video.completed ? (
                          <CheckCircle className="w-5 h-5" />
                        ) : video.unlocked ? (
                          <Play className="w-5 h-5" />
                        ) : (
                          <Lock className="w-5 h-5" />
                        )}
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-1">
                          {idx + 1}. {video.title}
                        </h4>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Clock className="w-4 h-4" />
                          <span>{Math.floor((video.duration || 0) / 60)} min</span>
                          {video.completed && (
                            <span className="inline-flex items-center gap-1 text-green-600">
                              <CheckCircle className="w-4 h-4" />
                              Completed
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <Button
                      disabled={!video.unlocked}
                      onClick={() => {
// Instead of using video filename here:
navigate(`/course/${course.id}/learn?lesson=${lessonId}&video=${video.id}`);  // Use video.id (number), NOT filename
                     }}
                      variant={video.completed ? "outline" : "primary"}
                    >
                      {video.completed ? 'Review' : video.unlocked ? 'Start' : 'Locked'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-primary-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Ready to Learn?</h3>
              <p className="text-gray-600 mb-4">
                Purchase and enroll in this lesson from the Courses page to unlock all content.
              </p>
              <Button 
                className="w-full" 
                onClick={() => navigate(`/courses`)}
              >Go to Courses</Button>
            </div>
          </Card>

          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Lesson Stats</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Total Videos</span>
                <span className="font-semibold text-gray-900">{totalVideos}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Duration</span>
                <span className="font-semibold text-gray-900">{Math.floor(totalDuration / 60)} min</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Completed</span>
                <span className="font-semibold text-gray-900">{completedVideos}/{totalVideos}</span>
              </div>
              <div className="border-t pt-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Progress</span>
                  <span className="font-semibold text-primary-600">{progressPercentage}%</span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default LessonDetails;
