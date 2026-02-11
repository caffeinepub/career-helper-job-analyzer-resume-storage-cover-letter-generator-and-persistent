import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { Principal } from '@icp-sdk/core/principal';
import type { JobEntry, ExternalBlob } from '../backend';

export function useGetUserJobEntries(principal: Principal | undefined) {
  const { actor, isFetching } = useActor();

  return useQuery<JobEntry[]>({
    queryKey: ['jobEntries', principal?.toString()],
    queryFn: async () => {
      if (!actor || !principal) return [];
      return actor.getUserJobEntries(principal);
    },
    enabled: !!actor && !isFetching && !!principal,
  });
}

export function useCreateJobEntry() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      company,
      title,
      skills,
      responsibilities,
      seniority,
      description,
      postingText,
      postingFile,
    }: {
      company: string;
      title: string;
      skills: string[];
      responsibilities: string;
      seniority: string;
      description: string;
      postingText: string;
      postingFile: ExternalBlob | null;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createJobEntry(
        company,
        title,
        skills,
        responsibilities,
        seniority,
        description,
        postingText,
        postingFile
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobEntries'] });
    },
  });
}
