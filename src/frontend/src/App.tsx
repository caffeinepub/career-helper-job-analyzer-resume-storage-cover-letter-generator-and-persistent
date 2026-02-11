import { RouterProvider, createRouter, createRoute, createRootRoute, Outlet } from '@tanstack/react-router';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import AuthGate from './components/AuthGate';
import AppLayout from './components/AppLayout';
import Dashboard from './pages/Dashboard';
import ResumePage from './pages/ResumePage';
import JobAnalyzerPage from './pages/JobAnalyzerPage';
import CoverLetterPage from './pages/CoverLetterPage';
import ChatbotPage from './pages/ChatbotPage';

// Root route with layout
const rootRoute = createRootRoute({
  component: () => (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <AuthGate>
        <AppLayout>
          <Outlet />
        </AppLayout>
      </AuthGate>
      <Toaster />
    </ThemeProvider>
  ),
});

// Define routes
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: Dashboard,
});

const resumeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/resume',
  component: ResumePage,
});

const jobAnalyzerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/jobs',
  component: JobAnalyzerPage,
});

const coverLetterRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/cover-letters',
  component: CoverLetterPage,
});

const chatbotRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/chatbot',
  component: ChatbotPage,
});

// Create route tree
const routeTree = rootRoute.addChildren([
  indexRoute,
  resumeRoute,
  jobAnalyzerRoute,
  coverLetterRoute,
  chatbotRoute,
]);

// Create router
const router = createRouter({ routeTree });

// Register router for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
