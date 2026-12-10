"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  clearAuthSession,
  getAuthUser,
  getStoredUser,
  type RoleSlug,
} from "@/lib/auth";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: RoleSlug[];
  redirectTo?: string;
}

export default function ProtectedRoute({
  children,
  allowedRoles = [],
  redirectTo = "/",
}: ProtectedRouteProps) {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const allowedRolesKey = allowedRoles.join(",");

  useEffect(() => {
    try {
      const token = localStorage.getItem("token");
      const authUser = getAuthUser();
      const storedUser = getStoredUser();

      // Si no hay token o el JWT expiró, limpiamos sesión y expulsamos
      if (!token || !authUser) {
        clearAuthSession();
        router.replace(redirectTo);
        return;
      }

      // En Livestock cada usuario tiene un único rol
      const userRole = authUser.role || storedUser?.role;

      // Si se definieron roles permitidos, verificar que el rol coincida
      if (allowedRoles.length > 0) {
        const normalizedAllowed = allowedRoles.map((r) => r.toLowerCase());
        const hasPermission = Boolean(
          userRole && normalizedAllowed.includes(userRole.toLowerCase())
        );

        if (!hasPermission) {
          router.replace(redirectTo);
          return;
        }
      }

      // Usuario autenticado y con el rol requerido
      setIsAuthorized(true);
    } catch (error) {
      console.error("Error al verificar permisos:", error);
      clearAuthSession();
      router.replace(redirectTo);
    } finally {
      setIsChecking(false);
    }
  }, [allowedRolesKey, redirectTo, router]);

  // Evita destellos visuales
  if (isChecking) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-gray-500">Verificando permisos...</p>
      </div>
    );
  }

  return isAuthorized ? <>{children}</> : null;
}