import { useRoute } from "wouter";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
export default function CompanyProfile() {
  const [, params] = useRoute("/company/:id");
  const id = parseInt(params?.id || "0");
  const { data: company, isLoading } = trpc.companies.getById.useQuery({ id });
  if (isLoading) return <div className="min-h-screen flex flex-col"><Header /><main className="flex-1 py-8"><div className="container mx-auto px-4">Loading...</div></main><Footer /></div>;
  if (!company) return <div className="min-h-screen flex flex-col"><Header /><main className="flex-1 py-8"><div className="container mx-auto px-4">Company not found</div></main><Footer /></div>;
  return <div className="min-h-screen flex flex-col"><Header /><main className="flex-1 py-8"><div className="container mx-auto px-4"><h1 className="text-3xl font-bold mb-8">{company.name}</h1><Card><CardHeader><CardTitle>About</CardTitle></CardHeader><CardContent><p>{company.description || "No description available"}</p></CardContent></Card></div></main><Footer /></div>;
}
