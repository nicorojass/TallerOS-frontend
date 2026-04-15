import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  useTurnos,
  useCrearTurno,
  useEditarTurno,
  useEliminarTurno,
  useCambiarEstadoTurno,
} from "../../hooks/useTurnos";
import { useClientes } from "../../hooks/useClientes";
import { useVehiculos } from "../../hooks/useVehiculos";

// ── Constantes ──────────────────────────────────────────────────────────────
const ESTADOS = ["PENDIENTE", "CONFIRMADO", "CANCELADO", "COMPLETADO"];

const ESTADO_CONFIG = {
  PENDIENTE: { label: "Pendiente", badge: "bg-yellow-100 text-yellow-700" },
  CONFIRMADO: { label: "Confirmado", badge: "bg-green-100 text-green-700" },
  CANCELADO: { label: "Cancelado", badge: "bg-red-100 text-red-500" },
  COMPLETADO: { label: "Completado", badge: "bg-gray-100 text-gray-500" },
};

const fmtFecha = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

const fmtHora = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" });
};

// Convierte ISO a valor para datetime-local input
const toDatetimeLocal = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

// ── Modal Crear / Editar ────────────────────────────────────────────────────
function TurnoModal({ turno, onClose }) {
  const { data: clientes = [] } = useClientes();
  const { data: todosVehiculos = [] } = useVehiculos();

  const crear = useCrearTurno();
  const editar = useEditarTurno();
  const mutation = turno ? editar : crear;

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: turno
      ? { ...turno, fechaHora: toDatetimeLocal(turno.fechaHora) }
      : { estado: "PENDIENTE" },
  });

  const clienteId = watch("clienteId");
  const vehiculosFiltrados = todosVehiculos.filter(
    (v) => String(v.clienteId) === String(clienteId),
  );

  const onSubmit = (data) => {
    const payload = {
      ...data,
      clienteId: Number(data.clienteId),
      vehiculoId: data.vehiculoId ? Number(data.vehiculoId) : null,
      fechaHora: data.fechaHora,
    };
    if (turno) payload.id = turno.id;
    mutation.mutate(payload, { onSuccess: onClose });
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800">
            {turno ? "Editar turno" : "Nuevo turno"}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl leading-none"
          >
            ×
          </button>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="px-6 py-4 flex flex-col gap-4"
        >
          {/* Fecha y hora */}
          <div>
            <label className="text-xs font-medium text-gray-600">
              Fecha y hora *
            </label>
            <input
              type="datetime-local"
              {...register("fechaHora", { required: true })}
              className={`w-full mt-1 px-3 py-2 text-sm border rounded-lg outline-none focus:ring-2 focus:ring-[#1E3A5F] ${errors.fechaHora ? "border-red-400" : "border-gray-300"}`}
            />
          </div>

          {/* Cliente + Vehículo */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-600">
                Cliente *
              </label>
              <select
                {...register("clienteId", { required: true })}
                className={`w-full mt-1 px-3 py-2 text-sm border rounded-lg outline-none focus:ring-2 focus:ring-[#1E3A5F] ${errors.clienteId ? "border-red-400" : "border-gray-300"}`}
              >
                <option value="">Seleccionar...</option>
                {clientes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre} {c.apellido}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600">
                Vehículo
              </label>
              <select
                {...register("vehiculoId")}
                disabled={!clienteId}
                className="w-full mt-1 px-3 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-[#1E3A5F] disabled:bg-gray-50 disabled:text-gray-400"
              >
                <option value="">Sin vehículo</option>
                {vehiculosFiltrados.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.patente} — {v.marca} {v.modelo}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Motivo */}
          <div>
            <label className="text-xs font-medium text-gray-600">
              Motivo *
            </label>
            <input
              {...register("motivo", { required: true })}
              className={`w-full mt-1 px-3 py-2 text-sm border rounded-lg outline-none focus:ring-2 focus:ring-[#1E3A5F] ${errors.motivo ? "border-red-400" : "border-gray-300"}`}
            />
          </div>

          {/* Observaciones */}
          <div>
            <label className="text-xs font-medium text-gray-600">
              Observaciones
            </label>
            <textarea
              {...register("observaciones")}
              rows={2}
              className="w-full mt-1 px-3 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-[#1E3A5F] resize-none"
            />
          </div>

          {/* Estado (solo al editar) */}
          {turno && (
            <div>
              <label className="text-xs font-medium text-gray-600">
                Estado
              </label>
              <select
                {...register("estado")}
                className="w-full mt-1 px-3 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-[#1E3A5F]"
              >
                {ESTADOS.map((e) => (
                  <option key={e} value={e}>
                    {ESTADO_CONFIG[e].label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {mutation.isError && (
            <p className="text-xs text-red-500">
              Error al guardar. Intentá de nuevo.
            </p>
          )}

          <div className="flex justify-end gap-2 pt-1">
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
function ConfirmarEliminar({ turno, onClose }) {
  const eliminar = useEliminarTurno();
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-2">
          Eliminar turno
        </h2>
        <p className="text-sm text-gray-600 mb-6">
          ¿Eliminás el turno de{" "}
          <span className="font-medium">
            {turno.clienteNombre} {turno.clienteApellido}
          </span>{" "}
          del <span className="font-medium">{fmtFecha(turno.fechaHora)}</span>?
          Esta acción no se puede deshacer.
        </p>
        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50"
          >
            Cancelar
          </button>
          <button
            onClick={() => eliminar.mutate(turno.id, { onSuccess: onClose })}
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
export default function Turnos() {
  const [filtroEstado, setFiltroEstado] = useState("");
  const [modal, setModal] = useState(null);
  const [aEliminar, setAEliminar] = useState(null);

  const { data: todosTurnos = [], isLoading, isError } = useTurnos();
  const cambiarEstado = useCambiarEstadoTurno();

  const turnos = filtroEstado
    ? todosTurnos.filter((t) => t.estado === filtroEstado)
    : todosTurnos;

  // Ordenar por fecha ascendente
  const turnosOrdenados = [...turnos].sort(
    (a, b) => new Date(a.fechaHora) - new Date(b.fechaHora),
  );

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Turnos</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {turnosOrdenados.length} turnos
          </p>
        </div>
        <button
          onClick={() => setModal("crear")}
          className="px-4 py-2 bg-[#1E3A5F] text-white text-sm font-medium rounded-lg hover:bg-[#16304f] transition-colors"
        >
          + Nuevo turno
        </button>
      </div>

      {/* Filtro por estado */}
      <div className="flex gap-2 mb-6 flex-wrap">
        <button
          onClick={() => setFiltroEstado("")}
          className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-colors ${
            filtroEstado === ""
              ? "bg-[#1E3A5F] text-white"
              : "bg-white border border-gray-300 text-gray-600 hover:bg-gray-50"
          }`}
        >
          Todos
        </button>
        {ESTADOS.map((e) => (
          <button
            key={e}
            onClick={() => setFiltroEstado(e === filtroEstado ? "" : e)}
            className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-colors ${
              filtroEstado === e
                ? "bg-[#1E3A5F] text-white"
                : "bg-white border border-gray-300 text-gray-600 hover:bg-gray-50"
            }`}
          >
            {ESTADO_CONFIG[e].label}
          </button>
        ))}
      </div>

      {/* Tabla */}
      {isLoading ? (
        <p className="text-sm text-gray-500">Cargando...</p>
      ) : isError ? (
        <p className="text-sm text-red-500">Error al cargar turnos.</p>
      ) : turnosOrdenados.length === 0 ? (
        <p className="text-sm text-gray-500">No hay turnos.</p>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">
                  Fecha
                </th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">
                  Hora
                </th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">
                  Cliente
                </th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">
                  Vehículo
                </th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">
                  Motivo
                </th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">
                  Estado
                </th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {turnosOrdenados.map((t) => {
                const cfg = ESTADO_CONFIG[t.estado] ?? ESTADO_CONFIG.PENDIENTE;
                return (
                  <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-gray-800 font-medium whitespace-nowrap">
                      {fmtFecha(t.fechaHora)}
                    </td>
                    <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                      {fmtHora(t.fechaHora)}
                    </td>
                    <td className="px-4 py-3 text-gray-800">
                      {t.clienteNombre} {t.clienteApellido}
                      {t.clienteTelefono && (
                        <span className="block text-xs text-gray-400">
                          {t.clienteTelefono}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {t.vehiculoPatente
                        ? `${t.vehiculoPatente} — ${t.vehiculoMarca} ${t.vehiculoModelo}`
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-gray-600 max-w-45 truncate">
                      {t.motivo}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex px-2 py-0.5 text-xs font-medium rounded-full ${cfg.badge}`}
                      >
                        {cfg.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2 flex-wrap">
                        {t.estado === "PENDIENTE" && (
                          <button
                            onClick={() =>
                              cambiarEstado.mutate({
                                id: t.id,
                                nuevoEstado: "CONFIRMADO",
                              })
                            }
                            disabled={cambiarEstado.isPending}
                            className="px-2 py-1 text-xs rounded-lg bg-[#F97316] text-white hover:bg-orange-600 disabled:opacity-60 whitespace-nowrap"
                          >
                            Confirmar
                          </button>
                        )}
                        <button
                          onClick={() => setModal(t)}
                          className="px-2 py-1 text-xs rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => setAEliminar(t)}
                          className="px-2 py-1 text-xs rounded-lg border border-red-200 text-red-500 hover:bg-red-50"
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modales */}
      {modal === "crear" && <TurnoModal onClose={() => setModal(null)} />}
      {modal && modal !== "crear" && (
        <TurnoModal turno={modal} onClose={() => setModal(null)} />
      )}
      {aEliminar && (
        <ConfirmarEliminar
          turno={aEliminar}
          onClose={() => setAEliminar(null)}
        />
      )}
    </div>
  );
}
