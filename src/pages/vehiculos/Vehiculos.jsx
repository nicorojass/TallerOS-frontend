import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  useVehiculos,
  useCrearVehiculo,
  useEditarVehiculo,
  useEliminarVehiculo,
} from "../../hooks/useVehiculos";
import { useClientes } from "../../hooks/useClientes";

const TIPOS = ["AUTO", "MOTO", "CAMIONETA", "CAMION", "OTRO"];

// ── Modal Crear / Editar ────────────────────────────────────────────────────
function VehiculoModal({ vehiculo, onClose }) {
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: vehiculo ?? {},
  });
  const crear = useCrearVehiculo();
  const editar = useEditarVehiculo();
  const mutation = vehiculo ? editar : crear;

  const { data: clientes = [] } = useClientes();

  const onSubmit = (data) => {
    const payload = vehiculo
      ? { ...data, id: vehiculo.id, anio: Number(data.anio), kilometraje: Number(data.kilometraje) }
      : { ...data, anio: Number(data.anio), kilometraje: Number(data.kilometraje) };
    mutation.mutate(payload, { onSuccess: onClose });
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          {vehiculo ? "Editar vehículo" : "Nuevo vehículo"}
        </h2>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
          {/* Cliente */}
          <div>
            <label className="text-xs font-medium text-gray-600">Cliente</label>
            <select
              {...register("clienteId", { required: true })}
              className={`w-full mt-1 px-3 py-2 text-sm border rounded-lg outline-none focus:ring-2 focus:ring-[#1E3A5F] ${errors.clienteId ? "border-red-400" : "border-gray-300"}`}
            >
              <option value="">Seleccionar cliente...</option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre} {c.apellido}
                </option>
              ))}
            </select>
          </div>

          {/* Patente + Tipo */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-600">Patente</label>
              <input
                {...register("patente", { required: true })}
                className={`w-full mt-1 px-3 py-2 text-sm border rounded-lg outline-none focus:ring-2 focus:ring-[#1E3A5F] uppercase ${errors.patente ? "border-red-400" : "border-gray-300"}`}
                style={{ textTransform: "uppercase" }}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600">Tipo</label>
              <select
                {...register("tipo", { required: true })}
                className={`w-full mt-1 px-3 py-2 text-sm border rounded-lg outline-none focus:ring-2 focus:ring-[#1E3A5F] ${errors.tipo ? "border-red-400" : "border-gray-300"}`}
              >
                <option value="">Seleccionar...</option>
                {TIPOS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Marca + Modelo */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-600">Marca</label>
              <input
                {...register("marca", { required: true })}
                className={`w-full mt-1 px-3 py-2 text-sm border rounded-lg outline-none focus:ring-2 focus:ring-[#1E3A5F] ${errors.marca ? "border-red-400" : "border-gray-300"}`}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600">Modelo</label>
              <input
                {...register("modelo", { required: true })}
                className={`w-full mt-1 px-3 py-2 text-sm border rounded-lg outline-none focus:ring-2 focus:ring-[#1E3A5F] ${errors.modelo ? "border-red-400" : "border-gray-300"}`}
              />
            </div>
          </div>

          {/* Año + Km + Color */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-600">Año</label>
              <input
                type="number"
                {...register("anio")}
                className="w-full mt-1 px-3 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-[#1E3A5F]"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600">Kilometraje</label>
              <input
                type="number"
                {...register("kilometraje")}
                className="w-full mt-1 px-3 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-[#1E3A5F]"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600">Color</label>
              <input
                {...register("color")}
                className="w-full mt-1 px-3 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-[#1E3A5F]"
              />
            </div>
          </div>

          {mutation.isError && (
            <p className="text-xs text-red-500">Error al guardar. Intentá de nuevo.</p>
          )}

          <div className="flex justify-end gap-2 mt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={mutation.isPending}
              className="px-4 py-2 text-sm rounded-lg bg-[#1E3A5F] text-white hover:bg-[#16304f] disabled:opacity-60"
            >
              {mutation.isPending ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Modal Confirmar Eliminar ────────────────────────────────────────────────
function ConfirmarEliminar({ vehiculo, onClose }) {
  const eliminar = useEliminarVehiculo();

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-2">Eliminar vehículo</h2>
        <p className="text-sm text-gray-600 mb-6">
          ¿Eliminás{" "}
          <span className="font-medium">
            {vehiculo.marca} {vehiculo.modelo} ({vehiculo.patente})
          </span>
          ? Esta acción no se puede deshacer.
        </p>
        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50"
          >
            Cancelar
          </button>
          <button
            onClick={() => eliminar.mutate(vehiculo.id, { onSuccess: onClose })}
            disabled={eliminar.isPending}
            className="px-4 py-2 text-sm rounded-lg bg-red-500 text-white hover:bg-red-600 disabled:opacity-60"
          >
            {eliminar.isPending ? "Eliminando..." : "Eliminar"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Página principal ────────────────────────────────────────────────────────
export default function Vehiculos() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState(null); // null | "crear" | { vehiculo }
  const [aEliminar, setAEliminar] = useState(null);

  const { data: todosLosVehiculos = [], isLoading, isError } = useVehiculos();

  const q = query.toLowerCase();
  const vehiculos = q
    ? todosLosVehiculos.filter(
        (v) =>
          v.patente.toLowerCase().includes(q) ||
          v.marca.toLowerCase().includes(q) ||
          v.modelo.toLowerCase().includes(q) ||
          `${v.clienteNombre} ${v.clienteApellido}`.toLowerCase().includes(q) ||
          (v.tipo && v.tipo.toLowerCase().includes(q)) ||
          (v.color && v.color.toLowerCase().includes(q))
      )
    : todosLosVehiculos;

  const handleBuscar = (e) => {
    e.preventDefault();
    setQuery(search.trim());
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Vehículos</h1>
          <p className="text-sm text-gray-500 mt-0.5">{vehiculos.length} registros</p>
        </div>
        <button
          onClick={() => setModal("crear")}
          className="px-4 py-2 bg-[#1E3A5F] text-white text-sm font-medium rounded-lg hover:bg-[#16304f] transition-colors"
        >
          + Nuevo vehículo
        </button>
      </div>

      {/* Buscador */}
      <form onSubmit={handleBuscar} className="flex gap-2 mb-6">
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            if (e.target.value === "") setQuery("");
          }}
          placeholder="Buscar por patente, marca, modelo, cliente..."
          className="flex-1 px-4 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-[#1E3A5F]"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-[#F97316] text-white text-sm font-medium rounded-lg hover:bg-orange-600 transition-colors"
        >
          Buscar
        </button>
      </form>

      {/* Tabla */}
      {isLoading ? (
        <p className="text-sm text-gray-500">Cargando...</p>
      ) : isError ? (
        <p className="text-sm text-red-500">Error al cargar vehículos.</p>
      ) : vehiculos.length === 0 ? (
        <p className="text-sm text-gray-500">No se encontraron vehículos.</p>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Patente</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Vehículo</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Tipo</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Año</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Km</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Cliente</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {vehiculos.map((v) => (
                <tr key={v.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-800 uppercase">{v.patente}</td>
                  <td className="px-4 py-3 text-gray-700">
                    {v.marca} {v.modelo}
                    {v.color && <span className="text-gray-400 ml-1">· {v.color}</span>}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{v.tipo || "—"}</td>
                  <td className="px-4 py-3 text-gray-600">{v.anio || "—"}</td>
                  <td className="px-4 py-3 text-gray-600">
                    {v.kilometraje != null ? v.kilometraje.toLocaleString("es-AR") : "—"}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {v.clienteNombre} {v.clienteApellido}
                  </td>
                  <td className="px-4 py-3 flex justify-end gap-2">
                    <button
                      onClick={() => setModal(v)}
                      className="px-3 py-1 text-xs rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => setAEliminar(v)}
                      className="px-3 py-1 text-xs rounded-lg border border-red-200 text-red-500 hover:bg-red-50"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modales */}
      {modal === "crear" && <VehiculoModal onClose={() => setModal(null)} />}
      {modal && modal !== "crear" && (
        <VehiculoModal vehiculo={modal} onClose={() => setModal(null)} />
      )}
      {aEliminar && (
        <ConfirmarEliminar vehiculo={aEliminar} onClose={() => setAEliminar(null)} />
      )}
    </div>
  );
}
