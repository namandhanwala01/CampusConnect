// backend/scripts/seed.js
// ─────────────────────────────────────────────────────────────────────────────
// SEED SCRIPT — CampusConnect
//
// DO NOT RUN THIS SCRIPT AUTOMATICALLY.
//
// Prerequisites:
//   1. Create backend/.env from backend/.env.example
//   2. Set MONGODB_URI to your MongoDB Atlas connection string
//   3. Set JWT_SECRET to a secure random string
//
// Run command (from the backend/ directory):
//   node scripts/seed.js
//
// ─────────────────────────────────────────────────────────────────────────────

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Opportunity = require('../models/Opportunity');
const Application = require('../models/Application');

const seed = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri || uri === 'YOUR_MONGODB_CONNECTION_STRING') {
    console.error('\n❌ MONGODB_URI is not configured in backend/.env\n');
    console.error('   1. Copy backend/.env.example to backend/.env');
    console.error('   2. Set your MongoDB Atlas connection string\n');
    process.exit(1);
  }

  console.log('🌱 Connecting to MongoDB...');
  await mongoose.connect(uri);
  console.log('✅ Connected\n');

  // Clear existing data
  console.log('🗑️  Clearing existing data...');
  await Promise.all([
    User.deleteMany({}),
    Opportunity.deleteMany({}),
    Application.deleteMany({}),
  ]);

  // ── Create Admin ──────────────────────────────────────────────────────────
  console.log('👤 Creating admin user...');
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@campusconnect.com',
    password: 'Admin@123',
    role: 'admin',
    profile: { bio: 'Platform Administrator' },
  });

  // ── Create Students ───────────────────────────────────────────────────────
  console.log('🎓 Creating demo students...');
  const studentsData = [
    { name: 'Priya Sharma', email: 'priya@student.com', college: 'IIT Delhi', degree: 'B.Tech', branch: 'Computer Science', year: 3, cgpa: 8.7, skills: ['React', 'Node.js', 'Python', 'MongoDB'] },
    { name: 'Rahul Verma', email: 'rahul@student.com', college: 'NIT Trichy', degree: 'B.Tech', branch: 'Electronics', year: 4, cgpa: 7.9, skills: ['C++', 'VLSI', 'Embedded Systems'] },
    { name: 'Ananya Singh', email: 'ananya@student.com', college: 'BITS Pilani', degree: 'B.E.', branch: 'Mechanical', year: 2, cgpa: 8.2, skills: ['CAD', 'MATLAB', 'Solidworks'] },
    { name: 'Karan Mehta', email: 'karan@student.com', college: 'VIT Vellore', degree: 'B.Tech', branch: 'Information Technology', year: 3, cgpa: 7.5, skills: ['Java', 'Spring Boot', 'SQL', 'AWS'] },
    { name: 'Sneha Reddy', email: 'sneha@student.com', college: 'Manipal Institute of Technology', degree: 'B.Tech', branch: 'Computer Science', year: 4, cgpa: 9.1, skills: ['Machine Learning', 'Python', 'TensorFlow', 'Data Science'] },
  ];

  const students = await User.create(
    studentsData.map((s) => ({
      name: s.name,
      email: s.email,
      password: 'Student@123',
      role: 'student',
      profile: {
        college: s.college,
        degree: s.degree,
        branch: s.branch,
        year: s.year,
        cgpa: s.cgpa,
        skills: s.skills,
        bio: `${s.degree} student at ${s.college}, passionate about technology.`,
      },
    }))
  );

  // ── Create Opportunities ──────────────────────────────────────────────────
  console.log('💼 Creating sample opportunities...');
  const opportunitiesData = [
    {
      title: 'Software Development Intern',
      company: 'Google',
      type: 'internship',
      location: 'Bangalore',
      locationType: 'hybrid',
      description: 'Work with Google\'s engineering team on cutting-edge products. You will contribute to real products used by billions of people worldwide. This is a 12-week summer internship program.',
      requirements: 'Strong programming skills in one or more languages (Python, Java, C++, JavaScript). Data Structures and Algorithms knowledge. Good communication skills.',
      responsibilities: 'Design and implement scalable software solutions. Collaborate with senior engineers. Write clean, maintainable code with tests.',
      stipend: '₹80,000/month',
      duration: '12 weeks',
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      skills: ['Python', 'Java', 'Data Structures', 'Algorithms'],
      openings: 10,
      status: 'active',
      eligibility: { minCGPA: 7.5, years: [2, 3, 4] },
    },
    {
      title: 'Frontend Developer',
      company: 'Flipkart',
      type: 'job',
      location: 'Bangalore',
      locationType: 'onsite',
      description: 'Build delightful user interfaces for India\'s largest e-commerce platform. Join the frontend team to create performant, accessible, and beautiful web applications.',
      requirements: 'Proficiency in React.js, TypeScript. Knowledge of web performance optimization. 0-2 years of experience.',
      responsibilities: 'Build and maintain React components. Optimize application performance. Work with design and backend teams.',
      salary: '₹12-18 LPA',
      deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
      skills: ['React', 'TypeScript', 'CSS', 'JavaScript'],
      openings: 5,
      status: 'active',
      eligibility: { minCGPA: 7.0 },
    },
    {
      title: 'Data Science Intern',
      company: 'Amazon',
      type: 'internship',
      location: 'Hyderabad',
      locationType: 'remote',
      description: 'Work on ML models and data pipelines at Amazon\'s Data Science team. Apply machine learning techniques to solve real business problems.',
      requirements: 'Strong Python programming. Knowledge of ML frameworks (scikit-learn, TensorFlow/PyTorch). Statistics background.',
      stipend: '₹70,000/month',
      duration: '6 months',
      deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
      skills: ['Python', 'Machine Learning', 'TensorFlow', 'SQL'],
      openings: 8,
      status: 'active',
      eligibility: { minCGPA: 8.0, branches: ['Computer Science', 'Information Technology', 'Data Science'] },
    },
    {
      title: 'Backend Engineer',
      company: 'Razorpay',
      type: 'job',
      location: 'Bangalore',
      locationType: 'hybrid',
      description: 'Join Razorpay\'s engineering team to build the payment infrastructure that powers India\'s digital economy. Work on high-scale, distributed systems.',
      requirements: 'Proficiency in Go or Java. Experience with microservices. Database design knowledge.',
      salary: '₹15-25 LPA',
      deadline: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      skills: ['Go', 'Java', 'Microservices', 'AWS'],
      openings: 3,
      status: 'active',
    },
    {
      title: 'UI/UX Design Intern',
      company: 'Swiggy',
      type: 'internship',
      location: 'Bangalore',
      locationType: 'onsite',
      description: 'Design beautiful and intuitive user experiences for Swiggy\'s food delivery platform. Work closely with product and engineering teams.',
      requirements: 'Proficiency in Figma. Portfolio of design projects. Understanding of user research methods.',
      stipend: '₹40,000/month',
      duration: '3 months',
      deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
      skills: ['Figma', 'UI Design', 'User Research', 'Prototyping'],
      openings: 4,
      status: 'active',
    },
    {
      title: 'Full Stack Developer',
      company: 'Zomato',
      type: 'job',
      location: 'Gurugram',
      locationType: 'hybrid',
      description: 'Build end-to-end features for Zomato\'s restaurant discovery and ordering platform. Full ownership of features from design to production.',
      requirements: 'Experience with React and Node.js. Database design. RESTful API development.',
      salary: '₹10-16 LPA',
      deadline: new Date(Date.now() + 50 * 24 * 60 * 60 * 1000),
      skills: ['React', 'Node.js', 'MongoDB', 'Redis'],
      openings: 6,
      status: 'active',
    },
  ];

  const opportunities = await Opportunity.create(
    opportunitiesData.map((o) => ({ ...o, postedBy: admin._id }))
  );

  // ── Create Sample Applications ────────────────────────────────────────────
  console.log('📝 Creating sample applications...');
  const applicationsData = [
    { student: students[0]._id, opportunity: opportunities[0]._id, status: 'shortlisted', coverLetter: 'I am a passionate CS student with strong React skills...' },
    { student: students[0]._id, opportunity: opportunities[1]._id, status: 'pending', coverLetter: 'I have been building React applications for 2 years...' },
    { student: students[1]._id, opportunity: opportunities[0]._id, status: 'under_review', coverLetter: 'Strong background in algorithms and data structures...' },
    { student: students[2]._id, opportunity: opportunities[4]._id, status: 'accepted', coverLetter: 'Passionate UI/UX designer with strong Figma skills...' },
    { student: students[3]._id, opportunity: opportunities[1]._id, status: 'rejected', coverLetter: 'Java developer looking to transition to frontend...' },
    { student: students[4]._id, opportunity: opportunities[2]._id, status: 'pending', coverLetter: 'ML enthusiast with published research papers...' },
    { student: students[4]._id, opportunity: opportunities[0]._id, status: 'pending', coverLetter: 'Strong background in software engineering...' },
  ];

  await Application.create(
    applicationsData.map((a) => ({
      ...a,
      statusHistory: [{ status: a.status, changedAt: new Date() }],
    }))
  );

  console.log('\n' + '═'.repeat(50));
  console.log('✅ SEED COMPLETED SUCCESSFULLY!');
  console.log('═'.repeat(50));
  console.log('\n📋 Created:');
  console.log(`   👤 Admin:        1`);
  console.log(`   🎓 Students:     ${students.length}`);
  console.log(`   💼 Opportunities: ${opportunities.length}`);
  console.log(`   📝 Applications: ${applicationsData.length}`);
  console.log('\n🔑 Login credentials:');
  console.log('   Admin:   admin@campusconnect.com  / Admin@123');
  console.log('   Student: priya@student.com        / Student@123');
  console.log('   Student: rahul@student.com        / Student@123');
  console.log('   (All demo students use password: Student@123)');
  console.log('═'.repeat(50) + '\n');

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error('\n❌ Seed failed:', err.message);
  mongoose.disconnect();
  process.exit(1);
});
