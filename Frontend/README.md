# EdTech Student Portal

A modern, responsive student portal built with React and Tailwind CSS featuring a red color theme, content masking for locked courses, and comprehensive course management.

## Features

### 🔐 Authentication
- Login and Registration pages with validation
- Success and error messaging
- Automatic redirect to dashboard on successful login
- Demo credentials for testing

### 📊 Dashboard
- Welcome header with student info and profile picture
- Statistics overview (total courses, completed, in progress, total hours)
- Overall progress tracking with animated progress bars
- Quick action cards for common tasks
- Recent courses section with progress indicators

### 📚 Course Management
- Semester-wise course organization with toggle switch
- Search and filter functionality (by title, tags, status)
- Content masking for locked courses with blur overlays
- Course cards showing status, progress, and thumbnails
- Sequential semester unlocking system

### 📖 Course Details
- Detailed course information with thumbnails
- Complete syllabus breakdown
- Lesson-by-lesson progress tracking
- Sequential lesson unlocking
- Enrollment and continuation functionality

### 👤 Profile Management
- Editable profile information
- Profile picture upload capability
- Academic progress overview
- Certificate downloads for completed courses
- Quick stats and account information

### 🎨 Design Features
- Red color theme (#DC2626) throughout the application
- Fully responsive design with mobile-first approach
- Clean, minimal layout with intuitive navigation
- Animated progress bars and smooth transitions
- Card-based layouts for better content organization
- Content masking with blur overlays for locked content

## Technology Stack

- **React 18** - Frontend framework
- **React Router** - Navigation and routing
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Beautiful icons
- **Vite** - Fast build tool and development server

## Project Structure

```
src/
├── components/           # Reusable UI components
│   ├── Button.jsx       # Red-themed button component
│   ├── Card.jsx         # Reusable card component
│   ├── ProgressBar.jsx  # Animated progress bar
│   ├── Switch.jsx       # Semester toggle switch
│   ├── FilterBar.jsx    # Search and filter component
│   ├── CourseCard.jsx   # Course display with masking
│   ├── Navbar.jsx       # Navigation header
│   └── Layout.jsx       # Page layout wrapper
├── pages/               # Page components
│   ├── Login.jsx        # Login page with validation
│   ├── Register.jsx     # Registration page
│   ├── Dashboard.jsx    # Main dashboard
│   ├── Courses.jsx      # Course listing with filters
│   ├── CourseDetails.jsx # Individual course view
│   └── Profile.jsx      # User profile management
├── data/                # Mock data and state
│   ├── dummyUser.js     # User data and auth state
│   └── dummyCourses.js  # Course data by semester
├── routes/              # Routing configuration
│   └── AppRoutes.jsx    # Route definitions and protection
├── App.jsx              # Main app component
├── main.jsx             # App entry point
└── index.css            # Tailwind imports and custom styles
```

## Content Masking Implementation

### Locked Course Protection
- **Conditional Rendering**: Locked courses show placeholder content only
- **DOM Security**: Sensitive course data is not rendered in locked state
- **Visual Masking**: Blur overlays with lock icons and messages
- **Interaction Prevention**: Pointer events disabled on locked content

### Semester Access Control
- **Progressive Unlocking**: Students must complete previous semesters
- **Visual Feedback**: Clear indication of locked vs unlocked content
- **Access Guards**: JavaScript validation prevents unauthorized access

## Setup Instructions

### Prerequisites
- Node.js 16+ and npm/yarn
- Modern web browser

### Installation

1. **Clone or download the project files**

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser and navigate to:** `http://localhost:5173`

### Production Build

1. Create `.env` in project root with:
```
VITE_API_URL=http://localhost:5000
```
2. Build and preview:
```
npm ci
npm run build
npm run preview
```

### Demo Credentials

For testing the application, use any valid email and password combination:
- **Email:** Any valid email format (e.g., test@example.com)
- **Password:** Any password with 6+ characters

## Key Features Explained

### Content Masking System
The application implements a sophisticated content masking system:

1. **Course Level Masking**: Entire courses are hidden when semester is locked
2. **Lesson Level Masking**: Individual lessons require sequential completion
3. **Visual Indicators**: Blur effects and lock icons clearly show restricted content
4. **Data Security**: No sensitive information is rendered in locked states

### Responsive Design
- **Mobile First**: Optimized for mobile devices with progressive enhancement
- **Breakpoints**: Custom responsive breakpoints for all screen sizes
- **Touch Friendly**: Large touch targets and swipe-friendly interfaces

### Performance Optimizations
- **Lazy Loading**: Components load efficiently
- **Optimized Images**: Proper image sizing and loading
- **Smooth Animations**: Hardware-accelerated CSS transitions

## Customization

### Color Theme
The red color theme can be customized in `tailwind.config.js`:

```javascript
colors: {
  primary: {
    // Update these values to change the theme
    600: '#DC2626', // Main red color
    700: '#B91C1C', // Darker red for hover states
    // ... other shades
  }
}
```

### Course Data
Courses are now served from the backend MySQL database. Frontend pages fetch from the API instead of `src/data/dummyCourses.js`.

Backend API endpoints:
- `GET /api/courses?semester=1` — list courses for a semester
- `GET /api/courses/:id` — get a single course by id

Set the frontend API base in `project/.env`:
```
VITE_API_URL=http://localhost:5000
```

Backend environment (in `backend/.env`):
```
DB_HOST=localhost
DB_NAME=lesuccess
DB_USER=root
DB_PASS=yourpassword
PORT=5000
```

Seed courses from `backend/`:
```
npm run seed:courses
```

### User Data
Update `src/data/dummyUser.js` to customize user information and unlocked semesters.

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## License

This project is open source and available under the [MIT License](LICENSE).

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

---

**Note:** This is a frontend-only demonstration with mock data. In a production environment, you would integrate with a real backend API for authentication, course data, and user management.