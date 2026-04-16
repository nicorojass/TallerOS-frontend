import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  useRepuestos,
  useCrearRepuesto,
  useEditarRepuesto,
  useEliminarRepuesto,
  useAjustarStock,
} from "../../hooks/useRepuestos";
import ActionsMenu from "../../components/ui/ActionsMenu";

const ro = "w-full mt-1 px-3 py-2 text-sm border rounded-lg outline-none focus:ring-2 focus:ring-[#1E3A5F] disabled:bg-gray-50 disabled:text-gray-700 disabled:cursor-default disabled:border-gray-200";

const CATEGORIAS = [
  "Aceites y lubricantes",
  "Filtros",
  "Frenos",
  "Suspensión",
  "Motor",
  "Transmisión",
  "Electricidad",
  "Encendido",
  "Refrigeración",
  "Escape",
  "Carrocería",
  "Neumáticos",
  "Iluminación",
  "Varios",
];

const fmt = (n) =>
  n != null ? `$${Number(n).toLocaleString("es-AR")}` : "—";

// ── Modal Ver / Crear / Editar ──────────────────────────────────────────────
function RepuestoModal({ repuesto, onClose, readonly = false }) {
  const crear = useCrearRepuesto();
  const editar = useEditarRepuesto();
  const mutation = repuesto ? editar : crear;

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: repuesto ?? { stock: 0, stockMinimo: 0 },
  });

  const onSubmit = (data) => {
    const payload = {
      ...data,
      stock: Number(data.stock),
      stockMinimo: Number(data.stockMinimo),
      precioCosto: data.precioCosto ? Number(data.precioCosto) : null,
      precioVenta: data.precioVenta ? Number(data.precioVenta) : null,
    };
    if (repuesto) payload.id = repuesto.id;
    mutation.mutate(payload, { onSuccess: onClose });
  };

  const title = readonly ? "Ver repuesto" : repuesto ? "Editar repuesto" : "Nuevo repuesto";

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="px-6 py-4 flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-600">Nombre *</label>
              <input
                disabled={readonly}
                {...register("nombre", { required: !readonly })}
                className={`${ro} ${!readonly && errors.nombre ? "border-red-400" : "border-gray-300"}`}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600">Código</label>
              <input disabled={readonly} {...register("codigo")} className={`${ro} border-gray-300`} />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-600">Categoría</label>
            <select disabled={readonly} {...register("categoria")} className={`${ro} border-gray-300`}>
              <option value="">Sin categoría</option>
              {CATEGORIAS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-600">Descripción</label>
            <textarea
              disabled={readonly}
              {...register("descripcion")}
              rows={2}
              className={`${ro} border-gray-300 resize-none`}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-600">Stock</label>
              <input type="number" min={0} disabled={readonly} {...register("stock")} className={`${ro} border-gray-300`} />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600">Stock mínimo</label>
              <input type="number" min={0} disabled={readonly} {...register("stockMinimo")} className={`${ro} border-gray-300`} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-600">Precio costo</label>
              <input type="number" min={0} step="0.01" disabled={readonly} {...register("precioCosto")} className={`${ro} border-gray-300`} />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600">Precio venta</label>
              <input type="number" min={0} step="0.01" disabled={readonly} {...register("precioVenta")} className={`${ro} border-gray-300`} />
            </div>
          </div>

          {mutation.isError && (
            <p className="text-xs text-red-500">Error al guardar. Intentá de nuevo.</p>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50">
              {readonly ? "Cerrar" : "Cancelar"}
            </button>
            {!readonly && (
              <button type="submit" disabled={mutation.isPending} className="px-4 py-2 text-sm rounded-lg bg-[#1E3A5F] text-white hover:bg-[#16304f] disabled:opacity-60">
                {mutation.isPending ? "Guardando..." : "Guardar"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Modal Ajustar Stock ─────────────────────────────────────────────────────
function AjustarStockModal({ repuesto, onClose }) {
  const ajustar = useAjustarStock();
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { cantidad: "" },
  });

  const onSubmit = (data) => {
    ajustar.mutate(
      { id: repuesto.id, cantidad: Number(data.cantidad) },
      { onSuccess: onClose }
    );
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-1">Ajustar stock</h2>
        <p className="text-sm text-gray-500 mb-4">
          {repuesto.nombre} — stock actual:{" "}
          <span className="font-semibold text-gray-800">{repuesto.stock}</span>
        </p>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div>
            <label className="text-xs font-medium text-gray-600">
              Cantidad a sumar o restar (ej: 5 o -3)
            </label>
            <input
              type="number"
              {...register("cantidad", { required: true, validate: (v) => v !== 0 && v !== "0" })}
              className={`w-full mt-1 px-3 py-2 text-sm border rounded-lg outline-none focus:ring-2 focus:ring-[#1E3A5F] ${errors.cantidad ? "border-red-400" : "border-gray-300"}`}
            />
          </div>

          {ajustar.isError && (
            <p className="text-xs text-red-500">Error al ajustar. Intentá de nuevo.</p>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={ajustar.isPending}
              className="px-4 py-2 text-sm rounded-lg bg-[#1E3A5F] text-white hover:bg-[#16304f] disabled:opacity-60"
            >
              {ajustar.isPending ? "Guardando..." : "Confirmar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Modal Confirmar Eliminar ────────────────────────────────────────────────
function ConfirmarEliminar({ repuesto, onClose }) {
  const eliminar = useEliminarRepuesto();
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-2">Eliminar repuesto</h2>
        <p className="text-sm text-gray-600 mb-6">
          ¿Eliminás <span className="font-medium">{repuesto.nombre}</span>? Esta acción no se puede deshacer.
        </p>
        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50"
          >
            Cancelar
          </button>
          <button
            onClick={() => eliminar.mutate(repuesto.id, { onSuccess: onClose })}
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
export default function Repuestos() {
  const [search, setSearch] = useState("");
  const [soloBajoStock, setSoloBajoStock] = useState(false);
  const [modal, setModal] = useState(null);
  const [aVer, setAVer] = useState(null);
  const [aAjustar, setAAjustar] = useState(null);
  const [aEliminar, setAEliminar] = useState(null);

  const { data: todos = [], isLoading, isError } = useRepuestos();

  const repuestos = todos.filter((r) => {
    const matchSearch =
      !search ||
      r.nombre.toLowerCase().includes(search.toLowerCase()) ||
      (r.codigo && r.codigo.toLowerCase().includes(search.toLowerCase())) ||
      (r.categoria && r.categoria.toLowerCase().includes(search.toLowerCase()));
    const matchStock = !soloBajoStock || r.stockBajo;
    return matchSearch && matchStock;
  });

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Repuestos</h1>
          <p className="text-sm text-gray-500 mt-0.5">{repuestos.length} registros</p>
        </div>
        <button
          onClick={() => setModal("crear")}
          className="px-4 py-2 bg-[#1E3A5F] text-white text-sm font-medium rounded-lg hover:bg-[#16304f] transition-colors"
        >
          + Nuevo repuesto
        </button>
      </div>

      {/* Filtros */}
      <div className="flex gap-3 mb-6 items-center">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nombre, código o categoría..."
          className="flex-1 px-4 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-[#1E3A5F]"
        />
        <button
          onClick={() => setSoloBajoStock((v) => !v)}
          className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
            soloBajoStock
              ? "bg-red-500 text-white border-red-500"
              : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
          }`}
        >
          Stock bajo
        </button>
      </div>

      {/* Tabla */}
      {isLoading ? (
        <p className="text-sm text-gray-500">Cargando...</p>
      ) : isError ? (
        <p className="text-sm text-red-500">Error al cargar repuestos.</p>
      ) : repuestos.length === 0 ? (
        <p className="text-sm text-gray-500">No se encontraron repuestos.</p>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Nombre</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Código</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Categoría</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Stock</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Precio costo</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Precio venta</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {repuestos.map((r) => (
                <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-800">{r.nombre}</td>
                  <td className="px-4 py-3 text-gray-600">{r.codigo || "—"}</td>
                  <td className="px-4 py-3 text-gray-600">{r.categoria || "—"}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1 font-medium ${
                        r.stockBajo ? "text-red-600" : "text-gray-800"
                      }`}
                    >
                      {r.stock}
                      {r.stockBajo && (
                        <span className="text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full font-normal">
                          bajo
                        </span>
                      )}
                    </span>
                    <span className="text-xs text-gray-400 block">mín. {r.stockMinimo}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{fmt(r.precioCosto)}</td>
                  <td className="px-4 py-3 text-gray-600">{fmt(r.precioVenta)}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end items-center gap-2">
                      <button
                        onClick={() => setAAjustar(r)}
                        className="px-2 py-1 text-xs rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100 whitespace-nowrap"
                      >
                        Ajustar stock
                      </button>
                      <ActionsMenu actions={[
                        { label: "Ver",    onClick: () => setAVer(r) },
                        { label: "Editar", onClick: () => setModal(r) },
                        { label: "Borrar", onClick: () => setAEliminar(r), danger: true },
                      ]} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modales */}
      {modal === "crear" && <RepuestoModal onClose={() => setModal(null)} />}
      {modal && modal !== "crear" && <RepuestoModal repuesto={modal} onClose={() => setModal(null)} />}
      {aVer && <RepuestoModal repuesto={aVer} onClose={() => setAVer(null)} readonly />}
      {aAjustar && (
        <AjustarStockModal repuesto={aAjustar} onClose={() => setAAjustar(null)} />
      )}
      {aEliminar && (
        <ConfirmarEliminar repuesto={aEliminar} onClose={() => setAEliminar(null)} />
      )}
    </div>
  );
}
