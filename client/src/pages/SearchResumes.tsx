import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
export default function SearchResumes() {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <div className="min-h-screen flex flex-col"><Header /><main className="flex-1 py-8"><div className="container mx-auto px-4 text-center"><Card className="max-w-md mx-auto"><CardContent className="p-8"><h2 className="text-2xl font-bold mb-4">Login Required</h2><p className="text-gray-600 mb-6">You need to be logged in as a recruiter to search resumes.</p><Button asChild className="w-full"><a href={getLoginUrl()}>Log in</a></Button></CardContent></Card></div></main><Footer /></div>;
  }
  return <div className="min-h-screen flex flex-col"><Header /><main className="flex-1 py-8"><div className="container mx-auto px-4"><h1 className="text-3xl font-bold mb-8">Search Resumes</h1><Card><CardContent className="p-8"><p className="text-gray-600">Resume search feature coming soon...</p></CardContent></Card></div></main><Footer /></div>;
}
