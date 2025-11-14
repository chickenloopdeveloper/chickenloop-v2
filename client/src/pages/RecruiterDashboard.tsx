import { Link } from "wouter";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Eye, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function RecruiterDashboard() {
  const { user, isAuthenticated } = useAuth();
  const utils = trpc.useUtils();

  const { data: jobs, isLoading } = trpc.jobs.myJobs.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const deleteJobMutation = trpc.jobs.delete.useMutation({
    onSuccess: () => {
      toast.success("Job deleted successfully");
      utils.jobs.myJobs.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to delete job");
    },
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 py-8">
          <div className="container mx-auto px-4 text-center">
            <Card className="max-w-md mx-auto">
              <CardContent className="p-8">
                <h2 className="text-2xl font-bold mb-4">Login Required</h2>
                <p className="text-gray-600 mb-6">
                  You need to be logged in as a recruiter to access the dashboard.
                </p>
                <Button asChild className="w-full">
                  <a href={getLoginUrl()}>Log in</a>
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this job?")) {
      deleteJobMutation.mutate({ id });
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-8">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold">Recruiter Dashboard</h1>
            <Button asChild>
              <Link href="/post-job">
                <a>Post New Job</a>
              </Link>
            </Button>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <div className="h-6 bg-gray-200 rounded animate-pulse mb-2" />
                    <div className="h-4 bg-gray-200 rounded animate-pulse w-2/3" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : jobs?.jobs.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <p className="text-gray-600 mb-4">You haven't posted any jobs yet.</p>
                <Button asChild>
                  <Link href="/post-job">
                    <a>Post Your First Job</a>
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {jobs?.jobs.map((job: any) => (
                <Card key={job.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="mb-2">{job.title}</CardTitle>
                        <div className="flex flex-wrap gap-2 text-sm text-gray-600">
                          <span>
                            {job.city ? `${job.city}, ` : ""}
                            {job.country}
                          </span>
                          <span>•</span>
                          <span>Posted {job.postedAgo}</span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Eye className="h-4 w-4" />
                            {job.viewCount} views
                          </span>
                        </div>
                      </div>
                      <Badge variant={job.status === "active" ? "default" : "secondary"}>
                        {job.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-2">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/job/${job.slug}`}>
                          <a>View</a>
                        </Link>
                      </Button>
                      <Button variant="outline" size="sm" disabled>
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(job.id)}
                        disabled={deleteJobMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Delete
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
