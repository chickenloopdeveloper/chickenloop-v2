import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Briefcase, FileText, Search } from "lucide-react";

export default function Home() {
  const { data: jobsData, isLoading } = trpc.jobs.list.useQuery({
    page: 1,
    perPage: 6,
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-blue-600 to-blue-800 text-white py-20">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Find Your Dream Watersport Job
            </h1>
            <p className="text-xl mb-8 text-blue-100 max-w-2xl mx-auto">
              Connect with leading watersport centers worldwide. Whether you're an instructor,
              manager, or support staff, your next adventure starts here.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button asChild size="lg" variant="secondary">
                <Link href="/jobs">
                  <a>
                    <Search className="mr-2 h-5 w-5" />
                    Search Jobs
                  </a>
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="bg-transparent text-white border-white hover:bg-white/10">
                <Link href="/post-job">
                  <a>
                    <Briefcase className="mr-2 h-5 w-5" />
                    Post Jobs
                  </a>
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="bg-transparent text-white border-white hover:bg-white/10">
                <Link href="/search-resumes">
                  <a>
                    <FileText className="mr-2 h-5 w-5" />
                    Search CVs
                  </a>
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Latest Jobs Section */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold mb-8 text-center">Latest Job Postings</h2>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="overflow-hidden">
                    <div className="h-48 bg-gray-200 animate-pulse" />
                    <CardContent className="p-4">
                      <div className="h-6 bg-gray-200 rounded animate-pulse mb-2" />
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-2/3" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {jobsData?.jobs.map((job: any) => (
                  <Link key={job.id} href={`/job/${job.slug}`}>
                    <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
                      {job.imageUrl && (
                        <div className="h-48 overflow-hidden">
                          <img
                            src={job.imageUrl}
                            alt={job.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <CardContent className="p-4">
                        <h3 className="font-bold text-lg mb-2 line-clamp-2">{job.title}</h3>
                        <p className="text-sm text-gray-600 mb-1">
                          At {job.companyName || "Company"}
                        </p>
                        <p className="text-sm text-gray-600 mb-2">
                          {job.city ? `${job.city}, ` : ""}{job.country}
                        </p>
                        <p className="text-xs text-gray-500">Posted {job.postedAgo}</p>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}

            <div className="text-center mt-8">
              <Button asChild variant="outline" size="lg">
                <Link href="/jobs">
                  <a>View All Jobs</a>
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
