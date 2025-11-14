import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
export default function Contact() {
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const submitMutation = trpc.contact.submit.useMutation({
    onSuccess: () => { toast.success("Message sent successfully!"); setFormData({ name: "", email: "", subject: "", message: "" }); },
    onError: (error) => { toast.error(error.message || "Failed to send message"); }
  });
  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); submitMutation.mutate(formData); };
  return <div className="min-h-screen flex flex-col"><Header /><main className="flex-1 py-8"><div className="container mx-auto px-4 max-w-2xl"><h1 className="text-3xl font-bold mb-8">Contact Us</h1><Card><CardHeader><CardTitle>Send us an email</CardTitle></CardHeader><CardContent><form onSubmit={handleSubmit} className="space-y-4"><div><Label htmlFor="name">Your name *</Label><Input id="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required /></div><div><Label htmlFor="email">Your email address *</Label><Input id="email" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required /></div><div><Label htmlFor="subject">Subject *</Label><Input id="subject" value={formData.subject} onChange={(e) => setFormData({ ...formData, subject: e.target.value })} required /></div><div><Label htmlFor="message">Message *</Label><Textarea id="message" value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} rows={6} required /></div><Button type="submit" disabled={submitMutation.isPending}>{submitMutation.isPending ? "Sending..." : "Send message"}</Button></form></CardContent></Card></div></main><Footer /></div>;
}
