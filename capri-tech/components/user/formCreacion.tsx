"use client";

import React, { useState, useEffect } from "react";
import { X, Check } from "lucide-react";
import { API_USER_URL } from "@/app/config";

function obtenerMensajeError(error: unknown): string {
  if (typeof error === "string") return error;
  if (error && typeof error === "object") {
    const datosError = error as Record<string, unknown>;
    const mensaje = datosError.message ?? datosError.error ?? datosError.errors;
    if (Array.isArray(mensaje)) {
      return mensaje.map((item) => obtenerMensajeError(item)).join(", ");
    }
    if (typeof mensaje === "string") return mensaje;
    if (mensaje && typeof mensaje === "object") return obtenerMensajeError(mensaje);
    return JSON.stringify(error);
  }
  return "Error desconocido al registrar el usuario";
}

export interface User {
  id: number;
  name: string;
  email: string;
  documento: string;
  id_roll: string[] | string;
  verifyEmail: boolean;
  active: boolean;
}

interface FormCreacionUsuarioProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  usuarioEditor?: User | null; 
}

export default function FormCreacionUsuario({ isOpen, onClose, onSuccess, usuarioEditor = null }: FormCreacionUsuarioProps) {
  
  const esModoEdicion = Boolean(usuarioEditor);

  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [documento, setDocumento] = useState<string>('');
  const [id_roll, setIdRoll] = useState<string[]>([]);
  const [verifyEmail] = useState<boolean>(false);
  const [active] = useState<boolean>(true);
  const [guardando, setGuardando] = useState<boolean>(false);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);
  const [error, setError] = useState<string>("");

  // Estados para los roles
  const [rolesDisponibles, setRolesDisponibles] = useState<any[]>([]);
  const [cargandoRoles, setCargandoRoles] = useState<boolean>(false);
  const [errorRoles, setErrorRoles] = useState<string>(""); // Para ver el error en pantalla

  // Obtener roles de la API
  useEffect(() => {
    if (isOpen) {
      const cargarRoles = async () => {
        setCargandoRoles(true);
        setErrorRoles(""); // Limpiamos error al abrir
        try {
          // ⚠️ REVISA QUE ESTA URL SEA EXACTAMENTE LA DE TU BACKEND
          const res = await fetch("http://localhost:3001/api/roles"); 
          
          if (!res.ok) {
            throw new Error(`Error HTTP: ${res.status} - ${res.statusText}`);
          }

          const data = await res.json();
          console.log("Datos crudos que llegan del backend:", data); // Revisa esto en F12
          
          let listaRoles = [];
          if (Array.isArray(data)) {
            listaRoles = data;
          } else if (data && Array.isArray(data.data)) {
            listaRoles = data.data;
          } else if (data && Array.isArray(data.roles)) {
            listaRoles = data.roles;
          } else {
            throw new Error("El formato de datos no es válido o no es un array");
          }

          const rolesFormateados = listaRoles.map((r: any) => ({
            id: String(r.id || r._id), 
            nombre: r.nombre || r.name || r.roleName || "Sin nombre" 
          }));

          setRolesDisponibles(rolesFormateados);
        } catch (err: any) {
          console.error("Error al cargar roles:", err);
          setErrorRoles(err.message || "Error de red al conectar con la API");
        } finally {
          setCargandoRoles(false);
        }
      };
      cargarRoles();
    }
  }, [isOpen]);

  const resetForm = () => {
    setName('');
    setEmail('');
    setPassword('');
    setDocumento('');
    setIdRoll([]);
    setError('');
    setMensajeExito(null);
  };

  useEffect(() => {
    if (usuarioEditor) {
      setName(usuarioEditor.name || '');
      setEmail(usuarioEditor.email || '');
      setDocumento(usuarioEditor.documento || '');
      
      if (Array.isArray(usuarioEditor.id_roll)) {
        setIdRoll(usuarioEditor.id_roll.map(String));
      } else if (typeof usuarioEditor.id_roll === 'string' && usuarioEditor.id_roll !== '') {
        setIdRoll([usuarioEditor.id_roll]);
      } else {
        setIdRoll([]);
      }
      
      setPassword(''); 
    } else {
      resetForm();
    }
  }, [usuarioEditor, isOpen]);

  if (!isOpen) return null;

  const handleCancel = () => {
    resetForm();
    onClose();
  };

  const toggleRol = (id: string) => {
    setIdRoll((prev) => 
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]
    );
  };

  const gestionarForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    setError("");
    setMensajeExito(null);

    if (!name.trim() || name.length < 3) {
      setError("El nombre debe tener al menos 3 caracteres.");
      setGuardando(false);
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setError("Por favor ingrese un correo electrónico válido.");
      setGuardando(false);
      return;
    }

    if (!esModoEdicion && (!password || password.length < 6)) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      setGuardando(false);
      return;
    }

    if (!documento.trim() || documento.length < 5) {
      setError("El documento de identidad debe tener al menos 5 caracteres.");
      setGuardando(false);
      return;
    }
    
    if (id_roll.length === 0) {
      setError("Debes seleccionar al menos un cargo.");
      setGuardando(false);
      return;
    }

    const userData: any = {
      name,
      email,
      documento,
      id_roll,
      verifyEmail,
      active
    };

    if (password && password.trim() !== "") {
      userData.password = password;
    }

    const url = esModoEdicion ? `${API_USER_URL}/${usuarioEditor?.id}` : API_USER_URL;
    const method = esModoEdicion ? "PUT" : "POST";

    try {
      const response = await fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData)
      });

      const contenido = await response.text();
      let data: Record<string, unknown> = {};

      if (contenido) {
        try {
          data = JSON.parse(contenido) as Record<string, unknown>;
        } catch {
          data = { message: contenido };
        }
      }

      if (!response.ok || data.success === false) {
        throw new Error(obtenerMensajeError(data) || "Error al guardar el usuario");
      }

      setMensajeExito(esModoEdicion ? "¡Usuario actualizado correctamente!" : "¡Usuario creado correctamente!");
      onSuccess();

      setTimeout(() => {
        resetForm();
        onClose();
      }, 1500);

    } catch (error: unknown) {
      const mensajeError = obtenerMensajeError(error);
      console.error("Error guardando usuario:", error);
      setError("Error al guardar usuario: " + mensajeError);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm bg-[#3E2723]/40">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto relative">
        
        <button type="button" onClick={handleCancel} className="absolute top-4 right-4 rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-colors">
          <X className="h-5 w-5" />
        </button>

        <div className="p-6 pb-2">
          <h1 className="text-2xl font-bold tracking-tight text-[#000000]">
            {esModoEdicion ? "Editar Usuario" : "Crear usuario"}
          </h1>
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mx-6 mt-2">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {mensajeExito && (
          <div className="bg-green-50 border-l-4 border-green-500 p-4 mx-6 mt-2">
            <p className="text-green-700 text-sm">{mensajeExito}</p>
          </div>
        )}

        <form onSubmit={gestionarForm} className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-[#000000] mb-2">Nombre *</label>
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full border border-[#d7ccc8] rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-gray-200" placeholder="Nombre completo" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#000000] mb-2">Email *</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border border-[#d7ccc8] rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-gray-200" placeholder="correo@ejemplo.com" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#000000] mb-2">Documento *</label>
            <input type="text" required value={documento} onChange={(e) => setDocumento(e.target.value)} className="w-full border border-[#d7ccc8] rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-gray-200" placeholder="Número de documento" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#000000] mb-2">
              Contraseña {esModoEdicion ? "(Opcional)" : "*"}
            </label>
            <input type="password" required={!esModoEdicion} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full border border-[#d7ccc8] rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-gray-200" placeholder={esModoEdicion ? "Dejar en blanco para no cambiar" : "Mínimo 6 caracteres"} />
          </div>

          {/* CAMPO DE CARGOS CON CHECKBOX Y MENSAJES DE ERROR */}
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-[#000000] mb-3">Cargos / Roles *</label>
            
            {cargandoRoles ? (
              <p className="text-sm text-gray-500">Cargando cargos...</p>
            ) : errorRoles ? (
              <div className="bg-red-50 border border-red-200 p-3 rounded-lg">
                <p className="text-sm text-red-600 font-semibold">Error al cargar roles:</p>
                <p className="text-sm text-red-500">{errorRoles}</p>
                <p className="text-xs text-red-400 mt-1">Revisa la consola (F12) para más detalles.</p>
              </div>
            ) : rolesDisponibles.length === 0 ? (
              <p className="text-sm text-orange-500">La API respondió, pero la lista de roles está vacía. Revisa tu base de datos.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {rolesDisponibles.map((rol) => (
                  <label 
                    key={rol.id} 
                    className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                      id_roll.includes(rol.id) 
                        ? "border-[#aff5af] bg-[#f2fcf2]" 
                        : "border-[#d7ccc8] hover:bg-gray-50"
                    }`}
                  >
                    <div className={`flex items-center justify-center w-5 h-5 border rounded ${id_roll.includes(rol.id) ? "bg-[#aff5af] border-[#aff5af] text-black" : "border-gray-300"}`}>
                      {id_roll.includes(rol.id) && <Check className="w-4 h-4" />}
                    </div>
                    <input 
                      type="checkbox" 
                      className="hidden"
                      value={rol.id}
                      checked={id_roll.includes(rol.id)}
                      onChange={() => toggleRol(rol.id)}
                    />
                    <span className="text-sm font-medium text-gray-800">{rol.nombre}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
          
          <p className="text-gray-500 mt-1 text-sm col-span-2">
            Ingresa la información del usuario.
          </p>

          <div className="md:col-span-2 flex justify-end gap-3 mt-2 !border-t-0">
            <button type="button" onClick={handleCancel} className="bg-gray-100 border border-gray-300 text-gray-700 font-semibold px-6 py-3 rounded-lg shadow-sm hover:bg-gray-200 hover:border-gray-400 transition">
              Cancelar
            </button>
            <button type="submit" disabled={guardando} className="bg-[#aff5af] text-black font-semibold px-8 py-3 rounded-lg shadow-sm hover:bg-[#ccf0bc] hover:border-[#E2EFE2] transition disabled:opacity-50">
              {guardando ? "Guardando..." : esModoEdicion ? "Actualizar Usuario" : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}