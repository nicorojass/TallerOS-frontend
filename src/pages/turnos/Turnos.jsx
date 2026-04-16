import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import {
  useTurnos,
  useCrearTurno,
  useCambiarEstadoTurno,
} from "../../hooks/useTurnos";
import { useClientes } from "../../hooks/useClientes";
import { useVehiculos } from "../../hooks/useVehiculos";

const ro =
  "w-full mt-1 px-3 py-2 text-sm border rounded-lg outline-none focus:ring-2 focus:ring-[#1E3A5F] disabled:bg-gray-50 disabled:text-gray-700 disabled:cursor-default disabled:border-gray-200";

// ── Constantes ──────────────────────────────────────────────────────────────
const ESTADOS = ["CONFIRMADO", "COMPLETADO", "CANCELADO"];

const ESTADO_CONFIG = {
  CONFIRMADO: {
    label: "Confirmado",
    badge: "bg-green-100 text-green-700",
    dot: "bg-green-500",
  },
  COMPLETADO: {
    label: "Completado",
    badge: "bg-gray-100 text-gray-600",
    dot: "bg-gray-400",
  },
  CANCELADO: {
    label: "Cancelado",
    badge: "bg-red-100 text-red-500",
    dot: "bg-red-400",
  },
};

const DIAS_NOMBRE = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const MESES_CORTO = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

// ── Helpers fecha ───────────────────────────────────────────────────────────
const fmtHora = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" });
};

const toDatetimeLocal = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const startOfDay = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

// Lunes 00:00 de la semana de `date`
const getInicioSemana = (date) => {
  const d = startOfDay(date);
  const dow = d.getDay(); // 0=dom .. 6=sab
  const diff = dow === 0 ? -6 : 1 - dow;
  d.setDate(d.getDate() + diff);
  return d;
};

const addDays = (date, days) => {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
};

const sameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const dateKey = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
};

const toDateOnly = (date) => {
  const d = new Date(date);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const fmtFecha = (iso) => {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const fmtRangoSemana = (inicio) => {
  const fin = addDays(inicio, 6);
  const mismoMes = inicio.getMonth() === fin.getMonth();
  const mismoAnio = inicio.getFullYear() === fin.getFullYear();
  if (mismoMes && mismoAnio) {
    return `${inicio.getDate()} – ${fin.getDate()} ${MESES_CORTO[fin.getMonth()]} ${fin.getFullYear()}`;
  }
  if (mismoAnio) {
    return `${inicio.getDate()} ${MESES_CORTO[inicio.getMonth()]} – ${fin.getDate()} ${MESES_CORTO[fin.getMonth()]} ${fin.getFullYear()}`;
  }
  return `${inicio.getDate()} ${MESES_CORTO[inicio.getMonth()]} ${inicio.getFullYear()} – ${fin.getDate()} ${MESES_CORTO[fin.getMonth()]} ${fin.getFullYear()}`;
};

// ── Modal Crear / Ver ───────────────────────────────────────────────────────
function TurnoModal({ turno, onClose, readonly = false }) {
  const { data: clientes = [] } = useClientes();
  const { data: todosVehiculos = [] } = useVehiculos();

  const crear = useCrearTurno();

  const [hh, setHh] = useState(() =>
    turno?.fechaHora
      ? String(new Date(turno.fechaHora).getHours()).padStart(2, "0")
      : "09",
  );
  const [mm, setMm] = useState(() => {
    if (!turno?.fechaHora) return "00";
    const m = new Date(turno.fechaHora).getMinutes();
    const rounded = Math.round(m / 15) * 15;
    return String(rounded >= 60 ? 0 : rounded).padStart(2, "0");
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: turno
      ? { ...turno, fecha: toDateOnly(turno.fechaHora) }
      : {},
  });

  const clienteId = watch("clienteId");
  const vehiculosFiltrados = todosVehiculos.filter(
    (v) => String(v.clienteId) === String(clienteId),
  );

  const onSubmit = (data) => {
    if (readonly) return;
    const payload = {
      motivo: data.motivo,
      observaciones: data.observaciones,
      estado: "CONFIRMADO",
      clienteId: Number(data.clienteId),
      vehiculoId: data.vehiculoId ? Number(data.vehiculoId) : null,
      fechaHora: `${data.fecha}T${hh}:${mm}:00`,
    };
    crear.mutate(payload, { onSuccess: onClose });
  };

  const title = readonly ? "Detalle del turno" : "Nuevo turno";

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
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
          {/* Fecha */}
          <div>
            <label className="text-xs font-medium text-gray-600">Fecha *</label>
            {readonly ? (
              <input
                disabled
                defaultValue={fmtFecha(turno?.fechaHora)}
                className={`${ro} border-gray-300 capitalize`}
              />
            ) : (
              <>
                <input
                  type="date"
                  min="1900-01-01"
                  max="9999-12-31"
                  {...register("fecha", { required: true })}
                  className={`${ro} ${errors.fecha ? "border-red-400" : "border-gray-300"}`}
                />
                <div className="flex gap-2 mt-2">
                  {[
                    { label: "Hoy", val: toDateOnly(new Date()) },
                    {
                      label: "Mañana",
                      val: toDateOnly(addDays(new Date(), 1)),
                    },
                    {
                      label: "Pasado",
                      val: toDateOnly(addDays(new Date(), 2)),
                    },
                  ].map(({ label, val }) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setValue("fecha", val)}
                      className="px-3 py-1.5 text-xs rounded-lg border border-gray-300 text-gray-600 hover:bg-[#1E3A5F]/5 hover:border-[#1E3A5F] transition-colors focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/40"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Hora */}
          <div>
            <label className="text-xs font-medium text-gray-600">Hora *</label>
            {readonly ? (
              <input
                disabled
                defaultValue={fmtHora(turno?.fechaHora)}
                className={`${ro} border-gray-300`}
              />
            ) : (
              <div className="flex items-center gap-2 mt-1">
                <select
                  value={hh}
                  onChange={(e) => setHh(e.target.value)}
                  className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-[#1E3A5F] bg-white cursor-pointer"
                >
                  {Array.from({ length: 24 }, (_, i) =>
                    String(i).padStart(2, "0"),
                  ).map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
                <span className="text-gray-400 font-semibold text-base select-none">
                  :
                </span>
                <select
                  value={mm}
                  onChange={(e) => setMm(e.target.value)}
                  className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-[#1E3A5F] bg-white cursor-pointer"
                >
                  {["00", "15", "30", "45"].map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-600">
                Cliente *
              </label>
              <select
                disabled={readonly}
                {...register("clienteId", { required: !readonly })}
                className={`${ro} ${!readonly && errors.clienteId ? "border-red-400" : "border-gray-300"}`}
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
                disabled={readonly || !clienteId}
                className={`${ro} border-gray-300`}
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

          <div>
            <label className="text-xs font-medium text-gray-600">
              Motivo *
            </label>
            <input
              disabled={readonly}
              {...register("motivo", { required: !readonly })}
              className={`${ro} ${!readonly && errors.motivo ? "border-red-400" : "border-gray-300"}`}
            />
          </div>

          <div>
            <label className="text-xs font-medium text-gray-600">
              Observaciones
            </label>
            <textarea
              disabled={readonly}
              {...register("observaciones")}
              rows={2}
              className={`${ro} border-gray-300 resize-none`}
            />
          </div>

          {readonly && turno?.clienteTelefono && (
            <div>
              <label className="text-xs font-medium text-gray-600">
                Teléfono
              </label>
              <input
                disabled
                defaultValue={turno.clienteTelefono}
                className={`${ro} border-gray-300`}
              />
            </div>
          )}

          {!readonly && crear.isError && (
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
              {readonly ? "Cerrar" : "Cancelar"}
            </button>
            {!readonly && (
              <button
                type="submit"
                disabled={crear.isPending}
                className="px-4 py-2 text-sm rounded-lg bg-[#1E3A5F] text-white hover:bg-[#16304f] disabled:opacity-60"
              >
                {crear.isPending ? "Guardando..." : "Guardar"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Card de turno ───────────────────────────────────────────────────────────
function TurnoCard({ turno, onVer, onCambiarEstado, isPending }) {
  const cfg = ESTADO_CONFIG[turno.estado];

  const esActivo = turno.estado === "CONFIRMADO";
  const acciones = [];
  if (esActivo) {
    acciones.push(
      <button
        key="completar"
        onClick={() => onCambiarEstado(turno.id, "COMPLETADO")}
        disabled={isPending}
        className="px-3 py-1.5 text-xs font-medium rounded-lg bg-green-600 text-white hover:bg-green-700 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-green-400"
      >
        Completar
      </button>,
    );
    acciones.push(
      <button
        key="cancelar"
        onClick={() => onCambiarEstado(turno.id, "CANCELADO")}
        disabled={isPending}
        className="px-3 py-1.5 text-xs font-medium rounded-lg border border-red-200 text-red-500 hover:bg-red-50 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-red-300"
      >
        Cancelar
      </button>,
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200 p-3 flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-base font-semibold text-gray-900 tabular-nums">
          {fmtHora(turno.fechaHora)}
        </span>
        <span
          className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium rounded-full ${cfg.badge}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
          {cfg.label}
        </span>
      </div>

      <div className="text-sm font-medium text-gray-800 truncate">
        {turno.clienteNombre} {turno.clienteApellido}
      </div>

      {turno.vehiculoPatente && (
        <div className="text-xs text-gray-500 truncate">
          {turno.vehiculoPatente} · {turno.vehiculoMarca} {turno.vehiculoModelo}
        </div>
      )}

      {turno.motivo && (
        <div className="text-xs text-gray-600 truncate">{turno.motivo}</div>
      )}

      <div className="border-t border-gray-100 pt-2 mt-1 flex flex-wrap gap-2">
        <button
          onClick={() => onVer(turno)}
          className="px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
        >
          Ver
        </button>
        {acciones}
      </div>
    </div>
  );
}

// ── Skeleton ────────────────────────────────────────────────────────────────
function CardSkeleton() {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-3 animate-pulse">
      <div className="h-4 w-16 bg-gray-200 rounded mb-2" />
      <div className="h-3 w-32 bg-gray-200 rounded mb-1.5" />
      <div className="h-3 w-24 bg-gray-100 rounded" />
    </div>
  );
}

// ── Página principal ────────────────────────────────────────────────────────
export default function Turnos() {
  const [filtroEstado, setFiltroEstado] = useState("");
  const [refDate, setRefDate] = useState(() => new Date());
  const [modalCrear, setModalCrear] = useState(false);
  const [aVer, setAVer] = useState(null);

  const { data: todosTurnos = [], isLoading, isError } = useTurnos();
  const cambiarEstado = useCambiarEstadoTurno();

  const inicioSemana = useMemo(() => getInicioSemana(refDate), [refDate]);
  const dias = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(inicioSemana, i)),
    [inicioSemana],
  );

  const turnosPorDia = useMemo(() => {
    const map = new Map();
    const filtrados = filtroEstado
      ? todosTurnos.filter((t) => t.estado === filtroEstado)
      : todosTurnos;
    for (const t of filtrados) {
      const k = dateKey(t.fechaHora);
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(t);
    }
    for (const arr of map.values()) {
      arr.sort((a, b) => new Date(a.fechaHora) - new Date(b.fechaHora));
    }
    return map;
  }, [todosTurnos, filtroEstado]);

  const totalSemana = useMemo(() => {
    return dias.reduce(
      (acc, d) => acc + (turnosPorDia.get(dateKey(d))?.length ?? 0),
      0,
    );
  }, [dias, turnosPorDia]);

  const hoy = new Date();
  const enSemanaActual = sameDay(getInicioSemana(hoy), inicioSemana);

  const handleCambiarEstado = (id, nuevoEstado) =>
    cambiarEstado.mutate({ id, nuevoEstado });

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Turnos</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {totalSemana} {totalSemana === 1 ? "turno" : "turnos"} esta semana
          </p>
        </div>
        <button
          onClick={() => setModalCrear(true)}
          className="px-4 py-2 bg-[#1E3A5F] text-white text-sm font-medium rounded-lg hover:bg-[#16304f] transition-colors focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/40"
        >
          + Nuevo turno
        </button>
      </div>

      {/* Navegación de semana */}
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setRefDate(addDays(inicioSemana, -7))}
            className="w-9 h-9 flex items-center justify-center rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/40"
            aria-label="Semana anterior"
          >
            ‹
          </button>
          <button
            onClick={() => setRefDate(new Date())}
            disabled={enSemanaActual}
            className="px-3 h-9 text-sm font-medium rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-default focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/40"
          >
            Hoy
          </button>
          <button
            onClick={() => setRefDate(addDays(inicioSemana, 7))}
            className="w-9 h-9 flex items-center justify-center rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/40"
            aria-label="Semana siguiente"
          >
            ›
          </button>
          <span className="ml-2 text-sm font-medium text-gray-700">
            {fmtRangoSemana(inicioSemana)}
          </span>
        </div>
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

      {/* Calendario semanal */}
      {isError ? (
        <p className="text-sm text-red-500">Error al cargar turnos.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
          {dias.map((d, i) => {
            const esHoy = sameDay(d, hoy);
            const turnosDia = turnosPorDia.get(dateKey(d)) ?? [];
            return (
              <div key={dateKey(d)} className="flex flex-col gap-2 min-w-0">
                <div
                  className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center justify-between ${
                    esHoy
                      ? "bg-[#1E3A5F]/10 text-[#1E3A5F]"
                      : "bg-gray-100 text-gray-700"
                  }`}
                >
                  <span>
                    {DIAS_NOMBRE[i]} {d.getDate()}
                  </span>
                  {turnosDia.length > 0 && (
                    <span className="text-xs opacity-70">
                      {turnosDia.length}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  {isLoading ? (
                    <>
                      <CardSkeleton />
                      <CardSkeleton />
                    </>
                  ) : turnosDia.length === 0 ? (
                    <div className="text-xs text-gray-400 italic px-1 py-2">
                      Sin turnos
                    </div>
                  ) : (
                    turnosDia.map((t) => (
                      <TurnoCard
                        key={t.id}
                        turno={t}
                        onVer={setAVer}
                        onCambiarEstado={handleCambiarEstado}
                        isPending={cambiarEstado.isPending}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!isLoading && !isError && totalSemana === 0 && (
        <div className="mt-6 text-center text-sm text-gray-500">
          No hay turnos esta semana.
        </div>
      )}

      {/* Modales */}
      {modalCrear && <TurnoModal onClose={() => setModalCrear(false)} />}
      {aVer && (
        <TurnoModal turno={aVer} onClose={() => setAVer(null)} readonly />
      )}
    </div>
  );
}
