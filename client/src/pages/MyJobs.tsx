import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Loader2, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Link } from "wouter";

export default function MyJobs() {
  const { user, loading: authLoading } = useAuth();
  const [selectedJobs, setSelectedJobs] = useState<number[]>([]);
  const utils = trpc.useUtils();

  const { data: jobsData, isLoading } = trpc.jobs.myJobs.useQuery();

  const deleteMutation = trpc.jobs.softDelete.useMutation({
    onSuccess: () => {
      toast.success(`${selectedJobs.length} job(s) deleted successfully`);
      setSelectedJobs([]);
      utils.jobs.myJobs.invalidate();
    },
    onError: (error: any) => {
      toast.error(`Failed to delete jobs: ${error.message}`);
    },
  });

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <h1 className="text-2xl font-bold">Please log in to view your jobs</h1>
        <Button asChild>
          <a href={getLoginUrl()}>Log In</a>
        </Button>
      </div>
    );
  }

  const myJobs = jobsData?.jobs || [];

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedJobs(myJobs.map((job: any) => job.id));
    } else {
      setSelectedJobs([]);
    }
  };

  const handleSelectJob = (jobId: number, checked: boolean) => {
    if (checked) {
      setSelectedJobs([...selectedJobs, jobId]);
    } else {
      setSelectedJobs(selectedJobs.filter((id) => id !== jobId));
    }
  };

  const handleDelete = () => {
    if (selectedJobs.length === 0) {
      toast.error("Please select at least one job to delete");
      return;
    }

    if (confirm(`Are you sure you want to delete ${selectedJobs.length} job(s)?`)) {
      deleteMutation.mutate({ ids: selectedJobs });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">My Posted Jobs</h1>
          <Button asChild>
            <Link href="/post-job">Post New Job</Link>
          </Button>
        </div>

        {myJobs.length === 0 ? (
          <Card className="p-12 text-center">
            <p className="text-gray-500 mb-4">You haven't posted any jobs yet</p>
            <Button asChild>
              <Link href="/post-job">Post Your First Job</Link>
            </Button>
          </Card>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4 bg-white p-4 rounded-lg border">
              <div className="flex items-center gap-3">
                <Checkbox
                  checked={selectedJobs.length === myJobs.length && myJobs.length > 0}
                  onCheckedChange={handleSelectAll}
                />
                <span className="text-sm text-gray-600">
                  {selectedJobs.length > 0
                    ? `${selectedJobs.length} job(s) selected`
                    : "Select all"}
                </span>
              </div>
              <Button
                variant="destructive"
                onClick={handleDelete}
                disabled={selectedJobs.length === 0 || deleteMutation.isPending}
              >
                {deleteMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete Selected
                  </>
                )}
              </Button>
            </div>

            <div className="space-y-3">
              {myJobs.map((job: any) => (
                <Card key={job.id} className="p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-4">
                    <Checkbox
                      checked={selectedJobs.includes(job.id)}
                      onCheckedChange={(checked) => handleSelectJob(job.id, checked as boolean)}
                    />
                    <div className="flex-1">
                      <Link href={`/job/${job.slug}`}>
                        <h3 className="text-lg font-semibold hover:text-primary cursor-pointer">
                          {job.title}
                        </h3>
                      </Link>
                      <p className="text-sm text-gray-600 mt-1">
                        {job.city && `${job.city}, `}
                        {job.country}
                      </p>
                      <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                        <span>Posted {job.postedAgo}</span>
                        <span>•</span>
                        <span>{job.viewCount || 0} views</span>
                        <span>•</span>
                        <span className="capitalize">{job.status}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/job/${job.slug}`}>View</Link>
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
