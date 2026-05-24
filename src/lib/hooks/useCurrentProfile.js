// Fetches the current user's full profile via GET /api/users/me.
// Returns null (not throws) when the user hasn't completed onboarding yet (404).

import { useQuery } from '@tanstack/react-query';
import userService from '@/services/userService';
import { useAuth } from '@/lib/AuthContext';

export function useCurrentProfile() {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ['currentProfile'],
    queryFn: async () => {
      try {
        const res = await userService.getMe();
        // Backend returns { success, user } — unwrap to the user object
        return res?.user ?? res;
      } catch (err) {
        // 404 means profile not yet created (pre-onboarding) — treat as null
        if (err.status === 404) return null;
        throw err;
      }
    },
    // Only run when the user is logged in
    enabled: isAuthenticated,
    retry: false,
  });
}
