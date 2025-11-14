import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { toast } from "sonner";

export default function UserProfile() {
  const { user, isAuthenticated } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    companyName: user?.companyName || "",
  });

  const updateProfileMutation = trpc.auth.updateProfile.useMutation({
    onSuccess: () => {
      toast.success("Profile updated successfully");
      setIsEditing(false);
      window.location.reload();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update profile");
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
                <p className="text-gray-600 mb-6">You need to be logged in to view your profile.</p>
                <Button asChild className="w-full"><a href={getLoginUrl()}>Log in</a></Button>
              </CardContent>
            </Card>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileMutation.mutate(formData);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-8">
        <div className="container mx-auto px-4 max-w-2xl">
          <h1 className="text-3xl font-bold mb-8">My Profile</h1>
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Profile Information</CardTitle>
                {!isEditing && <Button variant="outline" onClick={() => setIsEditing(true)}>Edit</Button>}
              </div>
            </CardHeader>
            <CardContent>
              {isEditing ? (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div><Label htmlFor="name">Name</Label><Input id="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} /></div>
                  <div><Label htmlFor="email">Email</Label><Input id="email" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} /></div>
                  {user?.role === "recruiter" && <div><Label htmlFor="companyName">Company Name</Label><Input id="companyName" value={formData.companyName} onChange={(e) => setFormData({ ...formData, companyName: e.target.value })} /></div>}
                  <div className="flex gap-2">
                    <Button type="submit" disabled={updateProfileMutation.isPending}>{updateProfileMutation.isPending ? "Saving..." : "Save Changes"}</Button>
                    <Button type="button" variant="outline" onClick={() => { setIsEditing(false); setFormData({ name: user?.name || "", email: user?.email || "", companyName: user?.companyName || "" }); }}>Cancel</Button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div><Label className="text-gray-600">Name</Label><p className="text-lg">{user?.name || "Not set"}</p></div>
                  <div><Label className="text-gray-600">Email</Label><p className="text-lg">{user?.email || "Not set"}</p></div>
                  {user?.role === "recruiter" && <div><Label className="text-gray-600">Company Name</Label><p className="text-lg">{user?.companyName || "Not set"}</p></div>}
                  <div><Label className="text-gray-600">Role</Label><p className="text-lg capitalize">{user?.role}</p></div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
