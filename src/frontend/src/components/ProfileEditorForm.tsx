import { useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useGetProfile, useSaveProfile, useUpdateProfile } from '../hooks/useProfile';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Loader2, Plus, X, Save } from 'lucide-react';
import { toast } from 'sonner';
import { markResumeAsCompleted } from '../utils/resumePromptState';
import type { Profile, WorkExperience, Education } from '../backend';

export default function ProfileEditorForm() {
  const { identity } = useInternetIdentity();
  const principal = identity?.getPrincipal();
  const { data: profile, isLoading } = useGetProfile(principal);
  const saveProfile = useSaveProfile();
  const updateProfile = useUpdateProfile();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState<Profile>({
    contactInfo: { name: '', email: '', phone: '', linkedin: '', address: '' },
    summary: '',
    skills: [],
    workHistory: [],
    education: [],
    resumeText: '',
    resumeFile: undefined,
    timestamp: BigInt(0),
  });

  const [newSkill, setNewSkill] = useState('');

  useEffect(() => {
    if (profile) {
      setFormData(profile);
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const updatedProfile = {
      ...formData,
      timestamp: BigInt(Date.now() * 1000000),
    };

    try {
      if (profile) {
        await updateProfile.mutateAsync(updatedProfile);
      } else {
        await saveProfile.mutateAsync(updatedProfile);
      }

      // Immediately update the cached profile for the current principal
      if (principal) {
        queryClient.setQueryData(['profile', principal.toString()], updatedProfile);
        
        // If resume text is now non-empty, mark resume as completed
        if (updatedProfile.resumeText && updatedProfile.resumeText.trim().length > 0) {
          markResumeAsCompleted(principal.toString());
        }
      }

      toast.success('Profile saved successfully');
    } catch (error) {
      console.error('Save error:', error);
      toast.error('Failed to save profile');
    }
  };

  const addSkill = () => {
    if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
      setFormData({ ...formData, skills: [...formData.skills, newSkill.trim()] });
      setNewSkill('');
    }
  };

  const removeSkill = (skill: string) => {
    setFormData({ ...formData, skills: formData.skills.filter((s) => s !== skill) });
  };

  const addWorkExperience = () => {
    const newWork: WorkExperience = {
      position: '',
      company: '',
      startDate: '',
      endDate: '',
      description: '',
      skills: [],
    };
    setFormData({ ...formData, workHistory: [...formData.workHistory, newWork] });
  };

  const updateWorkExperience = (index: number, field: keyof WorkExperience, value: string) => {
    const updated = [...formData.workHistory];
    updated[index] = { ...updated[index], [field]: value };
    setFormData({ ...formData, workHistory: updated });
  };

  const removeWorkExperience = (index: number) => {
    setFormData({ ...formData, workHistory: formData.workHistory.filter((_, i) => i !== index) });
  };

  const addEducation = () => {
    const newEdu: Education = {
      institution: '',
      degree: '',
      fieldOfStudy: '',
      startDate: '',
      endDate: '',
    };
    setFormData({ ...formData, education: [...formData.education, newEdu] });
  };

  const updateEducation = (index: number, field: keyof Education, value: string) => {
    const updated = [...formData.education];
    updated[index] = { ...updated[index], [field]: value };
    setFormData({ ...formData, education: updated });
  };

  const removeEducation = (index: number) => {
    setFormData({ ...formData, education: formData.education.filter((_, i) => i !== index) });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Contact Info */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Contact Information</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              value={formData.contactInfo.name}
              onChange={(e) =>
                setFormData({ ...formData, contactInfo: { ...formData.contactInfo, name: e.target.value } })
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={formData.contactInfo.email}
              onChange={(e) =>
                setFormData({ ...formData, contactInfo: { ...formData.contactInfo, email: e.target.value } })
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              value={formData.contactInfo.phone}
              onChange={(e) =>
                setFormData({ ...formData, contactInfo: { ...formData.contactInfo, phone: e.target.value } })
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="linkedin">LinkedIn</Label>
            <Input
              id="linkedin"
              value={formData.contactInfo.linkedin}
              onChange={(e) =>
                setFormData({ ...formData, contactInfo: { ...formData.contactInfo, linkedin: e.target.value } })
              }
            />
          </div>
        </div>
      </div>

      <Separator />

      {/* Summary */}
      <div className="space-y-2">
        <Label htmlFor="summary">Professional Summary</Label>
        <Textarea
          id="summary"
          rows={4}
          value={formData.summary}
          onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
          placeholder="Brief overview of your professional background and career goals..."
        />
      </div>

      <Separator />

      {/* Skills */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Skills</h3>
        <div className="flex gap-2">
          <Input
            placeholder="Add a skill"
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
          />
          <Button type="button" onClick={addSkill} size="sm">
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {formData.skills.map((skill) => (
            <Badge key={skill} variant="secondary" className="gap-1">
              {skill}
              <button type="button" onClick={() => removeSkill(skill)} className="ml-1">
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      </div>

      <Separator />

      {/* Work History */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Work Experience</h3>
          <Button type="button" onClick={addWorkExperience} size="sm" variant="outline">
            <Plus className="h-4 w-4 mr-2" />
            Add Experience
          </Button>
        </div>
        {formData.workHistory.map((work, index) => (
          <div key={index} className="space-y-4 p-4 border rounded-lg">
            <div className="flex justify-between items-start">
              <h4 className="font-medium">Experience {index + 1}</h4>
              <Button type="button" onClick={() => removeWorkExperience(index)} size="sm" variant="ghost">
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Position</Label>
                <Input
                  value={work.position}
                  onChange={(e) => updateWorkExperience(index, 'position', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Company</Label>
                <Input
                  value={work.company}
                  onChange={(e) => updateWorkExperience(index, 'company', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Start Date</Label>
                <Input
                  value={work.startDate}
                  onChange={(e) => updateWorkExperience(index, 'startDate', e.target.value)}
                  placeholder="MM/YYYY"
                />
              </div>
              <div className="space-y-2">
                <Label>End Date</Label>
                <Input
                  value={work.endDate}
                  onChange={(e) => updateWorkExperience(index, 'endDate', e.target.value)}
                  placeholder="MM/YYYY or Present"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                rows={3}
                value={work.description}
                onChange={(e) => updateWorkExperience(index, 'description', e.target.value)}
                placeholder="Describe your responsibilities and achievements..."
              />
            </div>
          </div>
        ))}
      </div>

      <Separator />

      {/* Education */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Education</h3>
          <Button type="button" onClick={addEducation} size="sm" variant="outline">
            <Plus className="h-4 w-4 mr-2" />
            Add Education
          </Button>
        </div>
        {formData.education.map((edu, index) => (
          <div key={index} className="space-y-4 p-4 border rounded-lg">
            <div className="flex justify-between items-start">
              <h4 className="font-medium">Education {index + 1}</h4>
              <Button type="button" onClick={() => removeEducation(index)} size="sm" variant="ghost">
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Institution</Label>
                <Input
                  value={edu.institution}
                  onChange={(e) => updateEducation(index, 'institution', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Degree</Label>
                <Input
                  value={edu.degree}
                  onChange={(e) => updateEducation(index, 'degree', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Field of Study</Label>
                <Input
                  value={edu.fieldOfStudy}
                  onChange={(e) => updateEducation(index, 'fieldOfStudy', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Start Date</Label>
                <Input
                  value={edu.startDate}
                  onChange={(e) => updateEducation(index, 'startDate', e.target.value)}
                  placeholder="MM/YYYY"
                />
              </div>
              <div className="space-y-2">
                <Label>End Date</Label>
                <Input
                  value={edu.endDate}
                  onChange={(e) => updateEducation(index, 'endDate', e.target.value)}
                  placeholder="MM/YYYY or Expected"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <Separator />

      {/* Resume Text */}
      <div className="space-y-2">
        <Label htmlFor="resumeText">Resume Text (Optional)</Label>
        <Textarea
          id="resumeText"
          rows={8}
          value={formData.resumeText}
          onChange={(e) => setFormData({ ...formData, resumeText: e.target.value })}
          placeholder="Paste your resume text here for analysis..."
        />
        <p className="text-xs text-muted-foreground">
          This text will be used for job matching and analysis. You can also upload a resume file separately.
        </p>
      </div>

      <Button type="submit" disabled={saveProfile.isPending || updateProfile.isPending} className="gap-2">
        {(saveProfile.isPending || updateProfile.isPending) ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Saving...
          </>
        ) : (
          <>
            <Save className="h-4 w-4" />
            Save Profile
          </>
        )}
      </Button>
    </form>
  );
}
