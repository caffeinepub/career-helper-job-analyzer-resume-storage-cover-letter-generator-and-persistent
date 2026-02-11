import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useCreateJobEntry } from '../hooks/useJobs';
import { Loader2, Plus, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import type { JobEntry } from '../backend';

interface JobEntryFormProps {
  onJobCreated?: (job: JobEntry) => void;
}

export default function JobEntryForm({ onJobCreated }: JobEntryFormProps) {
  const createMutation = useCreateJobEntry();
  const [formData, setFormData] = useState({
    company: '',
    title: '',
    postingText: '',
    description: '',
  });
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState('');

  const extractSkillsFromText = (text: string): string[] => {
    const commonSkills = [
      'JavaScript', 'TypeScript', 'React', 'Node.js', 'Python', 'Java', 'SQL', 'AWS',
      'Docker', 'Kubernetes', 'Git', 'Agile', 'REST API', 'GraphQL', 'MongoDB', 'PostgreSQL'
    ];
    const found = commonSkills.filter(skill => 
      text.toLowerCase().includes(skill.toLowerCase())
    );
    return [...new Set(found)];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      toast.error('Job title is required');
      return;
    }

    const extractedSkills = extractSkillsFromText(formData.postingText);
    const allSkills = [...new Set([...skills, ...extractedSkills])];

    try {
      const job = await createMutation.mutateAsync({
        company: formData.company,
        title: formData.title,
        skills: allSkills,
        responsibilities: formData.description,
        seniority: 'Mid-Level',
        description: formData.description,
        postingText: formData.postingText,
        postingFile: null,
      });

      toast.success('Job entry created successfully');
      setFormData({ company: '', title: '', postingText: '', description: '' });
      setSkills([]);
      onJobCreated?.(job);
    } catch (error) {
      console.error('Create error:', error);
      toast.error('Failed to create job entry');
    }
  };

  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const removeSkill = (skill: string) => {
    setSkills(skills.filter(s => s !== skill));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="title">Job Title *</Label>
          <Input
            id="title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g., Senior Software Engineer"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="company">Company</Label>
          <Input
            id="company"
            value={formData.company}
            onChange={(e) => setFormData({ ...formData, company: e.target.value })}
            placeholder="e.g., Tech Corp"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="postingText">Job Posting Text</Label>
        <Textarea
          id="postingText"
          rows={6}
          value={formData.postingText}
          onChange={(e) => setFormData({ ...formData, postingText: e.target.value })}
          placeholder="Paste the full job description here..."
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Key Responsibilities</Label>
        <Textarea
          id="description"
          rows={4}
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Summarize key responsibilities..."
        />
      </div>

      <div className="space-y-2">
        <Label>Additional Skills</Label>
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
          {skills.map((skill) => (
            <Badge key={skill} variant="secondary" className="gap-1">
              {skill}
              <button type="button" onClick={() => removeSkill(skill)}>
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      </div>

      <Button type="submit" disabled={createMutation.isPending} className="w-full">
        {createMutation.isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Creating...
          </>
        ) : (
          'Create Job Entry'
        )}
      </Button>
    </form>
  );
}
