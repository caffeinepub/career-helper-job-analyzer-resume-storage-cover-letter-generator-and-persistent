import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { Principal } from '@icp-sdk/core/principal';
import type { ChatSession, ChatMessage } from '../backend';

export function useGetUserChatSessions(principal: Principal | undefined) {
  const { actor, isFetching } = useActor();

  return useQuery<ChatSession[]>({
    queryKey: ['chatSessions', principal?.toString()],
    queryFn: async () => {
      if (!actor || !principal) return [];
      return actor.getUserChatSessions(principal);
    },
    enabled: !!actor && !isFetching && !!principal,
  });
}

export function useCreateChatSession() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ name, messages }: { name: string; messages: ChatMessage[] }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createChatSession(name, messages);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chatSessions'] });
    },
  });
}
