import React from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, TrendingUp, Award, Clock } from "lucide-react";
import Card from "../components/Card";
import ProgressBar from "../components/ProgressBar";
import Button from "../components/Button";
import { useEffect, useState } from "react";
import { useContext } from 'react';
import { AuthContext } from '../data/AuthContext';


const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [allCourses, setAllCourses] = useState([]);

  useEffect(() => {
    const load = async () => {
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const res = await fetch(`${baseUrl}/api/courses`, { credentials: 'include' });
      const json = await res.json();
      setAllCourses(json?.data || []);
    };
    load();
  }, []);

  if (!user)
    return (
      <p className="text-center mt-12 text-lg font-medium">
        Loading user data...
      </p>
    );

  const stats = {
    totalCourses: allCourses.length,
    completedCourses: allCourses.filter((course) => course.status === "completed")
      .length,
    inProgressCourses: allCourses.filter(
      (course) => course.status === "in-progress"
    ).length,
    totalHours: allCourses.reduce((acc, course) => {
      const hours = parseInt(course.duration.split(" ")[0]) || 0;
      return acc + hours;
    }, 0),
  };

  const recentCourses = allCourses.slice(0, 3);

 const quickActions = [
    {
      title: "Resume Current Course",
      description: "Continue where you left off",
      action: () => navigate("/course/1/learn"), // TODO: make this dynamic
      icon: BookOpen,
      color: "bg-primary-600",
    },
    {
      title: "Browse Courses",
      description: "Explore available courses",
      action: () => navigate("/courses"),
      icon: TrendingUp,
      color: "bg-blue-600",
    },
    {
      title: "View Profile",
      description: "Update your information",
      action: () => navigate("/profile"),
      icon: Award,
      color: "bg-green-600",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-lg p-8 text-white">
        <div className="flex items-center gap-6">
          <img
            src={user.profilePicture}
            alt={user.name}
            className="w-20 h-20 rounded-full border-4 border-white/20"
          />
          <div>
            <h1 className="text-3xl font-bold">Welcome back, {user.name}!</h1>
            <p className="text-primary-100 mt-1">
              {user.department} • {user.year}
            </p>
            <p className="text-primary-200 mt-2">
              Ready to continue your learning journey?
            </p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="text-center">
          <BookOpen className="w-8 h-8 text-primary-600 mx-auto mb-3" />
          <h3 className="text-2xl font-bold text-gray-900">{stats.totalCourses}</h3>
          <p className="text-gray-600">Total Courses</p>
        </Card>

        <Card className="text-center">
          <Award className="w-8 h-8 text-green-600 mx-auto mb-3" />
          <h3 className="text-2xl font-bold text-gray-900">{stats.completedCourses}</h3>
          <p className="text-gray-600">Completed</p>
        </Card>

        <Card className="text-center">
          <TrendingUp className="w-8 h-8 text-blue-600 mx-auto mb-3" />
          <h3 className="text-2xl font-bold text-gray-900">{stats.inProgressCourses}</h3>
          <p className="text-gray-600">In Progress</p>
        </Card>

        <Card className="text-center">
          <Clock className="w-8 h-8 text-orange-600 mx-auto mb-3" />
          <h3 className="text-2xl font-bold text-gray-900">{stats.totalHours}</h3>
          <p className="text-gray-600">Total Hours</p>
        </Card>
      </div>

      {/* Overall Progress */}
      <Card>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Overall Progress</h2>
        <ProgressBar progress={user.overallProgress} height="lg" animated />
        <p className="text-gray-600 mt-2">
          You've completed {user.overallProgress}% of your current semester courses
        </p>
      </Card>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {quickActions.map((action, index) => (
            <Card
              key={index}
              hover
              className="text-center cursor-pointer"
              onClick={action.action}
            >
              <div
                className={`w-16 h-16 rounded-full ${action.color} flex items-center justify-center mx-auto mb-4`}
              >
                <action.icon className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{action.title}</h3>
              <p className="text-gray-600">{action.description}</p>
            </Card>
          ))}
        </div>
      </div>

      {/* Recent Courses */}
      {recentCourses.length > 0 && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Courses</h2>
            <Button variant="outline" size="sm" onClick={() => navigate("/courses")}>
              View All
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentCourses.map((course) => (
              <Card
                key={course.id}
                hover
                className="cursor-pointer"
                onClick={() => navigate(`/course/${course.id}`)}
              >
                <div className="flex items-start gap-4">
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                  />
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-1">{course.title}</h3>
                    <p className="text-sm text-gray-600 mb-2">{course.duration}</p>
                    <ProgressBar progress={course.progress} height="sm" showLabel={false} />
                    <p className="text-xs text-gray-500 mt-1">{course.progress}% complete</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
