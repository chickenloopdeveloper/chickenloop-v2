import { useRoute, Link } from "wouter";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  MapPin,
  Briefcase,
  Calendar,
  DollarSign,
  Award,
  Heart,
  Mail,
  Phone,
  Globe,
  FileText,
} from "lucide-react";
import { toast } from "sonner";
import { Streamdown } from "streamdown";

export default function JobDetail() {
  const [, params] = useRoute("/job/:slug");
  const slug = params?.slug || "";
  const { user, isAuthenticated } = useAuth();

  const { data: job, isLoading } = trpc.jobs.getBySlug.useQuery({ slug });
  const { data: isFavorite, refetch: refetchFavorite } = trpc.favorites.check.useQuery(
    { jobId: job?.id || 0 },
    { enabled: isAuthenticated && !!job }
  );

  const addFavoriteMutation = trpc.favorites.add.useMutation({
    onSuccess: () => {
      toast.success("Added to favorites");
      refetchFavorite();
    },
  });

  const removeFavoriteMutation = trpc.favorites.remove.useMutation({
    onSuccess: () => {
      toast.success("Removed from favorites");
      refetchFavorite();
    },
  });

  const handleToggleFavorite = () => {
    if (!job) return;
    if (isFavorite) {
      removeFavoriteMutation.mutate({ jobId: job.id });
    } else {
      addFavoriteMutation.mutate({ jobId: job.id });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 py-8">
          <div className="container mx-auto px-4">
            <div className="animate-pulse">
              <div className="h-64 bg-gray-200 rounded-lg mb-8" />
              <div className="h-8 bg-gray-200 rounded w-2/3 mb-4" />
              <div className="h-4 bg-gray-200 rounded w-1/3 mb-8" />
              <div className="space-y-4">
                <div className="h-4 bg-gray-200 rounded" />
                <div className="h-4 bg-gray-200 rounded" />
                <div className="h-4 bg-gray-200 rounded w-5/6" />
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 py-8">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-2xl font-bold mb-4">Job not found</h1>
            <Button asChild>
              <Link href="/jobs">
                <a>Back to Jobs</a>
              </Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-8">
        <div className="container mx-auto px-4">
          {/* Hero Image */}
          {job.imageUrl && (
            <div className="h-64 md:h-96 rounded-lg overflow-hidden mb-8">
              <img src={job.imageUrl} alt={job.title} className="w-full h-full object-cover" />
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              <div>
                <h1 className="text-3xl font-bold mb-2">{job.title}</h1>
                <div className="flex flex-wrap items-center gap-2 text-gray-600 mb-4">
                  <span>At {job.company?.name || "Company"}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {job.city ? `${job.city}, ` : ""}
                    {job.country}
                  </span>
                  <span>•</span>
                  <span>Posted {job.postedAgo}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {job.jobType && <Badge variant="secondary">{job.jobType}</Badge>}
                  {job.experienceLevel && <Badge variant="outline">{job.experienceLevel}</Badge>}
                  {job.activities?.map((activity: string) => (
                    <Badge key={activity} variant="default">
                      {activity}
                    </Badge>
                  ))}
                </div>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Job Description</CardTitle>
                </CardHeader>
                <CardContent>
                  <Streamdown>{job.description}</Streamdown>
                </CardContent>
              </Card>

              {job.qualifications && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Award className="h-5 w-5" />
                      Required Qualifications
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p>{job.qualifications}</p>
                  </CardContent>
                </Card>
              )}

              {job.salaryBenefits && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <DollarSign className="h-5 w-5" />
                      Salary & Benefits
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p>{job.salaryBenefits}</p>
                  </CardContent>
                </Card>
              )}

              {job.pdfUrl && (
                <Card>
                  <CardContent className="p-4">
                    <a
                      href={job.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-blue-600 hover:underline"
                    >
                      <FileText className="h-5 w-5" />
                      View Job Posting PDF
                    </a>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Job Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {job.startDate && (
                    <div className="flex items-start gap-3">
                      <Calendar className="h-5 w-5 text-gray-500 mt-0.5" />
                      <div>
                        <p className="font-medium text-sm">Start Date</p>
                        <p className="text-sm text-gray-600">
                          {new Date(job.startDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  )}

                  {job.occupationalAreas && job.occupationalAreas.length > 0 && (
                    <div className="flex items-start gap-3">
                      <Briefcase className="h-5 w-5 text-gray-500 mt-0.5" />
                      <div>
                        <p className="font-medium text-sm">Occupational Areas</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {job.occupationalAreas.map((area: string) => (
                            <Badge key={area} variant="outline" className="text-xs">
                              {area}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {job.languages && job.languages.length > 0 && (
                    <div className="flex items-start gap-3">
                      <Globe className="h-5 w-5 text-gray-500 mt-0.5" />
                      <div>
                        <p className="font-medium text-sm">Required Languages</p>
                        <p className="text-sm text-gray-600">{job.languages.join(", ")}</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {job.company && (
                <Card>
                  <CardHeader>
                    <CardTitle>Company</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {job.company.logoUrl && (
                      <img
                        src={job.company.logoUrl}
                        alt={job.company.name}
                        className="h-16 object-contain"
                      />
                    )}
                    <h3 className="font-bold">{job.company.name}</h3>

                    <div className="space-y-2">
                      {job.company.contactEmail && (
                        <a
                          href={`mailto:${job.company.contactEmail}`}
                          className="flex items-center gap-2 text-sm text-blue-600 hover:underline"
                        >
                          <Mail className="h-4 w-4" />
                          {job.company.contactEmail}
                        </a>
                      )}
                      {job.company.phoneWhatsapp && (
                        <a
                          href={`tel:${job.company.phoneWhatsapp}`}
                          className="flex items-center gap-2 text-sm text-blue-600 hover:underline"
                        >
                          <Phone className="h-4 w-4" />
                          {job.company.phoneWhatsapp}
                        </a>
                      )}
                      {job.company.website && (
                        <a
                          href={job.company.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-sm text-blue-600 hover:underline"
                        >
                          <Globe className="h-4 w-4" />
                          Website
                        </a>
                      )}
                    </div>

                    <Button asChild variant="outline" className="w-full">
                      <Link href={`/company/${job.company.id}`}>
                        <a>View Company Profile</a>
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              )}

              <div className="space-y-3">
                {job.company?.contactEmail && (
                  <Button asChild className="w-full" size="lg">
                    <a href={`mailto:${job.company.contactEmail}`}>
                      <Mail className="mr-2 h-5 w-5" />
                      Apply Now
                    </a>
                  </Button>
                )}

                {isAuthenticated && (
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={handleToggleFavorite}
                    disabled={addFavoriteMutation.isPending || removeFavoriteMutation.isPending}
                  >
                    <Heart
                      className={`mr-2 h-5 w-5 ${isFavorite ? "fill-current text-red-500" : ""}`}
                    />
                    {isFavorite ? "Remove from Favorites" : "Add to Favorites"}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
