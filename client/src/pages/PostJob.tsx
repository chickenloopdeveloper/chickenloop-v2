import { useState } from "react";
import { useLocation } from "wouter";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { toast } from "sonner";
import {
  WATERSPORT_ACTIVITIES,
  OCCUPATIONAL_AREAS,
  LANGUAGES,
  JOB_TYPES,
  EXPERIENCE_LEVELS,
} from "@shared/constants";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function PostJob() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    title: "",
    country: "",
    city: "",
    jobType: "",
    experienceLevel: "",
    startDate: "",
    activities: [] as string[],
    description: "",
    occupationalAreas: [] as string[],
    languages: [] as string[],
    qualifications: "",
    salaryBenefits: "",
    image: "",
    pdf: "",
  });

  const createJobMutation = trpc.jobs.create.useMutation({
    onSuccess: (data) => {
      toast.success("Job posted successfully!");
      setLocation(`/job/${data.slug}`);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to post job");
    },
  });

  const { data: countriesData } = trpc.metadata.countries.useQuery();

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
                  You need to be logged in as a recruiter to post a job.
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

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, image: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePdfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, pdf: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = () => {
    createJobMutation.mutate(formData);
  };

  const totalSteps = 4;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-8">
        <div className="container mx-auto px-4 max-w-3xl">
          <h1 className="text-3xl font-bold mb-8">Post a Job</h1>

          {/* Progress Indicator */}
          <div className="mb-8">
            <div className="flex justify-between mb-2">
              {[1, 2, 3, 4].map((s) => (
                <div
                  key={s}
                  className={`flex-1 h-2 rounded ${
                    s <= step ? "bg-blue-600" : "bg-gray-200"
                  } ${s !== 1 ? "ml-2" : ""}`}
                />
              ))}
            </div>
            <p className="text-sm text-gray-600 text-center">
              Step {step} of {totalSteps}
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>
                {step === 1 && "Job Details"}
                {step === 2 && "About the Job"}
                {step === 3 && "Additional Information"}
                {step === 4 && "Pictures & Submit"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Step 1: Job Details */}
              {step === 1 && (
                <>
                  <div>
                    <Label htmlFor="title">Job Title *</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="e.g., Kitesurfing Instructor"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="country">Country *</Label>
                      <Select
                        value={formData.country}
                        onValueChange={(value) => setFormData({ ...formData, country: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select country" />
                        </SelectTrigger>
                        <SelectContent>
                          {countriesData?.map((c) => (
                            <SelectItem key={c} value={c}>
                              {c}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="city">City / Town</Label>
                      <Input
                        id="city"
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        placeholder="e.g., Tarifa"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="jobType">Job Type</Label>
                      <Select
                        value={formData.jobType}
                        onValueChange={(value) => setFormData({ ...formData, jobType: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select job type" />
                        </SelectTrigger>
                        <SelectContent>
                          {JOB_TYPES.map((type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="experienceLevel">Experience Level</Label>
                      <Select
                        value={formData.experienceLevel}
                        onValueChange={(value) =>
                          setFormData({ ...formData, experienceLevel: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select level" />
                        </SelectTrigger>
                        <SelectContent>
                          {EXPERIENCE_LEVELS.map((level) => (
                            <SelectItem key={level} value={level}>
                              {level}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="startDate">Start Date</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label>Sport / Activities *</Label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2 max-h-64 overflow-y-auto p-2 border rounded">
                      {WATERSPORT_ACTIVITIES.map((activity) => (
                        <div key={activity} className="flex items-center space-x-2">
                          <Checkbox
                            id={activity}
                            checked={formData.activities.includes(activity)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setFormData({
                                  ...formData,
                                  activities: [...formData.activities, activity],
                                });
                              } else {
                                setFormData({
                                  ...formData,
                                  activities: formData.activities.filter((a) => a !== activity),
                                });
                              }
                            }}
                          />
                          <label htmlFor={activity} className="text-sm cursor-pointer">
                            {activity}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Step 2: About the Job */}
              {step === 2 && (
                <>
                  <div>
                    <Label htmlFor="description">Job Description *</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Describe the job, responsibilities, and requirements..."
                      rows={10}
                      required
                    />
                  </div>

                  <div>
                    <Label>Occupational Area *</Label>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {OCCUPATIONAL_AREAS.map((area) => (
                        <div key={area} className="flex items-center space-x-2">
                          <Checkbox
                            id={area}
                            checked={formData.occupationalAreas.includes(area)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setFormData({
                                  ...formData,
                                  occupationalAreas: [...formData.occupationalAreas, area],
                                });
                              } else {
                                setFormData({
                                  ...formData,
                                  occupationalAreas: formData.occupationalAreas.filter(
                                    (a) => a !== area
                                  ),
                                });
                              }
                            }}
                          />
                          <label htmlFor={area} className="text-sm cursor-pointer">
                            {area}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label>Required Languages *</Label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
                      {LANGUAGES.map((language) => (
                        <div key={language} className="flex items-center space-x-2">
                          <Checkbox
                            id={language}
                            checked={formData.languages.includes(language)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setFormData({
                                  ...formData,
                                  languages: [...formData.languages, language],
                                });
                              } else {
                                setFormData({
                                  ...formData,
                                  languages: formData.languages.filter((l) => l !== language),
                                });
                              }
                            }}
                          />
                          <label htmlFor={language} className="text-sm cursor-pointer">
                            {language}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Step 3: Additional Information */}
              {step === 3 && (
                <>
                  <div>
                    <Label htmlFor="qualifications">Required Qualifications</Label>
                    <Textarea
                      id="qualifications"
                      value={formData.qualifications}
                      onChange={(e) =>
                        setFormData({ ...formData, qualifications: e.target.value })
                      }
                      placeholder="e.g., IKO Level 1 or 2 instructor certification"
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="salaryBenefits">Salary / Benefits / Perks *</Label>
                    <Textarea
                      id="salaryBenefits"
                      value={formData.salaryBenefits}
                      onChange={(e) =>
                        setFormData({ ...formData, salaryBenefits: e.target.value })
                      }
                      placeholder="e.g., 1500-2000 EUR per month, accommodation provided"
                      rows={3}
                      required
                    />
                  </div>
                </>
              )}

              {/* Step 4: Pictures & Submit */}
              {step === 4 && (
                <>
                  <div>
                    <Label htmlFor="image">Job Image *</Label>
                    <Input
                      id="image"
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      required={!formData.image}
                    />
                    {formData.image && (
                      <div className="mt-2">
                        <img
                          src={formData.image}
                          alt="Preview"
                          className="h-32 object-cover rounded"
                        />
                      </div>
                    )}
                    <p className="text-sm text-gray-500 mt-1">
                      Maximum image size 4MB. Recommended dimensions: 1200x800px
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="pdf">Job Posting PDF (Optional)</Label>
                    <Input id="pdf" type="file" accept="application/pdf" onChange={handlePdfChange} />
                    {formData.pdf && (
                      <p className="text-sm text-green-600 mt-1">PDF uploaded successfully</p>
                    )}
                  </div>
                </>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between pt-6">
                {step > 1 && (
                  <Button variant="outline" onClick={() => setStep(step - 1)}>
                    <ChevronLeft className="mr-2 h-4 w-4" />
                    Previous
                  </Button>
                )}
                {step < totalSteps ? (
                  <Button onClick={() => setStep(step + 1)} className="ml-auto">
                    Next
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    onClick={handleSubmit}
                    disabled={createJobMutation.isPending}
                    className="ml-auto"
                  >
                    {createJobMutation.isPending ? "Posting..." : "Post Job"}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
