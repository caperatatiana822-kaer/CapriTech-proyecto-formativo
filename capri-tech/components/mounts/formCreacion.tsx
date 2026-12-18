"use client"

import { useEffect, useState } from "react"
import { Toaster, toast } from "@/components/ui/toast";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
} from "@/components/ui/dialog"

export interface Mount {
  id: number;
  fechaMonta: string;
  chapetaMacho: string;
  chapetaHembra: string;
  numeroMonta: string;
  posibleFechaParto: string;
  responsable: string;
  active: boolean;
}

interface FormCreacionMountProps {
  isOpen?: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
  usuarioEditor?: Mount | null;
}

export default function FormCreacionMount({
  isOpen,
  onClose,
  onSuccess,
  usuarioEditor = null,
}: FormCreacionMountProps) {
  const [animales, setAnimales] = useState<any[]>([])
  const [responsables, setResponsables] = useState<any[]>([])
  const [fechaMonta, setFechaMonta] = useState("")
  const [chapetaMacho, setChapetaMacho] = useState("")
  const [chapetaHembra, setChapetaHembra] = useState("")
  const [numeroMonta, setNumeroMonta] = useState("")
  const [posibleFechaParto, setPosibleFechaParto] = useState("")
  const [responsable, setResponsable] = useState("")
  const [enviando, setEnviando] = useState(false)

  const [open, setOpen] = useState(false)

  const esModoEdicion = Boolean(usuarioEditor);

  useEffect(() => {
    async function cargar() {
      try {
        const res = await fetch("http://localhost:3001/api/livestock/livestockAll")
        const json = await res.json()
        const datos = Array.isArray(json?.data) ? json.data : Array.isArray(json?.data?.data) ? json.data.data : Array.isArray(json?.animales) ? json.animales : Array.isArray(json) ? json : []
        setAnimales(datos)
      } catch (e) {
        console.error(e)
      }
    }
    cargar()
  }, [])

  useEffect(() => {
    async function cargarResponsables() {
      try {
        const res = await fetch("http://localhost:3001/api/responsible/responsibleAll")
        const json = await res.json()
        const datos = Array.isArray(json?.data?.data) ? json.data.data : Array.isArray(json?.data) ? json.data : Array.isArray(json) ? json : []
        setResponsables(datos)
      } catch (e) {
        console.error("Error cargando responsables:", e)
      }
    }
    cargarResponsables()
  }, [])

  useEffect(() => {
    if (usuarioEditor) {
      setFechaMonta(usuarioEditor.fechaMonta ? usuarioEditor.fechaMonta.split('T')[0] : "")
      setChapetaMacho(usuarioEditor.chapetaMacho || "")
      setChapetaHembra(usuarioEditor.chapetaHembra || "")
      setNumeroMonta(usuarioEditor.numeroMonta || "")
      setPosibleFechaParto(usuarioEditor.posibleFechaParto ? usuarioEditor.posibleFechaParto.split('T')[0] : "")
      setResponsable(usuarioEditor.responsable || "")
    } else {
      setFechaMonta("")
      setChapetaMacho("")
      setChapetaHembra("")
      setNumeroMonta("")
      setPosibleFechaParto("")
      setResponsable("")
    }
  }, [usuarioEditor, isOpen])

  const listaAnimales = Array.isArray(animales) ? animales : []
  const machos = listaAnimales.filter(a => (a.sexo || "").toLowerCase() === "macho")
  const hembras = listaAnimales.filter(a => (a.sexo || "").toLowerCase() === "hembra")

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setEnviando(true)

    const macho = machos.find(a => String(a.chapeta) === String(chapetaMacho))
    const hembra = hembras.find(a => String(a.chapeta) === String(chapetaHembra))

    if (!macho || !hembra) {
      alert("Debe seleccionar un macho y una hembra válidos.")
      setEnviando(false)
      return
    }

    const nuevaMonta = {
      fechaMonta,
      numeroMonta,
      chapetaMacho: macho.chapeta,
      chapetaHembra: hembra.chapeta,
      posibleFechaParto,
      responsable,
      active: true 
    }

    const url = esModoEdicion
      ? `http://localhost:3001/api/mounts/mounts/${usuarioEditor?.id}`
      : "http://localhost:3001/api/mounts/mounts"
    const method = esModoEdicion ? "PUT" : "POST"

    try {
      const res = await fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nuevaMonta)
      })

      if (!res.ok) throw new Error()

      setFechaMonta("")
      setChapetaMacho("")
      setChapetaHembra("")
      setNumeroMonta("")
      setPosibleFechaParto("")
      setResponsable("")
      setOpen(false)
      if (onSuccess) onSuccess()
      window.dispatchEvent(new Event("Mounts:created"))
      toast.add({
        title: "Éxito",
        description: esModoEdicion ? "La monta se actualizó correctamente" : "La monta se registró correctamente",
        type: "success",
      });
    } catch {
      toast.add({
        title: "Corregir",
        description: "No se pudo guardar la monta. Intenta de nuevo.",
        type: "error",
      });
      return;
    } finally {
      setEnviando(false)
    }
  }

  const dialogOpen = isOpen !== undefined ? isOpen : open
  const setDialogOpen = (valor: boolean) => {
    if (onClose && !valor) onClose()
    setOpen(valor)
  }

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>

      <DialogContent className="sm:max-w-[425px] md:max-w-[800px] max-h-[90vh] overflow-y-auto">
        <DialogHeader className="text-2xl font-bold text-[#000000]">
          {/* 6. Título dinámico */}
          {esModoEdicion ? "Editar Monta" : "Crear Monta"}
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
          <div>
            <label className="block text-sm font-semibold text-[#000000] mb-2">Fecha de Monta</label>
            <input type="date" required value={fechaMonta} onChange={e => setFechaMonta(e.target.value)}
              className="w-full border border-[#d7ccc8] rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-gray-200" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#000000] mb-2">Chapeta del Macho</label>
            <select required value={chapetaMacho} onChange={e => setChapetaMacho(e.target.value)}
              className="w-full border border-[#d7ccc8] rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-gray-200">
              <option value="">Selecciona una chapeta</option>
              {machos.map(m => (
                <option key={m.id} value={m.chapeta}>{m.chapeta} - {m.nombre}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#000000] mb-2">Chapeta de la Hembra</label>
            <select required value={chapetaHembra} onChange={e => setChapetaHembra(e.target.value)}
              className="w-full border border-[#d7ccc8] rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-gray-200">
              <option value="">Selecciona una chapeta</option>
              {hembras.map(h => (
                <option key={h.id} value={h.chapeta}>{h.chapeta} - {h.nombre}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#000000] mb-2">Número de Monta</label>
            <input type="number" required value={numeroMonta} onChange={e => setNumeroMonta(e.target.value)}
              className="w-full border border-[#d7ccc8] rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-gray-200" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#000000] mb-2">Posible Fecha de Parto</label>
            <input type="date" required value={posibleFechaParto} onChange={e => setPosibleFechaParto(e.target.value)}
              className="w-full border border-[#d7ccc8] rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-gray-200" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#000000] mb-2">Responsable *</label>
            <select
              required
              value={responsable}
              onChange={(e) => setResponsable(e.target.value)}
              className="w-full border border-[#d7ccc8] rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-gray-200"
            >
              <option value="">Selecciona un responsable</option>
              {responsables.map((r: any) => (
                <option key={r.id} value={r.nombre}>
                  {r.nombre}
                </option>
              ))}
            </select>
          </div>

          <DialogDescription className="text-gray-500 md:col-span-2">
            Ingresa la información de la monta realizada.
          </DialogDescription>

          <DialogFooter className="md:col-span-2 flex justify-end mt-2 !border-t-0 !bg-transparent">
            <button
              type="button"
              onClick={() => setDialogOpen(false)}
              className="bg-gray-100 border border-gray-300 text-gray-700 font-semibold px-6 py-3 rounded-lg shadow-sm hover:bg-gray-200 hover:border-gray-400 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={enviando}
              className="bg-[#aff5af] text-black font-semibold px-8 py-3 rounded-lg shadow-sm hover:bg-[#ccf0bc] hover:border-[#E2EFE2] transition disabled:opacity-50"
            >
              {enviando ? "Registrando..." : esModoEdicion ? "Actualizar Monta" : "Guardar"}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}