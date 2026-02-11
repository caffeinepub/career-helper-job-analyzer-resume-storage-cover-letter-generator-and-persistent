/**
 * Utility for managing per-user resume prompt state in localStorage.
 * Tracks whether the prompt has been shown and whether the resume is complete.
 */

interface PromptState {
  seen: boolean;
  completed: boolean;
}

const STORAGE_KEY = 'resume-prompt-state';

/**
 * Get the prompt state for a specific principal
 */
export function getPromptState(principal: string): PromptState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return { seen: false, completed: false };
    
    const allStates = JSON.parse(stored) as Record<string, PromptState>;
    return allStates[principal] || { seen: false, completed: false };
  } catch (error) {
    console.error('Failed to read prompt state:', error);
    return { seen: false, completed: false };
  }
}

/**
 * Mark the prompt as seen for a specific principal
 */
export function markPromptAsSeen(principal: string): void {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const allStates: Record<string, PromptState> = stored ? JSON.parse(stored) : {};
    
    // Safely get existing state or create new one
    const currentState = allStates[principal] || { seen: false, completed: false };
    
    allStates[principal] = {
      ...currentState,
      seen: true,
    };
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allStates));
  } catch (error) {
    console.error('Failed to mark prompt as seen:', error);
  }
}

/**
 * Mark the resume as completed for a specific principal
 * This permanently suppresses the prompt
 */
export function markResumeAsCompleted(principal: string): void {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const allStates: Record<string, PromptState> = stored ? JSON.parse(stored) : {};
    
    allStates[principal] = {
      seen: true,
      completed: true,
    };
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allStates));
  } catch (error) {
    console.error('Failed to mark resume as completed:', error);
  }
}

/**
 * Check if the prompt should be shown for a specific principal
 * Returns true only if:
 * - The prompt hasn't been seen yet AND resume is incomplete
 */
export function shouldShowPrompt(principal: string, isResumeComplete: boolean): boolean {
  const state = getPromptState(principal);
  
  // If resume is complete, never show prompt and ensure state is marked as completed
  if (isResumeComplete) {
    if (!state.completed) {
      markResumeAsCompleted(principal);
    }
    return false;
  }
  
  // If resume is incomplete and already marked completed, reset the state
  if (state.completed && !isResumeComplete) {
    // This shouldn't happen, but handle edge case
    return false;
  }
  
  // Show prompt only if not seen yet and resume is incomplete
  return !state.seen;
}
