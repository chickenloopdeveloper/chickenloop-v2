import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import JobListings from "./pages/JobListings";
import JobDetail from "./pages/JobDetail";
import PostJob from "./pages/PostJob";
import RecruiterDashboard from "./pages/RecruiterDashboard";
import UserProfile from "./pages/UserProfile";
import CompanyProfile from "./pages/CompanyProfile";
import PostResume from "./pages/PostResume";
import Contact from "./pages/Contact";
import SearchResumes from "./pages/SearchResumes";
import MyJobs from "./pages/MyJobs";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/jobs" component={JobListings} />
      <Route path="/job/:slug" component={JobDetail} />
      <Route path="/post-job" component={PostJob} />
      <Route path="/recruiter-dashboard" component={RecruiterDashboard} />
      <Route path="/my-jobs" component={MyJobs} />
      <Route path="/profile" component={UserProfile} />
      <Route path="/company/:id" component={CompanyProfile} />
      <Route path="/post-resume" component={PostResume} />
      <Route path="/search-resumes" component={SearchResumes} />
      <Route path="/contact" component={Contact} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
