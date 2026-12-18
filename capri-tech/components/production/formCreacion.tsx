"use client"

import { useState, useEffect } from "react"
import { Toaster, toast } from "@/components/ui/toast";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
} from "@/components/ui/dialog"

export interface Production {
  id: number;
  productionType: string;
  fecha: string;
  descripcionElemento: string;
  unidadMedida: string;
  cantidad: string;
  valorUnitario: string;
  valorTotal: string;
  fechaVencimiento: string;
  centroCosto: string;
  nombreTraslada: string;
  nombreRecibe: string;
  instructorTecnico: string;
  observaciones: string;
  active: boolean;
}

interface FormCreacionProductionProps {
  isOpen?: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
  usuarioEditor?: Production | null;
}

function FormCreacionProduction({
  isOpen,
  onClose,
  onSuccess,
  usuarioEditor = null,
}: FormCreacionProductionProps) {
  const [productionType, setProductionType] = useState("carne")
  const [fecha, setFecha] = useState("")
  const [descripcionElemento, setDescripcionElemento] = useState("")
  const [unidadMedida, setUnidadMedida] = useState("")
  const [cantidad, setCantidad] = useState("")
  const [valorUnitario, setValorUnitario] = useState("")
  const [valorTotal, setValorTotal] = useState("")
  const [fechaVencimiento, setFechaVencimiento] = useState("")
  const [centroCosto, setCentroCosto] = useState("")
  const [nombreTraslada, setNombreTraslada] = useState("")
  const [nombreRecibe, setNombreRecibe] = useState("")
  const [instructorTecnico, setInstructorTecnico] = useState("")
  const [observaciones, setObservaciones] = useState("")
  const [enviando, setEnviando] = useState(false)

  const [open, setOpen] = useState(false)

  const esModoEdicion = Boolean(usuarioEditor);

  function limpiarFormulario() {
    setProductionType("carne")
    setFecha("")
    setDescripcionElemento("")
    setUnidadMedida("")
    setCantidad("")
    setValorUnitario("")
    setValorTotal("")
    setFechaVencimiento("")
    setCentroCosto("")
    setNombreTraslada("")
    setNombreRecibe("")
    setInstructorTecnico("")
    setObservaciones("")
  }

  useEffect(() => {
    if (usuarioEditor) {
      setProductionType(usuarioEditor.productionType || "carne")
      setFecha(usuarioEditor.fecha ? usuarioEditor.fecha.split('T')[0] : "")
      setDescripcionElemento(usuarioEditor.descripcionElemento || "")
      setUnidadMedida(usuarioEditor.unidadMedida || "")
      setCantidad(usuarioEditor.cantidad || "")
      setValorUnitario(usuarioEditor.valorUnitario || "")
      setValorTotal(usuarioEditor.valorTotal || "")
      setFechaVencimiento(usuarioEditor.fechaVencimiento ? usuarioEditor.fechaVencimiento.split('T')[0] : "")
      setCentroCosto(usuarioEditor.centroCosto || "")
      setNombreTraslada(usuarioEditor.nombreTraslada || "")
      setNombreRecibe(usuarioEditor.nombreRecibe || "")
      setInstructorTecnico(usuarioEditor.instructorTecnico || "")
      setObservaciones(usuarioEditor.observaciones || "")
    } else {
      limpiarFormulario()
    }
  }, [usuarioEditor, isOpen])

  async function handleSubmit(evento: React.FormEvent) {
    evento.preventDefault()
    setEnviando(true)

    const nuevaProduccion = {
      productionType,
      fecha,
      descripcionElemento,
      unidadMedida,
      cantidad,
      valorUnitario,
      valorTotal,
      fechaVencimiento,
      centroCosto,
      nombreTraslada,
      nombreRecibe,
      instructorTecnico,
      observaciones,
      active: true 
    }

    const url = esModoEdicion
      ? `http://localhost:3001/api/production/production/${usuarioEditor?.id}`
      : "http://localhost:3001/api/production/production"
    const method = esModoEdicion ? "PUT" : "POST"

    try {
      const respuesta = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(nuevaProduccion),
      })

      if (!respuesta.ok) {
        throw new Error("El servidor respondió con un error")
      }

      limpiarFormulario()
      setOpen(false)
      if (onSuccess) onSuccess()
      window.dispatchEvent(new Event("production:created"))
      toast.add({
        title: "Éxito",
        description: esModoEdicion ? "La producción se actualizó correctamente" : "La producción se registró correctamente",
        type: "success",
      });
    } catch (error) {
      console.error("Error al guardar la producción:", error)
      toast.add({
        title: "Corregir",
        description: "No se pudo guardar la producción. Intenta de nuevo.",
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
          {esModoEdicion ? "Editar Producción" : "Crear Producción"}
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
          <div>
            <label className="block text-sm font-semibold text-[#000000] mb-2">Tipo de Producción</label>
            <select required value={productionType} onChange={(e) => setProductionType(e.target.value)}
              className="w-full border border-[#d7ccc8] rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-gray-200">
              <option value="carne">Carne</option>
              <option value="leche">Leche</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#000000] mb-2">Fecha</label>
            <input type="date" required value={fecha} onChange={(e) => setFecha(e.target.value)}
              className="w-full border border-[#d7ccc8] rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-gray-200" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#000000] mb-2">Descripción</label>
            <input type="text" required value={descripcionElemento} onChange={(e) => setDescripcionElemento(e.target.value)}
              className="w-full border border-[#d7ccc8] rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-gray-200" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#000000] mb-2">Unidad de Medida</label>
            <input type="text" required value={unidadMedida} onChange={(e) => setUnidadMedida(e.target.value)}
              className="w-full border border-[#d7ccc8] rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-gray-200" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#000000] mb-2">Cantidad</label>
            <input type="number" required value={cantidad} onChange={(e) => setCantidad(e.target.value)}
              className="w-full border border-[#d7ccc8] rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-gray-200" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#000000] mb-2">Valor Unitario</label>
            <input type="number" required value={valorUnitario} onChange={(e) => setValorUnitario(e.target.value)}
              className="w-full border border-[#d7ccc8] rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-gray-200" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#000000] mb-2">Valor Total</label>
            <input type="number" required value={valorTotal} onChange={(e) => setValorTotal(e.target.value)}
              className="w-full border border-[#d7ccc8] rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-gray-200" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#000000] mb-2">Fecha de Vencimiento</label>
            <input type="date" required value={fechaVencimiento} onChange={(e) => setFechaVencimiento(e.target.value)}
              className="w-full border border-[#d7ccc8] rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-gray-200" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#000000] mb-2">Centro de Costo</label>
            <input type="text" required value={centroCosto} onChange={(e) => setCentroCosto(e.target.value)}
              className="w-full border border-[#d7ccc8] rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-gray-200" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#000000] mb-2">Nombre de quien Traslada</label>
            <input type="text" required value={nombreTraslada} onChange={(e) => setNombreTraslada(e.target.value)}
              className="w-full border border-[#d7ccc8] rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-gray-200" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#000000] mb-2">Nombre de quien Recibe</label>
            <input type="text" required value={nombreRecibe} onChange={(e) => setNombreRecibe(e.target.value)}
              className="w-full border border-[#d7ccc8] rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-gray-200" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#000000] mb-2">Instructor Técnico</label>
            <input type="text" required value={instructorTecnico} onChange={(e) => setInstructorTecnico(e.target.value)}
              className="w-full border border-[#d7ccc8] rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-gray-200" />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-[#000000] mb-2">Observaciones</label>
            <textarea
              rows={4}
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              maxLength={200}
              placeholder="Escribe alguna observación (opcional)"
              className="w-full border border-[#d7ccc8] rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-gray-200 resize-none"
            />
            <div className="flex justify-end mt-1">
              <span className="text-xs text-gray-400">
                {observaciones.length} / 200
              </span>
            </div>
            <DialogDescription className="text-gray-500">
            Ingresa la información de la producción.
          </DialogDescription>
          </div>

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
              {enviando ? "Registrando..." : esModoEdicion ? "Actualizar Producción" : "Guardar"}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default FormCreacionProduction