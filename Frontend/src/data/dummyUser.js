const API_BASE_URL = (import.meta?.env?.VITE_API_URL || 'http://localhost:5000') + '/api/auth';

const hydrateUserForUI = (backendUser) => {
  const base = backendUser || {};
  return {
    id: base.id,
    name: base.name || 'Student',
    email: base.email || '',
    yearOfPassing: base.yearOfPassing || '2025',
    department: base.department || 'Department',
    phase: base.phase || 1,
    unlockedPhases: Array.isArray(base.unlockedPhases)
      ? base.unlockedPhases
      : [1],
    completedCourses: Array.isArray(base.completedCourses)
      ? base.completedCourses
      : [],
    profilePicture:
      base.profilePicture ||
      'https://api.dicebear.com/7.x/identicon/svg?seed=student',
    overallProgress:
      typeof base.overallProgress === 'number' ? base.overallProgress : 0,
  };
};

export const authState = {
  user: null,
  async verify() {
    try {
      const response = await fetch(`${API_BASE_URL}/verify`, {
        method: 'GET',
        credentials: 'include',
      });

      if (!response.ok) {
        this.user = null;
        return { success: false };
      }

      const data = await response.json();
      const hydrated = hydrateUserForUI(data.user);
      this.user = hydrated;
      return { success: true, user: hydrated };
    } catch (err) {
      this.user = null;
      return { success: false };
    }
  },
};
