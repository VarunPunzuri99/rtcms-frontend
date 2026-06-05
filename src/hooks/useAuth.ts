import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { authService } from "@/services/auth";

interface AuthUser {
  id: number;
  email: string;
  full_name: string | null;
  is_active: boolean;
  roles: Array<{ id: number; name: string }>;
}

export function useAuth(requireAuth: boolean = true) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = authService.getToken();
    if (!token) {
      setIsAuthenticated(false);
      setLoading(false);
      if (requireAuth) {
        router.replace("/login");
      }
      return;
    }

    // Token exists — fetch current user to validate it
    import("@/services/api").then(({ default: api }) => {
      api.get("/auth/me")
        .then((res) => {
          setUser(res.data);
          setIsAuthenticated(true);
        })
        .catch(() => {
          // Token invalid or expired
          authService.logout();
          setIsAuthenticated(false);
          if (requireAuth) {
            router.replace("/login");
          }
        })
        .finally(() => setLoading(false));
    });
  }, [requireAuth, router]);

  const logout = () => {
    authService.logout();
    router.push("/login");
  };

  const hasRole = (roleName: string): boolean => {
    if (!user) return false;
    return user.roles.some((r) => r.name === roleName.toUpperCase());
  };

  const hasAnyRole = (...roleNames: string[]): boolean => {
    if (!user) return false;
    const userRoleNames = user.roles.map((r) => r.name);
    return roleNames.some((r) => userRoleNames.includes(r.toUpperCase()));
  };

  return { user, isAuthenticated, loading, logout, hasRole, hasAnyRole };
}
