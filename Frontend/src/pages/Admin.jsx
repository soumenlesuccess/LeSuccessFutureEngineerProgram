import React, { useEffect, useState } from 'react';
import Button from '../components/Button';
import Card from '../components/Card';
import Navbar from '../components/Navbar';

const baseUrl = import.meta.env?.VITE_API_URL || 'http://localhost:5000';

function Field({ label, value, onChange, type = 'text', placeholder }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
      />
    </div>
  );
}

const Admin = () => {
  const [loggedIn, setLoggedIn] = useState(false);
  const [adminRole, setAdminRole] = useState('admin');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({ title: '', phase: 1, description: '', duration: '', price: 1, thumbnail: '', lessons: [], classroomUrl: '', liveClassUrl: '', assessmentUrl: '' });
  const [newLesson, setNewLesson] = useState({ id: null, title: '', price: '', videos: [] });
  const [newVideoFile, setNewVideoFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [campusOpen, setCampusOpen] = useState(true);
  const [filters, setFilters] = useState({ q: '', phase: '', minPrice: '', maxPrice: '', tag: '' });
  const [subadmins, setSubadmins] = useState([]);
  const [subForm, setSubForm] = useState({ name: '', email: '', password: '' });

  const fetchMe = async () => {
    const res = await fetch(`${baseUrl}/api/admin/me`, { credentials: 'include' });
    if (res.ok) {
      const json = await res.json();
      setLoggedIn(true);
      setAdminRole(json?.admin?.role || 'admin');
    } else {
      setLoggedIn(false);
    }
  };

  const fetchCourses = async () => {
    const qs = new URLSearchParams();
    if (filters.q) qs.set('q', filters.q);
    if (filters.phase) qs.set('phase', filters.phase);
    if (filters.minPrice) qs.set('minPrice', filters.minPrice);
    if (filters.maxPrice) qs.set('maxPrice', filters.maxPrice);
    if (filters.tag) qs.set('tag', filters.tag);
    const url = `${baseUrl}/api/admin/courses${qs.toString() ? `?${qs.toString()}` : ''}`;
    const res = await fetch(url, { credentials: 'include' });
    const json = await res.json();
    if (res.ok) setCourses(json.data || []);
  };

  const fetchSubadmins = async () => {
    const res = await fetch(`${baseUrl}/api/admin/subadmins`, { credentials: 'include' });
    const json = await res.json();
    if (res.ok) setSubadmins(json.data || []);
  };

  useEffect(() => {
    fetchMe();
  }, []);

  useEffect(() => {
    if (loggedIn) {
      fetchCourses();
      if (adminRole === 'admin') fetchSubadmins();
    }
  }, [loggedIn, adminRole]);

  useEffect(() => {
    if (loggedIn) fetchCourses();
  }, [filters.q, filters.phase, filters.minPrice, filters.maxPrice, filters.tag]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage('');
    const res = await fetch(`${baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ username, password })
    });
    if (res.ok) {
      setLoggedIn(true);
    } else {
      setMessage('Invalid credentials');
    }
  };

  const handleLogout = async () => {
    await fetch(`${baseUrl}/api/admin/logout`, { method: 'POST', credentials: 'include' });
    setLoggedIn(false);
  };

  const handleCreateSubadmin = async (e) => {
    e.preventDefault();
    const res = await fetch(`${baseUrl}/api/admin/subadmins`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(subForm)
    });
    const json = await res.json();
    if (res.ok) {
      setSubForm({ name: '', email: '', password: '' });
      fetchSubadmins();
    } else {
      setMessage(json.message || 'Failed to create sub-admin');
    }
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    const res = await fetch(`${baseUrl}/api/admin/courses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ ...form, phase: Number(form.phase), price: Number(form.price) || 1 })
    });
    const json = await res.json();
    if (res.ok) {
      setForm({ title: '', phase: 1, description: '', duration: '', price: 1, thumbnail: '', lessons: [] });
      fetchCourses();
    } else {
      setMessage(json.message || 'Failed to create course');
    }
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch(`${baseUrl}/api/admin/upload`, { method: 'POST', credentials: 'include', body: fd });
    const json = await res.json();
    if (res.ok) setForm((f) => ({ ...f, thumbnail: json.fileUrl }));
    setUploading(false);
  };

  const handleVideoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch(`${baseUrl}/api/admin/upload`, { method: 'POST', credentials: 'include', body: fd });
    const json = await res.json();
    if (res.ok) setNewLesson((l) => ({ ...l, videos: [...(l.videos||[]), { id: Date.now(), title: file.name, url: json.fileUrl, duration: 0, mimeType: file.type, sizeBytes: file.size }] }));
    setUploading(false);
  };

  const addLesson = () => {
    if (!newLesson.title || (newLesson.videos||[]).length===0) return;
    const withId = { ...newLesson, id: newLesson.id || Date.now() };
    setForm(f => ({ ...f, lessons: [...(f.lessons||[]), withId] }));
    setNewLesson({ id: null, title: '', price: '', videos: [] });
  };

  // Editing / Deleting
  const [editingId, setEditingId] = useState(null);
  const startEdit = (course) => {
    setEditingId(course.id);
    setForm({
      title: course.title || '',
      phase: course.phase || 1,
      description: course.description || '',
      duration: course.duration || '',
      price: course.price || 1,
      thumbnail: course.thumbnail || '',
      lessons: Array.isArray(course.lessons) ? course.lessons : []
    });
  };
  const cancelEdit = () => {
    setEditingId(null);
    setForm({ title: '', phase: 1, description: '', duration: '', price: 1, thumbnail: '', lessons: [] });
  };
  const saveEdit = async (e) => {
    e.preventDefault();
    if (!editingId) return;
    const res = await fetch(`${baseUrl}/api/admin/courses/${editingId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ ...form, phase: Number(form.phase), price: Number(form.price) || 1 })
    });
    if (res.ok) {
      setEditingId(null);
      setForm({ title: '', phase: 1, description: '', duration: '', price: 1, thumbnail: '', lessons: [] });
      fetchCourses();
    }
  };
  const deleteCourse = async (id) => {
    if (!confirm('Delete this course?')) return;
    const res = await fetch(`${baseUrl}/api/admin/courses/${id}`, { method: 'DELETE', credentials: 'include' });
    if (res.ok) fetchCourses();
  };

  // Enrollments view per course
  const [enrollmentsByCourse, setEnrollmentsByCourse] = useState({});
  const loadEnrollments = async (id) => {
    const res = await fetch(`${baseUrl}/api/admin/courses/${id}/enrollments`, { credentials: 'include' });
    const json = await res.json();
    if (res.ok) setEnrollmentsByCourse(prev => ({ ...prev, [id]: json.data || [] }));
  };

  if (!loggedIn) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center min-h-[calc(100vh-80px)]">
          <div className="w-full max-w-md p-8">
            <Card className="shadow-lg">
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Panel</h1>
                <p className="text-gray-600">Sign in to manage courses</p>
              </div>
              
              {message && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="text-red-800 text-sm font-medium">{message}</div>
                </div>
              )}
              
              <form onSubmit={handleLogin} className="space-y-6">
                <Field 
                  label="Username" 
                  value={username} 
                  onChange={setUsername}
                  placeholder="Enter your username"
                />
                <Field 
                  label="Password" 
                  type="password" 
                  value={password} 
                  onChange={setPassword}
                  placeholder="Enter your password"
                />
                <Button type="submit" className="w-full py-3 text-lg font-semibold">
                  Sign In
                </Button>
              </form>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto p-6 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm p-6 border">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-gray-600 mt-1">Manage your courses and content</p>
              <p className="text-xs text-gray-500 mt-1">Signed in as: {adminRole}</p>
            </div>
            <Button onClick={handleLogout} variant="outline" className="px-6 py-2">
              Sign Out
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Campus Card */}
          <div className="xl:col-span-3">
            <Card className="border-0 shadow-md">
              <div className="flex items-center justify-between p-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold">LC</div>
                  <div>
                    <div className="text-lg font-semibold">LeSuccess Campus Corporate</div>
                    <div className="text-sm text-gray-500">Click to toggle course view</div>
                  </div>
                </div>
                <Button variant="outline" onClick={()=>setCampusOpen(!campusOpen)}>{campusOpen ? 'Hide' : 'Show'}</Button>
              </div>
            </Card>
          </div>

          {/* Course Creation Form */}
          <div className="xl:col-span-1">
            <Card className="shadow-lg border-0">
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-t-xl border-b">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">{editingId ? 'Edit Course' : 'Create New Course'}</h2>
                <p className="text-gray-600 text-sm">Add a new course with lessons and videos</p>
              </div>
              
              <div className="p-6">
                <form onSubmit={editingId ? saveEdit : handleCreateCourse} className="space-y-6">
                  <Field 
                    label="Course Title" 
                    value={form.title} 
                    onChange={(v)=>setForm(f=>({...f,title:v}))}
                    placeholder="Enter course title"
                  />
                  
                  <Field 
                    label="Phase" 
                    type="number"
                    value={form.phase} 
                    onChange={(v)=>setForm(f=>({...f,phase:v}))}
                    placeholder="Course phase (1, 2, 3...)"
                  />
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                    <textarea
                      value={form.description}
                      onChange={(e) => setForm(f=>({...f,description:e.target.value}))}
                      placeholder="Enter course description"
                      rows="3"
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
                    />
                  </div>
                  
                  <Field 
                    label="Duration" 
                    value={form.duration} 
                    onChange={(v)=>setForm(f=>({...f,duration:v}))}
                    placeholder="e.g., 4 weeks, 20 hours"
                  />
                  <Field 
                    label="Live Class URL (Google Meet)" 
                    value={form.liveClassUrl} 
                    onChange={(v)=>setForm(f=>({...f,liveClassUrl:v}))}
                    placeholder="https://meet.google.com/..."
                  />
                  <Field 
                    label="Classroom URL (Assessment)" 
                    value={form.assessmentUrl} 
                    onChange={(v)=>setForm(f=>({...f,assessmentUrl:v}))}
                    placeholder="https://classroom.google.com/..."
                  />
                  <Field 
                    label="Price (₹)" 
                    type="number"
                    value={form.price}
                    onChange={(v)=>setForm(f=>({...f,price:v}))}
                    placeholder="1"
                  />

                  {/* Thumbnail Upload */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Course Thumbnail</label>
                    <div className="space-y-3">
                      <input 
                        type="file" 
                        onChange={handleUpload}
                        accept="image/*"
                        className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-colors"
                      />
                      {uploading && (
                        <div className="flex items-center gap-2 text-sm text-blue-600">
                          <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                          Uploading...
                        </div>
                      )}
                      {form.thumbnail && (
                        <div className="relative inline-block">
                          <img 
                            src={`${baseUrl}${form.thumbnail}`} 
                            alt="Course thumbnail" 
                            className="h-24 w-32 object-cover rounded-lg border shadow-sm"
                          />
                          <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Lesson Section */}
                  <div className="border-t pt-6 space-y-4">
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-medium text-gray-900">Add Lesson</h3>
                      <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded-full">
                        {(form.lessons||[]).length} added
                      </span>
                    </div>
                    
                    <Field 
                      label="Lesson Title" 
                      value={newLesson.title} 
                      onChange={(v)=>setNewLesson(l=>({...l,title:v}))}
                      placeholder="Enter lesson title"
                    />
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Upload Video</label>
                      <input 
                        type="file" 
                        accept="video/*" 
                        onChange={handleVideoUpload}
                        className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100 transition-colors"
                      />
                      
                      {(newLesson.videos||[]).length > 0 && (
                        <div className="mt-3 space-y-2">
                          <div className="text-sm font-medium text-gray-700">Videos added:</div>
                              {newLesson.videos.map((v)=>(
                            <div key={v.id} className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 p-2 rounded">
                              <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M2 6a2 2 0 012-2h6l2 2h6a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM5 8a1 1 0 000 2h8a1 1 0 100-2H5z" />
                              </svg>
                              {v.title}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={addLesson}
                      className="w-full"
                      disabled={!newLesson.title || (newLesson.videos||[]).length===0}
                    >
                      Add Lesson to Course
                    </Button>
                  </div>

                  <div className="flex gap-3">
                    <Button type="submit" className="flex-1 py-3 text-lg font-semibold">
                      {editingId ? 'Save Changes' : 'Create Course'}
                    </Button>
                    {editingId && (
                      <Button type="button" variant="outline" onClick={cancelEdit}>Cancel</Button>
                    )}
                  </div>
                </form>
              </div>
            </Card>
          </div>

          {/* Courses List */}
          <div className="xl:col-span-2">
            <Card className="shadow-lg border-0">
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-t-xl border-b">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">Course Library</h2>
                    <p className="text-gray-600 text-sm">Manage your existing courses</p>
                  </div>
                  <div className="bg-white px-4 py-2 rounded-lg shadow-sm">
                    <span className="text-2xl font-bold text-gray-900">{courses.length}</span>
                    <span className="text-sm text-gray-500 ml-1">courses</span>
                  </div>
                </div>
              </div>
              
              <div className="p-6">
                {/* Filters */}
                <div className="grid grid-cols-1 md:grid-cols-6 gap-3 mb-5">
                  <input className="border rounded px-3 py-2" placeholder="Search title" value={filters.q} onChange={(e)=>setFilters(f=>({...f,q:e.target.value}))} />
                  <input className="border rounded px-3 py-2" placeholder="Phase" type="number" value={filters.phase} onChange={(e)=>setFilters(f=>({...f,phase:e.target.value}))} />
                  <input className="border rounded px-3 py-2" placeholder="Min price" type="number" value={filters.minPrice} onChange={(e)=>setFilters(f=>({...f,minPrice:e.target.value}))} />
                  <input className="border rounded px-3 py-2" placeholder="Max price" type="number" value={filters.maxPrice} onChange={(e)=>setFilters(f=>({...f,maxPrice:e.target.value}))} />
                  <input className="border rounded px-3 py-2" placeholder="Tag" value={filters.tag} onChange={(e)=>setFilters(f=>({...f,tag:e.target.value}))} />
                  <div className="flex gap-2">
                    <Button type="button" variant="outline" onClick={fetchCourses} className="flex-1">Search</Button>
                    <Button type="button" variant="outline" onClick={()=>{setFilters({ q:'', phase:'', minPrice:'', maxPrice:'', tag:'' }); fetchCourses();}}>Clear</Button>
                  </div>
                </div>

                {/* Enrollment export */}
                <div className="mb-5">
                  <a href={`${baseUrl}/api/admin/enrollments/export`} target="_blank" rel="noreferrer">
                    <Button variant="outline">Export Enrollments CSV</Button>
                  </a>
                </div>

                {!campusOpen ? (
                  <div className="text-sm text-gray-500">Campus card is hidden. Click "Show" on the campus card to view courses.</div>
                ) : courses.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg className="w-8 h-8 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No courses yet</h3>
                    <p className="text-gray-500">Create your first course using the form on the left.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {courses.map(c => (
                      <div key={c.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                        <div className="flex items-start gap-6">
                          {c.thumbnail ? (
                            <img 
                              src={`${baseUrl}${c.thumbnail}`} 
                              alt="Course thumbnail" 
                              className="h-20 w-28 object-cover rounded-lg shadow-sm flex-shrink-0"
                            />
                          ) : (
                            <div className="h-20 w-28 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                              <svg className="w-8 h-8 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                              </svg>
                            </div>
                          )}
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between mb-2">
                              <h3 className="text-lg font-semibold text-gray-900 truncate">{c.title}</h3>
                              <div className="flex items-center gap-2 ml-4 flex-shrink-0">
                                <span className="bg-blue-100 text-blue-800 text-xs font-medium px-3 py-1 rounded-full">Phase {c.phase}</span>
                                <span className="bg-emerald-100 text-emerald-800 text-xs font-medium px-3 py-1 rounded-full">₹{c.price || 1}</span>
                              </div>
                            </div>
                            
                            {c.description && (
                              <p className="text-gray-600 text-sm mb-3 line-clamp-2">{c.description}</p>
                            )}
                            
                            <div className="flex items-center gap-6 text-sm text-gray-500">
                              <div className="flex items-center gap-1">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                {Array.isArray(c.lessons) ? c.lessons.length : 0} lessons
                              </div>
                              
                              {c.duration && (
                                <div className="flex items-center gap-1">
                                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                                  </svg>
                                  {c.duration}
                                </div>
                              )}
                            </div>
                            <div className="mt-4 flex items-center gap-2">
                              <Button variant="outline" onClick={()=>startEdit(c)}>Edit</Button>
                              {adminRole === 'admin' && (
                                <Button variant="outline" onClick={()=>deleteCourse(c.id)}>Delete</Button>
                              )}
                              <Button variant="outline" onClick={()=>loadEnrollments(c.id)}>View Enrollments</Button>
                            </div>
                            {Array.isArray(enrollmentsByCourse[c.id]) && enrollmentsByCourse[c.id].length > 0 && (
                              <div className="mt-3 border-t pt-3">
                                <div className="text-sm font-medium text-gray-700 mb-2">Enrollments</div>
                                <ul className="text-sm text-gray-600 space-y-1">
                                  {enrollmentsByCourse[c.id].map(r => (
                                    <li key={r.id}>userId: {r.userId} • courseId: {r.courseId} • lessonId: {r.lessonId ?? 'all'}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          </div>
          
          {/* Sub-admin Management (admin only) */}
          {adminRole === 'admin' && (
            <div className="xl:col-span-3">
              <Card className="shadow-lg border-0">
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-t-xl border-b">
                  <h2 className="text-xl font-semibold text-gray-900">Sub-admins</h2>
                </div>
                <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                  <form onSubmit={handleCreateSubadmin} className="space-y-3">
                    <div className="text-sm text-gray-600 font-medium">Add Sub-admin</div>
                    <input className="border rounded px-3 py-2" placeholder="Name" value={subForm.name} onChange={(e)=>setSubForm(f=>({...f,name:e.target.value}))} />
                    <input className="border rounded px-3 py-2" placeholder="Email" value={subForm.email} onChange={(e)=>setSubForm(f=>({...f,email:e.target.value}))} />
                    <input className="border rounded px-3 py-2" placeholder="Password" type="password" value={subForm.password} onChange={(e)=>setSubForm(f=>({...f,password:e.target.value}))} />
                    <Button type="submit">Add Sub-admin</Button>
                  </form>
                  <div className="md:col-span-2">
                    <div className="text-sm text-gray-600 font-medium mb-2">Existing Sub-admins</div>
                    <div className="space-y-2">
                      {subadmins.length === 0 && <div className="text-sm text-gray-500">No sub-admins yet.</div>}
                      {subadmins.map(sa => (
                        <div key={sa.id} className="flex items-center justify-between border rounded px-3 py-2">
                          <div>
                            <div className="font-medium">{sa.name} <span className="text-xs text-gray-500">({sa.email})</span></div>
                            <div className="text-xs text-gray-500">Created {new Date(sa.createdAt).toLocaleString()}</div>
                          </div>
                          <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">{sa.role}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Admin;