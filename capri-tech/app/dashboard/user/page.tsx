"use client"
import ProtectedRoute from "@/components/ProtectedRoute";
import TablaUsuario from "@/components/user/tablaUser"

function UsersPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]} redirectTo="/dashboard">
    <div className="w-full h-full">
      <TablaUsuario />
    </div>
    </ProtectedRoute>
  )
}

export default UsersPage