"use client"
import { useState, useEffect } from "react"
import { Search, CirclePlus, Pencil } from "lucide-react" 
import FormCreacionProduction, { Production } from "@/components/production/formCreacion" 

function formatearFecha(fechaISO: string) {
  if (!fechaISO) return "—"
  const fecha = new Date(fechaISO)
  return fecha.toLocaleDateString("es-CO")
}

function formatearMoneda(valor: number) {
  if (valor === null || valor === undefined) return "—"
  return new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(valor)
}

type Props = {
  busqueda?: string
  headerExtra?: React.ReactNode
}

export default function TablaProduction({ busqueda = "", headerExtra }: Props) {
  const [produccion, setProduccion] = useState([])
  const [cargando, setCargando] = useState(true)
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10
  })

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [usuarioEditor, setUsuarioEditor] = useState<Production | null>(null)

  const cargarProduccion = async (page = 1) => {
    setCargando(true)
    try {
      const limit = 10
      const offset = (page - 1) * limit
      const respuesta = await fetch(`http://localhost:3001/api/production/productionAll?limit=${limit}&offset=${offset}`)
      const datos = await respuesta.json()
      
      if (datos.success && datos.data) {
        setProduccion(datos.data.data || [])
        if (datos.data.pagination) {
          setPagination(datos.data.pagination)
        }
      } else {
        setProduccion([])
      }
    } catch (error) {
      console.error("Error al cargar la producción:", error)
      setProduccion([])
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargarProduccion(1)

    const handler = () => cargarProduccion(1)
    window.addEventListener("production:created", handler)
    return () => window.removeEventListener("production:created", handler)
  }, [])

  function handlePageChange(newPage: number) {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      cargarProduccion(newPage)
    }
  }

  function handleEditarProduction(item: Production) {
    setUsuarioEditor(item)
    setIsModalOpen(true)
  }

  function handleAgregarProduction() {
    setUsuarioEditor(null)
    setIsModalOpen(true)
  }

  function handleSuccess() {
    cargarProduccion(pagination.currentPage)
  }

  const produccionFiltrada = produccion.filter((p: any) =>
    (p.productionType || "").toString().toLowerCase().includes(busqueda.toLowerCase()) ||
    (p.fecha || "").toString().toLowerCase().includes(busqueda.toLowerCase()) ||
    (p.descripcionElemento || "").toString().toLowerCase().includes(busqueda.toLowerCase()) ||
    (p.unidadMedida || "").toString().toLowerCase().includes(busqueda.toLowerCase()) ||
    (p.centroCosto || "").toString().toLowerCase().includes(busqueda.toLowerCase()) ||
    (p.nombreTraslada || "").toString().toLowerCase().includes(busqueda.toLowerCase()) ||
    (p.nombreRecibe || "").toString().toLowerCase().includes(busqueda.toLowerCase()) ||
    (p.instructorTecnico || "").toString().toLowerCase().includes(busqueda.toLowerCase()) ||
    (p.observaciones || "").toString().toLowerCase().includes(busqueda.toLowerCase()) ||
    (typeof p.active === "boolean" && (p.active ? "activo" : "inactivo").includes(busqueda.toLowerCase()))
  )

  return (
    <div className="py-10 px-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">

        <div className="bg-white p-6">
          <h1 className="text-2xl font-bold tracking-tight text-[#000000]">Producción</h1>
          <p className="text-gray-500 mt-1 text-sm">Registro de producción y control de productos</p>

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mt-4">
            <div className="relative w-full max-w-xs">
              {headerExtra}
            </div>
            
            <button onClick={handleAgregarProduction} className="bg-[#aff5af] text-black font-semibold px-6 py-2 rounded-lg shadow-sm hover:bg-[#ccf0bc] hover:border-[bg-[#E2EFE2]] transition flex items-center gap-2">
              <CirclePlus className="w-5 h-5" /> Agregar Producción
            </button>
          </div>
        </div>

        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-[#844243] text-white">
                  <th className="p-3 text-left font-semibold text-sm rounded-l-lg">Tipo</th>
                  <th className="p-3 text-left font-semibold text-sm">Fecha</th>
                  <th className="p-3 text-left font-semibold text-sm">Descripción</th>
                  <th className="p-3 text-left font-semibold text-sm">Unidad</th>
                  <th className="p-3 text-left font-semibold text-sm">Cantidad</th>
                  <th className="p-3 text-left font-semibold text-sm">Valor Unitario</th>
                  <th className="p-3 text-left font-semibold text-sm">Valor Total</th>
                  <th className="p-3 text-left font-semibold text-sm">Fecha Vencimiento</th>
                  <th className="p-3 text-left font-semibold text-sm">Centro de Costo</th>
                  <th className="p-3 text-left font-semibold text-sm">Quien Traslada</th>
                  <th className="p-3 text-left font-semibold text-sm">Quien Recibe</th>
                  <th className="p-3 text-left font-semibold text-sm">Instructor Técnico</th>
                  <th className="p-3 text-left font-semibold text-sm">Observaciones</th>
                  <th className="p-3 text-left font-semibold text-sm">Estado</th>
                  <th className="p-3 text-left font-semibold text-sm rounded-r-lg">Acciones</th>
                </tr>
              </thead>

              <tbody>
                {cargando && (
                  <tr>
                    <td colSpan={15} className="p-6 text-center text-gray-500">
                      Cargando producción...
                    </td>
                  </tr>
                )}

                {!cargando && produccion.length === 0 && (
                  <tr>
                    <td colSpan={15} className="p-6 text-center text-gray-500">
                      Todavía no hay producción registrada.
                    </td>
                  </tr>
                )}

                {!cargando && produccionFiltrada.length === 0 && produccion.length > 0 && (
                  <tr>
                    <td colSpan={15} className="p-6 text-center text-gray-500">
                      No se encontraron registros que coincidan con la búsqueda.
                    </td>
                  </tr>
                )}

                {!cargando && produccionFiltrada.map(function renderFila(item: any) {
                  return (
                    <tr key={item.id} className="border-b border-gray-100 hover:bg-[#faf8f5] transition-colors">
                      <td className="p-3 text-sm text-gray-800 capitalize">{item.productionType}</td>
                      <td className="p-3 text-sm text-gray-800">{formatearFecha(item.fecha)}</td>
                      <td className="p-3 text-sm text-gray-800 capitalize">{item.descripcionElemento}</td>
                      <td className="p-3 text-sm text-gray-800 capitalize">{item.unidadMedida}</td>
                      <td className="p-3 text-sm text-gray-800">{item.cantidad}</td>
                      <td className="p-3 text-sm text-gray-800">{formatearMoneda(item.valorUnitario)}</td>
                      <td className="p-3 text-sm text-gray-800">{formatearMoneda(item.valorTotal)}</td>
                      <td className="p-3 text-sm text-gray-800">{formatearFecha(item.fechaVencimiento)}</td>
                      <td className="p-3 text-sm text-gray-800 capitalize">{item.centroCosto}</td>
                      <td className="p-3 text-sm text-gray-800 capitalize">{item.nombreTraslada}</td>
                      <td className="p-3 text-sm text-gray-800 capitalize">{item.nombreRecibe}</td>
                      <td className="p-3 text-sm text-gray-800 capitalize">{item.instructorTecnico}</td>
                      <td className="p-3 text-sm text-gray-800 capitalize">{item.observaciones || "—"}</td>
                      <td className="p-3 text-sm text-gray-800">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${item.active
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                          }`}>
                          {item.active ? "Activo" : "Inactivo"}
                        </span>
                      </td>
                      <td className="p-3 text-sm text-gray-800">
                        <button
                          onClick={() => handleEditarProduction(item)}
                          className="text-blue-600 hover:text-blue-800 transition"
                        >
                          <Pencil className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {!cargando && pagination.totalPages > 0 && busqueda.length === 0 && (
            <div className="flex flex-col sm:flex-row justify-between items-center mt-6 pt-4 border-t border-gray-200 gap-4">
              <div className="text-sm text-gray-600">
                Total de registros: <span className="font-semibold text-[#3E2723]">{pagination.totalItems}</span> | Página <span className="font-semibold text-[#3E2723]">{pagination.currentPage}</span> de {pagination.totalPages}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handlePageChange(pagination.currentPage - 1)}
                  disabled={pagination.currentPage === 1}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition border ${
                    pagination.currentPage === 1
                      ? "bg-gray-50 text-gray-400 border-gray-200 cursor-not-allowed"
                      : "bg-white text-[#3E2723] border-[#E8D9C5] hover:bg-[#E8D9C5]"
                  }`}
                >
                  ← Anterior
                </button>
                <button
                  onClick={() => handlePageChange(pagination.currentPage + 1)}
                  disabled={pagination.currentPage === pagination.totalPages}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition border ${
                    pagination.currentPage === pagination.totalPages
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

      <FormCreacionProduction
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleSuccess}
        usuarioEditor={usuarioEditor}
      />
    </div>
  );
}