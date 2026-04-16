import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  useClientes,
  useCrearCliente,
  useEditarCliente,
  useEliminarCliente,
} from "../../hooks/useClientes";
import ActionsMenu from "../../components/ui/ActionsMenu";

const ro = "w-full mt-1 px-3 py-2 text-sm border rounded-lg outline-none focus:ring-2 focus:ring-[#1E3A5F] disabled:bg-gray-50 disabled:text-gray-700 disabled:cursor-default disabled:border-gray-200";

// ── Modal Ver / Crear / Editar ──────────────────────────────────────────────
function ClienteModal({ cliente, onClose, readonly = false }) {
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: cliente ?? {},
  });
  const crear = useCrearCliente();
  const editar = useEditarCliente();
  const mutation = cliente ? editar : crear;

  const onSubmit = (data) => {
    const payload = cliente ? { ...data, id: cliente.id } : data;
    mutation.mutate(payload, { onSuccess: onClose });
  };

  const title = readonly ? "Ver cliente" : cliente ? "Editar cliente" : "Nuevo cliente";

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">{title}</h2>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-600">Nombre</label>
              <input
                disabled={readonly}
                {...register("nombre", { required: !readonly })}
                className={`${ro} ${!readonly && errors.nombre ? "border-red-400" : "border-gray-300"}`}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600">Apellido</label>
              <input
                disabled={readonly}
                {...register("apellido", { required: !readonly })}
                className={`${ro} ${!readonly && errors.apellido ? "border-red-400" : "border-gray-300"}`}
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-600">Teléfono</label>
            <input disabled={readonly} {...register("telefono")} className={`${ro} border-gray-300`} />
          </div>

          <div>
            <label className="text-xs font-medium text-gray-600">Email</label>
            <input type="email" disabled={readonly} {...register("email")} className={`${ro} border-gray-300`} />
          </div>

          <div>
            <label className="text-xs font-medium text-gray-600">DNI</label>
            <input disabled={readonly} {...register("dni")} className={`${ro} border-gray-300`} />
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
              {readonly ? "Cerrar" : "Cancelar"}
            </button>
            {!readonly && (
              <button
                type="submit"
                disabled={mutation.isPending}
                className="px-4 py-2 text-sm rounded-lg bg-[#1E3A5F] text-white hover:bg-[#16304f] disabled:opacity-60"
              >
                {mutation.isPending ? "Guardando..." : "Guardar"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Modal Confirmar Eliminar ────────────────────────────────────────────────
function ConfirmarEliminar({ cliente, onClose }) {
  const eliminar = useEliminarCliente();

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-2">Eliminar cliente</h2>
        <p className="text-sm text-gray-600 mb-6">
          ¿Eliminás a <span className="font-medium">{cliente.nombre} {cliente.apellido}</span>? Esta acción no se puede deshacer.
        </p>
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 text-sm rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50">
            Cancelar
          </button>
          <button
            onClick={() => eliminar.mutate(cliente.id, { onSuccess: onClose })}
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
export default function Clientes() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState(null);
  const [aVer, setAVer] = useState(null);
  const [aEliminar, setAEliminar] = useState(null);

  const { data: todosLosClientes = [], isLoading, isError } = useClientes();

  const q = query.toLowerCase();
  const clientes = q
    ? todosLosClientes.filter(
        (c) =>
          `${c.nombre} ${c.apellido}`.toLowerCase().includes(q) ||
          (c.email && c.email.toLowerCase().includes(q)) ||
          (c.dni && c.dni.toLowerCase().includes(q)) ||
          (c.telefono && c.telefono.toLowerCase().includes(q))
      )
    : todosLosClientes;

  const handleBuscar = (e) => {
    e.preventDefault();
    setQuery(search.trim());
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Clientes</h1>
          <p className="text-sm text-gray-500 mt-0.5">{clientes.length} registros</p>
        </div>
        <button
          onClick={() => setModal("crear")}
          className="px-4 py-2 bg-[#1E3A5F] text-white text-sm font-medium rounded-lg hover:bg-[#16304f] transition-colors"
        >
          + Nuevo cliente
        </button>
      </div>

      <form onSubmit={handleBuscar} className="flex gap-2 mb-6">
        <input
          type="text"
          value={search}
          onChange={(e) => { setSearch(e.target.value); if (e.target.value === "") setQuery(""); }}
          placeholder="Buscar por nombre, email o DNI..."
          className="flex-1 px-4 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-[#1E3A5F]"
        />
        <button type="submit" className="px-4 py-2 bg-[#F97316] text-white text-sm font-medium rounded-lg hover:bg-orange-600 transition-colors">
          Buscar
        </button>
      </form>

      {isLoading ? (
        <p className="text-sm text-gray-500">Cargando...</p>
      ) : isError ? (
        <p className="text-sm text-red-500">Error al cargar clientes.</p>
      ) : clientes.length === 0 ? (
        <p className="text-sm text-gray-500">No se encontraron clientes.</p>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Nombre</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Teléfono</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Email</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">DNI</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Vehículos</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {clientes.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-800">{c.nombre} {c.apellido}</td>
                  <td className="px-4 py-3 text-gray-600">{c.telefono || "—"}</td>
                  <td className="px-4 py-3 text-gray-600">{c.email || "—"}</td>
                  <td className="px-4 py-3 text-gray-600">{c.dni || "—"}</td>
                  <td className="px-4 py-3 text-gray-600">{c.cantidadVehiculos ?? 0}</td>
                  <td className="px-4 py-3 flex justify-end">
                    <ActionsMenu actions={[
                      { label: "Ver",    onClick: () => setAVer(c) },
                      { label: "Editar", onClick: () => setModal(c) },
                      { label: "Borrar", onClick: () => setAEliminar(c), danger: true },
                    ]} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal === "crear" && <ClienteModal onClose={() => setModal(null)} />}
      {modal && modal !== "crear" && <ClienteModal cliente={modal} onClose={() => setModal(null)} />}
      {aVer && <ClienteModal cliente={aVer} onClose={() => setAVer(null)} readonly />}
      {aEliminar && <ConfirmarEliminar cliente={aEliminar} onClose={() => setAEliminar(null)} />}
    </div>
  );
}
