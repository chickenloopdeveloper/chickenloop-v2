import { useAuth } from "@/_core/hooks/useAuth";
import { APP_LOGO, APP_TITLE, getLoginUrl } from "@/const";
import { Button } from "./ui/button";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { User, LogOut } from "lucide-react";

export default function Header() {
  const { user, isAuthenticated } = useAuth();
  const logoutMutation = trpc.auth.logout.useMutation();

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    window.location.href = "/";
  };

  const isRecruiter = user?.role === "recruiter";
  const isApplicant = user?.role === "applicant";

  return (
    <header className="border-b bg-white sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/">
            <a className="flex items-center gap-2 text-xl font-bold text-blue-600 hover:text-blue-700">
              <img src={APP_LOGO} alt={APP_TITLE} className="h-10 w-10" />
              <span className="hidden sm:inline">{APP_TITLE}</span>
            </a>
          </Link>

          <nav className="flex items-center gap-6">
            <Link href="/">
              <a className="text-gray-700 hover:text-blue-600 font-medium">Home</a>
            </Link>
            <Link href="/jobs">
              <a className="text-gray-700 hover:text-blue-600 font-medium">Find Job</a>
            </Link>

            {isAuthenticated ? (
              <>
                {isRecruiter && (
                  <>
                    <Link href="/post-job">
                      <a className="text-gray-700 hover:text-blue-600 font-medium">Post Job</a>
                    </Link>
                    <Link href="/my-jobs">
                      <a className="text-gray-700 hover:text-blue-600 font-medium">My Jobs</a>
                    </Link>
                    <Link href="/recruiter-dashboard">
                      <a className="text-gray-700 hover:text-blue-600 font-medium">Dashboard</a>
                    </Link>
                    <Link href="/search-resumes">
                      <a className="text-gray-700 hover:text-blue-600 font-medium">Search CVs</a>
                    </Link>
                  </>
                )}

                {isApplicant && (
                  <Link href="/post-resume">
                    <a className="text-gray-700 hover:text-blue-600 font-medium">Post Resume</a>
                  </Link>
                )}

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <User className="h-4 w-4 mr-2" />
                      {user?.name || "My Account"}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <Link href="/profile">
                      <DropdownMenuItem>Profile</DropdownMenuItem>
                    </Link>
                    <DropdownMenuItem onClick={handleLogout}>
                      <LogOut className="h-4 w-4 mr-2" />
                      Log out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                <Link href="/post-job">
                  <a className="text-gray-700 hover:text-blue-600 font-medium">Post Job</a>
                </Link>
                <Link href="/post-resume">
                  <a className="text-gray-700 hover:text-blue-600 font-medium">Post Resume</a>
                </Link>
                <Button asChild size="sm">
                  <a href={getLoginUrl()}>Log in</a>
                </Button>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
