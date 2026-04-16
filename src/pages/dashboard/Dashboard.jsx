import { useOrdenes } from "../../hooks/useOrdenes";
import { useTurnos } from "../../hooks/useTurnos";
import { useClientes } from "../../hooks/useClientes";
import { useAuth } from "../../context/AuthContext";

const fmt = (n) =>
  n != null ? `$${Number(n).toLocaleString("es-AR")}` : "$0";

const hoy = () => {
  const d = new Date();
  return d.toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" });
};

const esHoy = (iso) => {
  if (!iso) return false;
  const d = new Date(iso);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
};

const esMesActual = (iso) => {
  if (!iso) return false;
  const d = new Date(iso);
  const now = new Date();
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
};

const fmtHora = (iso) => {
  if (!iso) return "";
  return new Date(iso).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" });
};

const ESTADO_TURNO = {
  PENDIENTE:  { label: "Pendiente",  badge: "bg-yellow-100 text-yellow-700" },
  CONFIRMADO: { label: "Confirmado", badge: "bg-green-100 text-green-700"   },
  CANCELADO:  { label: "Cancelado",  badge: "bg-red-100 text-red-500"       },
  COMPLETADO: { label: "Completado", badge: "bg-gray-100 text-gray-500"     },
};

const ESTADO_ORDEN = {
  RECIBIDO:   { label: "Recibido",   badge: "bg-blue-100 text-blue-700"     },
  EN_PROCESO: { label: "En proceso", badge: "bg-orange-100 text-orange-700" },
  LISTO:      { label: "Listo",      badge: "bg-green-100 text-green-700"   },
  ENTREGADO:  { label: "Entregado",  badge: "bg-gray-100 text-gray-500"     },
};

// ── Tarjeta stat ────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, accent }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col gap-1">
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</p>
      <p className={`text-3xl font-bold ${accent ?? "text-gray-800"}`}>{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  );
}

// ── Dashboard ───────────────────────────────────────────────────────────────
export default function Dashboard() {
  const { user } = useAuth();
  const { data: ordenes = [], isLoading: loadOrdenes } = useOrdenes();
  const { data: turnos = [],  isLoading: loadTurnos  } = useTurnos();
  const { data: clientes = [] } = useClientes();

  // Stats
  const ordenesActivas = ordenes.filter(
    (o) => o.estado === "RECIBIDO" || o.estado === "EN_PROCESO"
  );
  const turnosHoy = turnos
    .filter((t) => esHoy(t.fechaHora))
    .sort((a, b) => new Date(a.fechaHora) - new Date(b.fechaHora));

  const facturadoMes = ordenes
    .filter((o) => esMesActual(o.fechaIngreso))
    .reduce((sum, o) => sum + (o.total ?? 0), 0);

  // Órdenes activas agrupadas por estado
  const activasPorEstado = ["RECIBIDO", "EN_PROCESO", "LISTO"].map((estado) => ({
    estado,
    items: ordenes.filter((o) => o.estado === estado),
  }));

  const loading = loadOrdenes || loadTurnos;

  return (
    <div className="flex flex-col gap-6">
      {/* Saludo */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Buen día, {user?.nombre}
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">{hoy()}</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard
          label="Órdenes activas"
          value={loading ? "—" : ordenesActivas.length}
          sub="Recibidas + en proceso"
          accent="text-[#1E3A5F]"
        />
        <StatCard
          label="Turnos hoy"
          value={loading ? "—" : turnosHoy.length}
          sub={turnosHoy.length === 1 ? "1 turno agendado" : `${turnosHoy.length} turnos agendados`}
          accent="text-[#F97316]"
        />
        <StatCard
          label="Clientes"
          value={clientes.length || "—"}
          sub="Registrados en el sistema"
        />
        <StatCard
          label="Facturado en el mes"
          value={loading ? "—" : fmt(facturadoMes)}
          sub="Suma de órdenes del mes"
          accent="text-green-700"
        />
      </div>

      {/* Fila inferior */}
      <div className="grid grid-cols-5 gap-4">

        {/* Turnos de hoy — ocupa 3 cols */}
        <div className="col-span-3 bg-white rounded-xl border border-gray-200 flex flex-col">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-800">Turnos de hoy</h2>
            <span className="text-xs text-gray-400">{turnosHoy.length} turnos</span>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
            {loadTurnos ? (
              <p className="px-5 py-4 text-sm text-gray-400">Cargando...</p>
            ) : turnosHoy.length === 0 ? (
              <p className="px-5 py-4 text-sm text-gray-400">No hay turnos para hoy.</p>
            ) : (
              turnosHoy.map((t) => {
                const cfg = ESTADO_TURNO[t.estado] ?? ESTADO_TURNO.PENDIENTE;
                return (
                  <div key={t.id} className="px-5 py-3 flex items-center gap-3">
                    <span className="text-sm font-semibold text-[#1E3A5F] w-12 shrink-0">
                      {fmtHora(t.fechaHora)}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">
                        {t.clienteNombre} {t.clienteApellido}
                      </p>
                      <p className="text-xs text-gray-400 truncate">{t.motivo}</p>
                    </div>
                    {t.vehiculoPatente && (
                      <span className="text-xs text-gray-500 shrink-0">{t.vehiculoPatente}</span>
                    )}
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full shrink-0 ${cfg.badge}`}>
                      {cfg.label}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Órdenes por estado — ocupa 2 cols */}
        <div className="col-span-2 bg-white rounded-xl border border-gray-200 flex flex-col">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-800">Órdenes en curso</h2>
          </div>
          <div className="flex-1 divide-y divide-gray-50">
            {loadOrdenes ? (
              <p className="px-5 py-4 text-sm text-gray-400">Cargando...</p>
            ) : (
              activasPorEstado.map(({ estado, items }) => {
                const cfg = ESTADO_ORDEN[estado];
                return (
                  <div key={estado} className="px-5 py-3 flex items-center justify-between">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${cfg.badge}`}>
                      {cfg.label}
                    </span>
                    <span className="text-2xl font-bold text-gray-800">{items.length}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
