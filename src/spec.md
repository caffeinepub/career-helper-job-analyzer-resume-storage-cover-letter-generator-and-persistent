# Specification

## Summary
**Goal:** Fix the authenticated profile loading flow so the app can reliably initialize the backend actor, fetch `getCallerUserProfile()`, and avoid infinite loading by providing clear error and retry handling.

**Planned changes:**
- Update frontend actor lifecycle (`useActor`) to expose deterministic loading/success/error states when actor initialization fails.
- Update profile fetch flow (`useGetCallerUserProfile` + `AuthGate`) to handle actor/query failures by showing an English error state with a retry action instead of spinning indefinitely.
- Adjust backend authorization so newly authenticated users can call `getCallerUserProfile()` (returning `null` when no profile exists yet) and can create/update their own `UserProfile` and related current-user profile data without requiring admin-only bootstrap tokens in normal usage.

**User-visible outcome:** After logging in with Internet Identity, users no longer get stuck on “Loading profile...”; if actor/profile loading fails they see an actionable English error with a retry button, and first-time users can load and create their own profile normally.
