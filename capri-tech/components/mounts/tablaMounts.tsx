"use client"

import { useEffect, useState } from "react"
import { Pencil, CirclePlus } from "lucide-react" 
import FormCreacionMount, { Mount } from "@/components/mounts/formCreacion" 

function formatearFecha(fechaISO: string) {
  if (!fechaISO) return "—"
  return new Date(fechaISO).toLocaleDateString("es-CO")
}

type Props = {
  busqueda?: string
  headerExtra?: React.ReactNode
}

export default function TablaMounts({ busqueda = "", headerExtra }: Props) {
  const [montas, setMontas] = useState<any[]>([])
  const [cargando, setCargando] = useState(true)
  const [paginaActual, setPaginaActual] = useState(1)
  const [totalPaginas, setTotalPaginas] = useState(1)
  const [totalItems, setTotalItems] = useState(0)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [usuarioEditor, setUsuarioEditor] = useState<Mount | null>(null)

  const cargarMontas = async (pagina = 1) => {
    try {
      setCargando(true)
      const limite = 10
      const offset = (pagina - 1) * limite
      const res = await fetch(`http://localhost:3001/api/mounts/mountsAll?limit=${limite}&offset=${offset}`)
      const json = await res.json()

      console.log("Respuesta MONTAS:", json)

      if (json.success && json.data) {
        const dataList = json.data.data || json.data || []
        setMontas(dataList)
        setTotalItems(json.data.totalItems || 0)
        setTotalPaginas(json.data.totalPages || 1)
        setPaginaActual(json.data.currentPage || 1)
      } else {
        setMontas([])
      }
    } catch (e) {
      console.error("Error al cargar montas:", e)
      setMontas([])
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargarMontas(1)

    const handler = () => cargarMontas(1)
    window.addEventListener("Mounts:created", handler)
    return () => window.removeEventListener("Mounts:created", handler)
  }, [])

  function irPagina(pagina: number) {
    if (pagina >= 1 && pagina <= totalPaginas) {
      cargarMontas(pagina)
    }
  }

  function handleEditarMount(item: Mount) {
    setUsuarioEditor(item)
    setIsModalOpen(true)
  }

  function handleAgregarMount() {
    setUsuarioEditor(null)
    setIsModalOpen(true)
  }

  function handleSuccess() {
    cargarMontas(paginaActual)
  }

  const montasFiltradas = montas.filter((m: any) =>
    (m.fechaMonta || "").toString().toLowerCase().includes(busqueda.toLowerCase()) ||
    (m.chapetaMacho || "").toString().toLowerCase().includes(busqueda.toLowerCase()) ||
    (m.chapetaHembra || "").toString().toLowerCase().includes(busqueda.toLowerCase()) ||
    (m.numeroMonta || "").toString().toLowerCase().includes(busqueda.toLowerCase()) ||
    (m.posibleFechaParto || "").toString().toLowerCase().includes(busqueda.toLowerCase()) ||
    (m.responsable || "").toString().toLowerCase().includes(busqueda.toLowerCase()) ||
    (typeof m.active === "boolean" && (m.active ? "activo" : "inactivo").includes(busqueda.toLowerCase()))
  )

  return (
    <div className="py-10 px-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
        <div className="bg-white p-6">
          <h1 className="text-2xl font-bold tracking-tight text-[#000000]">Montas</h1>
          <p className="text-gray-500 mt-1 text-sm">Registro de montas y seguimiento reproductivo</p>

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mt-4">
            <div className="relative w-full max-w-xs">
              {headerExtra}
            </div>
            
            <button onClick={handleAgregarMount} className="bg-[#aff5af] text-black font-semibold px-6 py-2 rounded-lg shadow-sm hover:bg-[#ccf0bc] hover:border-[bg-[#E2EFE2]] transition flex items-center gap-2">
              <CirclePlus className="w-5 h-5" /> Agregar Monta
            </button>
          </div>
        </div>

        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-[#844243] text-white">
                  <th className="p-3 text-left font-semibold text-sm rounded-l-lg">Fecha de Monta</th>
                  <th className="p-3 text-left font-semibold text-sm">Chapeta del Macho</th>
                  <th className="p-3 text-left font-semibold text-sm">Chapeta de la Hembra</th>
                  <th className="p-3 text-left font-semibold text-sm">Número de Monta</th>
                  <th className="p-3 text-left font-semibold text-sm">Posible Fecha de Parto</th>
                  <th className="p-3 text-left font-semibold text-sm">Responsable</th>
                  <th className="p-3 text-left font-semibold text-sm">Estado</th>
                  {/* 4. Columna de Acciones agregada */}
                  <th className="p-3 text-left font-semibold text-sm rounded-r-lg">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {cargando && (
                  <tr>
                    <td colSpan={8} className="p-6 text-center text-gray-500">Cargando montas...</td>
                  </tr>
                )}
                
                {!cargando && montas.length === 0 && (
                  <tr>
                    <td colSpan={8} className="p-6 text-center text-gray-500">Todavía no hay montas registradas.</td>
                  </tr>
                )}

                {!cargando && montasFiltradas.length === 0 && montas.length > 0 && (
                  <tr>
                    <td colSpan={8} className="p-6 text-center text-gray-500">
                      No se encontraron montas que coincidan con la búsqueda.
                    </td>
                  </tr>
                )}

                {!cargando && montasFiltradas.map((item: any) => (
                  <tr key={item.id} className="border-b border-gray-100 hover:bg-[#faf8f5] transition-colors">
                    <td className="p-3 text-sm text-gray-800">{formatearFecha(item.fechaMonta)}</td>
                    <td className="p-3 text-sm text-gray-800">{item.chapetaMacho}</td>
                    <td className="p-3 text-sm text-gray-800">{item.chapetaHembra}</td>
                    <td className="p-3 text-sm text-gray-800">{item.numeroMonta}</td>
                    <td className="p-3 text-sm text-gray-800">{formatearFecha(item.posibleFechaParto)}</td>
                    <td className="p-3 text-sm text-gray-800 capitalize">{item.responsable || "—"}</td>
                    <td className="p-3 text-sm text-gray-800">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${item.active
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                        }`}>
                        {item.active ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                    {/* 5. Botón de Editar */}
                    <td className="p-3 text-sm text-gray-800">
                      <button
                        onClick={() => handleEditarMount(item)}
                        className="text-blue-600 hover:text-blue-800 transition"
                      >
                        <Pencil className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!cargando && totalItems > 0 && busqueda.length === 0 && (
            <div className="flex flex-col sm:flex-row justify-between items-center mt-6 pt-4 border-t border-gray-200 gap-4">
              <div className="text-sm text-gray-600">
                Total de registros: <span className="font-semibold text-[#3E2723]">{totalItems}</span> | Página <span className="font-semibold text-[#3E2723]">{paginaActual}</span> de {totalPaginas}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => irPagina(paginaActual - 1)}
                  disabled={paginaActual === 1}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition border ${
                    paginaActual === 1
                      ? "bg-gray-50 text-gray-400 border-gray-200 cursor-not-allowed"
                      : "bg-white text-[#3E2723] border-[#E8D9C5] hover:bg-[#E8D9C5]"
                  }`}
                >
                  ← Anterior
                </button>
                <button
                  onClick={() => irPagina(paginaActual + 1)}
                  disabled={paginaActual === totalPaginas}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition border ${
                    paginaActual === totalPaginas
                      ? "bg-gray-50 text-gray-400 border-gray-200 cursor-not-allowed"
                      : "bg-white text-[#3E2723] border-[#E8D9C5] hover:bg-[#E8D9C5]"
                  }`}
                >
                  Siguiente →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <FormCreacionMount
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleSuccess}
        usuarioEditor={usuarioEditor}
      />
    </div>
  )
}