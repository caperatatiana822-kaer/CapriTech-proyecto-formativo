export type RoleSlug = "admin" | "instructor" | "gestor" | "pasante";

export interface AuthTokenPayload {
  userId: number;
  uuid: string;
  name: string;
  email: string;
  role: RoleSlug;
  roleName: string;
  exp: number;
}

export interface StoredAuthUser {
  userId: number;
  name: string;
  email: string;
  role: RoleSlug;
  roleName: string;
}

export function isTokenExpired(payload: AuthTokenPayload | null): boolean {
  if (!payload || !payload.exp) return false;
  return payload.exp * 1000 <= Date.now();
}

export function clearAuthSession(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("userId");
  localStorage.removeItem("role");
}

export function getAuthUser(): AuthTokenPayload | null {
  if (typeof window === "undefined") return null;
  const token = localStorage.getItem("token");
  if (!token) return null;

  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(
      decodeURIComponent(
        atob(base64)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join("")
      )
    ) as AuthTokenPayload;

    if (isTokenExpired(payload)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function getStoredUser(): StoredAuthUser | null {
  if (typeof window === "undefined") return null;
  const userStr = localStorage.getItem("user");
  if (userStr) {
    try {
      return JSON.parse(userStr) as StoredAuthUser;
    } catch {
      return null;
    }
  }

  const payload = getAuthUser();
  if (!payload?.userId || !payload?.role) return null;

  return {
    userId: payload.userId,
    name: payload.name || "",
    email: payload.email || "",
    role: payload.role,
    roleName: payload.roleName || "",
  };
}

export function hasRole(
  roleName: RoleSlug,
  user: AuthTokenPayload | StoredAuthUser | null = getAuthUser()
): boolean {
  if (!user?.role) return false;
  return user.role.toLowerCase() === roleName.toLowerCase();
}

export function canManageUsers(
  user: AuthTokenPayload | StoredAuthUser | null = getAuthUser()
): boolean {
  return hasRole("admin", user);
}

export function canEditOrDelete(
  user: AuthTokenPayload | StoredAuthUser | null = getAuthUser()
): boolean {
  const role = user?.role;
  return role === "admin" || role === "instructor" || role === "gestor";
}