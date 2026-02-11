import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { Principal } from '@icp-sdk/core/principal';
import type { CoverLetter } from '../backend';

export function useGetUserCoverLetters(principal: Principal | undefined) {
  const { actor, isFetching } = useActor();

  return useQuery<CoverLetter[]>({
    queryKey: ['coverLetters', principal?.toString()],
    queryFn: async () => {
      if (!actor || !principal) return [];
      return actor.getUserCoverLetters(principal);
    },
    enabled: !!actor && !isFetching && !!principal,
  });
}

export function useCreateCoverLetter() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      jobId,
      intro,
      body,
      closing,
      tailoredSkills,
      companyTitle,
      profileHighlights,
      fullText,
    }: {
      jobId: bigint;
      intro: string;
      body: string;
      closing: string;
      tailoredSkills: string[];
      companyTitle: string;
      profileHighlights: string;
      fullText: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createCoverLetter(
        jobId,
        intro,
        body,
        closing,
        tailoredSkills,
        companyTitle,
        profileHighlights,
        fullText
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coverLetters'] });
    },
  });
}
