import React, { Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Footer from './components/Footer';
import GlobalBackground from './components/GlobalBackground';
import PageLoader from './components/PageLoader';

import ProtectedRoute from './components/ProtectedRoute';

// Lazy-loaded auxiliary widgets
const ChatWidget = React.lazy(() => import('./components/ChatWidget'));
const ScrollToTop = React.lazy(() => import('./components/ScrollToTop'));

// Lazy-loaded below-fold public sections
const About = React.lazy(() => import('./components/About'));
const Skills = React.lazy(() => import('./components/Skills'));
const Projects = React.lazy(() => import('./components/Projects'));
const Education = React.lazy(() => import('./components/Education'));
const Trainings = React.lazy(() => import('./components/Trainings'));
const Contact = React.lazy(() => import('./components/Contact'));
const ProjectDetails = React.lazy(() => import('./pages/ProjectDetails'));

// Aura CMS Admin pages
const AdminLogin = React.lazy(() => import('./pages/admin/Login'));
const DashboardLayout = React.lazy(() => import('./pages/admin/DashboardLayout'));
const ManageProjects = React.lazy(() => import('./pages/admin/ManageProjects'));
const ManageSkills = React.lazy(() => import('./pages/admin/ManageSkills'));
const ManageCertificates = React.lazy(() => import('./pages/admin/ManageCertificates'));
const ManageEducation = React.lazy(() => import('./pages/admin/ManageEducation'));
const ManageAbout = React.lazy(() => import('./pages/admin/ManageAbout'));
const ManageSettings = React.lazy(() => import('./pages/admin/ManageSettings'));
const ManageServices = React.lazy(() => import('./pages/admin/ManageServices'));
const ManageTrainings = React.lazy(() => import('./pages/admin/ManageTrainings'));
const ManageInbox = React.lazy(() => import('./pages/admin/ManageInbox'));

import LazySection from './components/LazySection';

// Shared loading fallback
const SectionLoader = () => (
  <div className="min-h-[40vh] w-full flex items-center justify-center">
    <div className="w-8 h-8 border-2 border-border border-t-foreground rounded-full animate-spin" />
  </div>
);

function Portfolio() {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <PageLoader />
      <GlobalBackground />
      <Navbar />
      <main className="relative z-10">
        <Hero />
        <LazySection sectionId="about" minHeight="500px">
          <Suspense fallback={<SectionLoader />}>
            <About />
          </Suspense>
        </LazySection>
        <LazySection sectionId="trainings" minHeight="500px">
          <Suspense fallback={<SectionLoader />}>
            <Trainings />
          </Suspense>
        </LazySection>
        <LazySection sectionId="skills" minHeight="600px">
          <Suspense fallback={<SectionLoader />}>
            <Skills />
          </Suspense>
        </LazySection>
        <LazySection sectionId="projects" minHeight="600px">
          <Suspense fallback={<SectionLoader />}>
            <Projects />
          </Suspense>
        </LazySection>
        <LazySection sectionId="education" minHeight="500px">
          <Suspense fallback={<SectionLoader />}>
            <Education />
          </Suspense>
        </LazySection>
        <LazySection sectionId="contact" minHeight="500px">
          <Suspense fallback={<SectionLoader />}>
            <Contact />
          </Suspense>
        </LazySection>
      </main>
      <Footer />
      <Suspense fallback={null}>
        <ScrollToTop />
        <ChatWidget />
      </Suspense>
    </div>
  );
}

function App() {
  return (
    <Suspense fallback={<SectionLoader />}>
      <Routes>
        {/* Public Portfolio Route */}
        <Route path="/" element={<Portfolio />} />

        {/* Project Details Page */}
        <Route path="/projects/:id" element={<ProjectDetails />} />

        {/* Aura CMS Admin Authentication */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Redirect /admin to /admin/dashboard/projects */}
        <Route path="/admin" element={<Navigate to="/admin/dashboard/projects" replace />} />

        {/* Aura CMS Protected Dashboard Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard/projects" replace />} />
          <Route path="projects" element={<ManageProjects />} />
          <Route path="skills" element={<ManageSkills />} />
          <Route path="certificates" element={<ManageCertificates />} />
          <Route path="education" element={<ManageEducation />} />
          <Route path="about" element={<ManageAbout />} />
          <Route path="settings" element={<ManageSettings />} />
          <Route path="services" element={<ManageServices />} />
          <Route path="trainings" element={<ManageTrainings />} />
          <Route path="inbox" element={<ManageInbox />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;