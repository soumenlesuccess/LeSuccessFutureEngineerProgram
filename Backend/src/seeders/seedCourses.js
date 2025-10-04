// src/seeders/seedCourses.js

const sequelize = require('../config/db');
const Course = require('../models/Course');
const Video = require('../models/Video');

// One course per phase (1–10)
const coursesByPhase = {
  1: [
    {
      id: 1,
      phase: 1,
      title: 'LeSuccess – Campus to Corporate Program (Online) - Phase 1: Communication & Soft Skills',
      description: 'Strong Basics & Confidence',
      duration: '95 hours',
      status: 'not-started',
      progress: 0,
      tags: ['Communication', 'Soft Skills', 'Aptitude', 'Foundation'],
      thumbnail: 'https://picsum.photos/seed/ls1/600/360',
      prerequisites: [],
      lessons: [
        {
          id: 1,
          title: 'Communication & Soft Skills',
          details: [
            'English fluency, public speaking, team communication',
            'Professional email writing & workplace etiquette',
          ],
          hours: 75,
          completed: false,
          unlocked: true,
          videos: [
            {
              id: 1,
              title: 'Introduction to Communication Skills',
              url: 'https://www.w3schools.com/html/mov_bbb.mp4',
              duration: 1010,
              completed: false,
              watchedDuration: 0,
              thumbnail: 'https://picsum.photos/seed/vid1/600/360',
            },
            {
              id: 2,
              title: 'Public Speaking Fundamentals',
              url: 'https://samplelib.com/lib/preview/mp4/sample-5s.mp4',
              duration: 930,
              completed: false,
              watchedDuration: 0,
              thumbnail: 'https://picsum.photos/seed/vid2/600/360',
            },
            {
              id: 3,
              title: 'Professional Email Writing',
              url: 'https://samplelib.com/lib/preview/mp4/sample-10s.mp4',
              duration: 1689,
              completed: false,
              watchedDuration: 0,
              thumbnail: 'https://picsum.photos/seed/vid3/600/360',
            },
          ],
        },
      ],
      syllabus: [
        'Improved communication & confidence',
        'Strong foundation for future learning',
        'Assessment + Course Completion Certificate (Foundation Level)',
      ],
    },
  ],
  2: [
    {
      id: 2,
      phase: 2,
      title: 'LeSuccess – Campus to Corporate Program (Online) - Phase 2: Aptitude Training (Foundation)',
      description: 'Basics of logical reasoning, problem solving, and speed maths',
      duration: '20 hours',
      status: 'not-started',
      progress: 0,
      tags: ['Aptitude', 'Foundation'],
      thumbnail: 'https://picsum.photos/seed/ls1b/600/360',
      prerequisites: [],
      lessons: [
        {
          id: 2,
          title: 'Aptitude Training (Foundation)',
          details: [
            'Basics of logical reasoning, problem solving, and speed maths',
          ],
          hours: 20,
          completed: false,
          unlocked: false,
          videos: [
            {
              id: 4,
              title: 'Logical Reasoning Basics',
              url: 'https://www.w3schools.com/html/mov_bbb.mp4',
              duration: 1010,
              completed: false,
              watchedDuration: 0,
              thumbnail: 'https://picsum.photos/seed/vid4/600/360',
            },
            {
              id: 5,
              title: 'Problem Solving Techniques',
              url: 'https://samplelib.com/lib/preview/mp4/sample-5s.mp4',
              duration: 930,
              completed: false,
              watchedDuration: 0,
              thumbnail: 'https://picsum.photos/seed/vid5/600/360',
            },
          ],
        },
      ],
      syllabus: [
        'Basics of logical reasoning & speed maths',
        'Foundation for future coding and assessments',
      ],
    },
  ],
  3: [
    {
      id: 3,
      phase: 3,
      title: 'LeSuccess – Campus to Corporate Program (Online) - Phase 3: Skill Development',
      description: 'Coding + Logical Thinking',
      duration: '130 hours',
      status: 'not-started',
      progress: 0,
      tags: ['Aptitude', 'Frontend Development', 'Coding'],
      thumbnail: 'https://picsum.photos/seed/ls2/600/360',
      prerequisites: [1, 2],
      lessons: [
        {
          id: 1,
          title: 'Aptitude Training (Advanced)',
          details: ['Competitive problem-solving & corporate test prep'],
          hours: 30,
          completed: false,
          unlocked: true,
          videos: [
            {
              id: 6,
              title: 'Advanced Problem Solving',
              url: 'https://www.w3schools.com/html/mov_bbb.mp4',
              duration: 1010,
              completed: false,
              watchedDuration: 0,
              thumbnail: 'https://picsum.photos/seed/vid6/600/360',
            },
          ],
        },
      ],
      syllabus: [
        'Can build small web projects',
        'Sharp aptitude skills for placement exams',
      ],
    },
  ],
  4: [
    {
      id: 4,
      phase: 4,
      title: 'LeSuccess – Campus to Corporate Program (Online) - Phase 4: Frontend Development Basics',
      description: 'HTML, CSS, JavaScript fundamentals',
      duration: '100 hours',
      status: 'not-started',
      progress: 0,
      tags: ['HTML', 'CSS', 'JavaScript'],
      thumbnail: 'https://picsum.photos/seed/ls3/600/360',
      prerequisites: [3],
      lessons: [
        {
          id: 2,
          title: 'Frontend Development',
          details: ['HTML structure, CSS styling, basic JavaScript'],
          hours: 100,
          completed: false,
          unlocked: false,
          videos: [
            {
              id: 7,
              title: 'HTML Basics',
              url: 'https://samplelib.com/lib/preview/mp4/sample-5s.mp4',
              duration: 930,
              completed: false,
              watchedDuration: 0,
              thumbnail: 'https://picsum.photos/seed/vid7/600/360',
            },
          ],
        },
      ],
      syllabus: [
        'Build simple static web pages',
        'Understand styling and DOM manipulation',
      ],
    },
  ],
  5: [
    {
      id: 5,
      phase: 5,
      title: 'LeSuccess – Campus to Corporate Program (Online) - Phase 5: React & Modern JS',
      description: 'React fundamentals and ES6+ features',
      duration: '120 hours',
      status: 'not-started',
      progress: 0,
      tags: ['React', 'JavaScript', 'ES6+'],
      thumbnail: 'https://picsum.photos/seed/ls4/600/360',
      prerequisites: [4],
      lessons: [
        {
          id: 3,
          title: 'React Basics',
          details: ['Components, props, state, hooks'],
          hours: 80,
          completed: false,
          unlocked: true,
          videos: [
            {
              id: 8,
              title: 'Intro to React',
              url: 'https://samplelib.com/lib/preview/mp4/sample-10s.mp4',
              duration: 1689,
              completed: false,
              watchedDuration: 0,
              thumbnail: 'https://picsum.photos/seed/vid8/600/360',
            },
          ],
        },
      ],
      syllabus: [
        'Build dynamic UIs with React',
        'State management with hooks',
      ],
    },
  ],
  6: [
    {
      id: 6,
      phase: 6,
      title: 'LeSuccess – Campus to Corporate Program (Online) - Phase 6: Backend Development Basics',
      description: 'Node.js, Express.js Introduction',
      duration: '100 hours',
      status: 'not-started',
      progress: 0,
      tags: ['Node.js', 'Express', 'API Development'],
      thumbnail: 'https://picsum.photos/seed/ls5/600/360',
      prerequisites: [5],
      lessons: [
        {
          id: 4,
          title: 'API Development with Express',
          details: ['Routing, controllers, middleware'],
          hours: 100,
          completed: false,
          unlocked: true,
          videos: [
            {
              id: 9,
              title: 'Express Crash Course',
              url: 'https://www.w3schools.com/html/mov_bbb.mp4',
              duration: 1010,
              completed: false,
              watchedDuration: 0,
              thumbnail: 'https://picsum.photos/seed/vid9/600/360',
            },
          ],
        },
      ],
      syllabus: [
        'Build RESTful APIs',
        'Understand server-side JavaScript',
      ],
    },
  ],
  7: [
    {
      id: 7,
      phase: 7,
      title: 'LeSuccess – Campus to Corporate Program (Online) - Phase 7: Databases & ORM',
      description: 'MySQL, Sequelize basics',
      duration: '80 hours',
      status: 'not-started',
      progress: 0,
      tags: ['MySQL', 'Sequelize', 'Databases'],
      thumbnail: 'https://picsum.photos/seed/ls6/600/360',
      prerequisites: [6],
      lessons: [
        {
          id: 5,
          title: 'Database Fundamentals',
          details: ['Schemas, queries, associations'],
          hours: 80,
          completed: false,
          unlocked: true,
          videos: [
            {
              id: 10,
              title: 'Sequelize ORM Overview',
              url: 'https://samplelib.com/lib/preview/mp4/sample-5s.mp4',
              duration: 930,
              completed: false,
              watchedDuration: 0,
              thumbnail: 'https://picsum.photos/seed/vid10/600/360',
            },
          ],
        },
      ],
      syllabus: [
        'Design relational schemas',
        'Use ORM for data access',
      ],
    },
  ],
  8: [
    {
      id: 8,
      phase: 8,
      title: 'LeSuccess – Campus to Corporate Program (Online) - Phase 8: Authentication & Security',
      description: 'JWT, OAuth, best practices',
      duration: '70 hours',
      status: 'not-started',
      progress: 0,
      tags: ['Security', 'JWT', 'Auth'],
      thumbnail: 'https://picsum.photos/seed/ls7/600/360',
      prerequisites: [7],
      lessons: [
        {
          id: 6,
          title: 'Secure Your APIs',
          details: ['JWT auth, password hashing'],
          hours: 70,
          completed: false,
          unlocked: true,
          videos: [
            {
              id: 11,
              title: 'JWT Authentication',
              url: 'https://samplelib.com/lib/preview/mp4/sample-10s.mp4',
              duration: 1689,
              completed: false,
              watchedDuration: 0,
              thumbnail: 'https://picsum.photos/seed/vid11/600/360',
            },
          ],
        },
      ],
      syllabus: [
        'Implement token-based auth',
        'Protect routes and data',
      ],
    },
  ],
  9: [
    {
      id: 9,
      phase: 9,
      title: 'LeSuccess – Campus to Corporate Program (Online) - Phase 9: Deployment & DevOps',
      description: 'Docker, CI/CD basics',
      duration: '60 hours',
      status: 'not-started',
      progress: 0,
      tags: ['Docker', 'CI/CD', 'DevOps'],
      thumbnail: 'https://picsum.photos/seed/ls8/600/360',
      prerequisites: [8],
      lessons: [
        {
          id: 7,
          title: 'Containerization & CI/CD',
          details: ['Docker setup, GitHub Actions'],
          hours: 60,
          completed: false,
          unlocked: true,
          videos: [
            {
              id: 12,
              title: 'Docker Crash Course',
              url: 'https://www.w3schools.com/html/mov_bbb.mp4',
              duration: 1010,
              completed: false,
              watchedDuration: 0,
              thumbnail: 'https://picsum.photos/seed/vid12/600/360',
            },
          ],
        },
      ],
      syllabus: [
        'Containerize applications',
        'Automate deployments',
      ],
    },
  ],
  10: [
    {
      id: 10,
      phase: 10,
      title: 'LeSuccess – Campus to Corporate Program (Online) - Phase 10: Capstone Project & Certification',
      description: 'Final project and certificate',
      duration: '100 hours',
      status: 'not-started',
      progress: 0,
      tags: ['Project', 'Capstone', 'Certification'],
      thumbnail: 'https://picsum.photos/seed/ls9/600/360',
      prerequisites: [9],
      lessons: [
        {
          id: 8,
          title: 'Build Your Capstone',
          details: ['End-to-end project'],
          hours: 100,
          completed: false,
          unlocked: true,
          videos: [
            {
              id: 13,
              title: 'Capstone Guide',
              url: 'https://samplelib.com/lib/preview/mp4/sample-5s.mp4',
              duration: 930,
              completed: false,
              watchedDuration: 0,
              thumbnail: 'https://picsum.photos/seed/vid13/600/360',
            },
          ],
        },
      ],
      syllabus: [
        'Deliver a full-stack project',
        'Earn your final certificate',
      ],
    },
  ],
};

async function seed() {
  try {
    // Ensure Course model defines 'phase' instead of 'semester'
    await sequelize.sync();
    const allCourses = Object.values(coursesByPhase).flat();
    for (const course of allCourses) {
      const [row] = await Course.upsert({ ...course, price: 1 });
      const lessons = Array.isArray(course.lessons) ? course.lessons : [];
      for (const lesson of lessons) {
        for (const v of (lesson.videos || [])) {
          await Video.upsert({
            courseId: course.id,
            lessonId: lesson.id,
            title: v.title,
            mimeType: 'video/mp4',
            sizeBytes: 0,
            storagePath: v.url,
            duration: v.duration || 0,
            thumbnailPath: v.thumbnail || null,
          });
        }
      }
    }
    console.log('Courses seeded successfully');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

seed();
