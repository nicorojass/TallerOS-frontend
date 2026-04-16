import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import ActionsMenu from "../../components/ui/ActionsMenu";
import {
  useOrdenes,
  useCrearOrden,
  useEditarOrden,
  useEliminarOrden,
  useCambiarEstadoOrden,
} from "../../hooks/useOrdenes";
import { useClientes } from "../../hooks/useClientes";
import { useVehiculos } from "../../hooks/useVehiculos";
import { useRepuestos } from "../../hooks/useRepuestos";
import { useQueryClient } from "@tanstack/react-query";
import api from "../../api/axios";

// ── Constantes ──────────────────────────────────────────────────────────────
const ESTADOS = ["RECIBIDO", "EN_PROCESO", "LISTO", "ENTREGADO"];

const ESTADO_CONFIG = {
  RECIBIDO:   { label: "Recibido",   badge: "bg-blue-100 text-blue-700",   col: "border-blue-200",   header: "bg-blue-50 text-blue-800"   },
  EN_PROCESO: { label: "En proceso", badge: "bg-orange-100 text-orange-700", col: "border-orange-200", header: "bg-orange-50 text-orange-800" },
  LISTO:      { label: "Listo",      badge: "bg-green-100 text-green-700",  col: "border-green-200",  header: "bg-green-50 text-green-800"  },
  ENTREGADO:  { label: "Entregado",  badge: "bg-gray-100 text-gray-500",    col: "border-gray-200",   header: "bg-gray-50 text-gray-600"    },
};

const SIGUIENTE_ESTADO = {
  RECIBIDO: "EN_PROCESO",
  EN_PROCESO: "LISTO",
  LISTO: "ENTREGADO",
};

const fmt = (n) =>
  n != null ? `$${Number(n).toLocaleString("es-AR")}` : "$0";

// ── Modal Crear / Editar ────────────────────────────────────────────────────
function OrdenModal({ orden, onClose, readonly = false }) {
  const { data: clientes = [] } = useClientes();
  const { data: todosVehiculos = [] } = useVehiculos();
  const { data: todosRepuestos = [] } = useRepuestos();

  const [repuestoSelId, setRepuestoSelId] = useState("");
  const [repuestoCantidad, setRepuestoCantidad] = useState(1);
  const [stockError, setStockError] = useState("");

  const crear = useCrearOrden();
  const editar = useEditarOrden();
  const mutation = orden ? editar : crear;

  const {
    register,
    handleSubmit,
    watch,
    control,
    formState: { errors },
  } = useForm({
    defaultValues: orden
      ? {
          ...orden,
          tareas: orden.tareas ?? [],
          repuestos: orden.repuestos ?? [],
        }
      : { tareas: [], repuestos: [] },
  });

  const { fields: tareas, append: appendTarea, remove: removeTarea } = useFieldArray({ control, name: "tareas" });
  const { fields: repuestos, append: appendRepuesto, remove: removeRepuesto } = useFieldArray({ control, name: "repuestos" });

  const clienteId = watch("clienteId");
  const vehiculosFiltrados = todosVehiculos.filter(
    (v) => String(v.clienteId) === String(clienteId)
  );

  const agregarRepuesto = () => {
    const rep = todosRepuestos.find((r) => String(r.id) === String(repuestoSelId));
    if (!rep) return;
    const cant = Number(repuestoCantidad);
    if (rep.stock < cant) {
      setStockError(`Stock insuficiente. Disponible: ${rep.stock}`);
      return;
    }
    setStockError("");
    appendRepuesto({
      id: rep.id,
      nombre: rep.nombre,
      cantidad: cant,
      precioUnitario: rep.precioVenta,
      subtotal: rep.precioVenta * cant,
    });
    setRepuestoSelId("");
    setRepuestoCantidad(1);
  };

  const onSubmit = (data) => {
    const payload = {
      ...data,
      clienteId: Number(data.clienteId),
      vehiculoId: Number(data.vehiculoId),
      kilometrajeIngreso: data.kilometrajeIngreso ? Number(data.kilometrajeIngreso) : null,
      tareas: data.tareas.map((t) => ({ ...t, precio: Number(t.precio) })),
      repuestos: data.repuestos.map((r) => ({
        id: Number(r.id),
        nombre: r.nombre,
        cantidad: Number(r.cantidad),
        precioUnitario: Number(r.precioUnitario),
      })),
    };
    if (orden) payload.id = orden.id;
    mutation.mutate(payload, { onSuccess: onClose });
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800">
            {readonly ? `Ver orden #${orden.numero}` : orden ? `Editar orden #${orden.numero}` : "Nueva orden de trabajo"}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
        </div>

        {/* Body scrollable */}
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col flex-1 overflow-hidden">
          <div className="overflow-y-auto flex-1 px-6 py-4 flex flex-col gap-4">

            {/* Cliente + Vehículo */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-gray-600">Cliente *</label>
                <select
                  disabled={readonly}
                  {...register("clienteId", { required: !readonly })}
                  className={`w-full mt-1 px-3 py-2 text-sm border rounded-lg outline-none focus:ring-2 focus:ring-[#1E3A5F] disabled:bg-gray-50 disabled:text-gray-700 disabled:cursor-default disabled:border-gray-200 ${!readonly && errors.clienteId ? "border-red-400" : "border-gray-300"}`}
                >
                  <option value="">Seleccionar cliente...</option>
                  {clientes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre} {c.apellido}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600">Vehículo *</label>
                <select
                  {...register("vehiculoId", { required: !readonly })}
                  disabled={readonly || !clienteId}
                  className={`w-full mt-1 px-3 py-2 text-sm border rounded-lg outline-none focus:ring-2 focus:ring-[#1E3A5F] disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-default disabled:border-gray-200 ${!readonly && errors.vehiculoId ? "border-red-400" : "border-gray-300"}`}
                >
                  <option value="">Seleccionar vehículo...</option>
                  {vehiculosFiltrados.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.patente} — {v.marca} {v.modelo}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Descripción del problema */}
            <div>
              <label className="text-xs font-medium text-gray-600">Descripción del problema *</label>
              <textarea
                disabled={readonly}
                {...register("descripcionProblema", { required: !readonly })}
                rows={2}
                className={`w-full mt-1 px-3 py-2 text-sm border rounded-lg outline-none focus:ring-2 focus:ring-[#1E3A5F] resize-none disabled:bg-gray-50 disabled:text-gray-700 disabled:cursor-default disabled:border-gray-200 ${!readonly && errors.descripcionProblema ? "border-red-400" : "border-gray-300"}`}
              />
            </div>

            {/* Observaciones */}
            <div>
              <label className="text-xs font-medium text-gray-600">Observaciones</label>
              <textarea
                disabled={readonly}
                {...register("observaciones")}
                rows={2}
                className="w-full mt-1 px-3 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-[#1E3A5F] resize-none disabled:bg-gray-50 disabled:text-gray-700 disabled:cursor-default disabled:border-gray-200"
              />
            </div>

            {/* Km ingreso */}
            <div>
              <label className="text-xs font-medium text-gray-600">Kilometraje ingreso</label>
              <input
                type="number"
                disabled={readonly}
                {...register("kilometrajeIngreso")}
                className="w-full mt-1 px-3 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-[#1E3A5F] disabled:bg-gray-50 disabled:text-gray-700 disabled:cursor-default disabled:border-gray-200"
              />
            </div>

            {/* Tareas */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-medium text-gray-600">Tareas / Mano de obra</label>
                {!readonly && (
                  <button
                    type="button"
                    onClick={() => appendTarea({ descripcion: "", precio: "" })}
                    className="text-xs text-[#1E3A5F] hover:underline font-medium"
                  >
                    + Agregar tarea
                  </button>
                )}
              </div>
              {tareas.length === 0 && (
                <p className="text-xs text-gray-400 italic">Sin tareas agregadas.</p>
              )}
              <div className="flex flex-col gap-2">
                {tareas.map((field, i) => (
                  <div key={field.id} className="flex gap-2 items-center">
                    <input
                      disabled={readonly}
                      {...register(`tareas.${i}.descripcion`, { required: !readonly })}
                      placeholder="Descripción"
                      className="flex-1 px-3 py-1.5 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-[#1E3A5F] disabled:bg-gray-50 disabled:text-gray-700 disabled:cursor-default disabled:border-gray-200"
                    />
                    <input
                      type="number"
                      disabled={readonly}
                      {...register(`tareas.${i}.precio`, { required: !readonly })}
                      placeholder="Precio"
                      className="w-28 px-3 py-1.5 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-[#1E3A5F] disabled:bg-gray-50 disabled:text-gray-700 disabled:cursor-default disabled:border-gray-200"
                    />
                    {!readonly && (
                      <button type="button" onClick={() => removeTarea(i)} className="text-red-400 hover:text-red-600 text-lg leading-none px-1">×</button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Repuestos */}
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-2">Repuestos</label>
              {/* Picker — solo en modo editar/crear */}
              {!readonly && (
                <>
                  <div className="flex gap-2 mb-2">
                    <select
                      value={repuestoSelId}
                      onChange={(e) => setRepuestoSelId(e.target.value)}
                      className="flex-1 px-3 py-1.5 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-[#1E3A5F]"
                    >
                      <option value="">Seleccionar repuesto...</option>
                      {todosRepuestos.map((r) => (
                        <option key={r.id} value={r.id} disabled={r.stock <= 0}>
                          {r.nombre} — Stock: {r.stock}{r.stock <= 0 ? " (sin stock)" : ""} — {fmt(r.precioVenta)}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={1}
                      value={repuestoCantidad}
                      onChange={(e) => { setRepuestoCantidad(e.target.value); setStockError(""); }}
                      placeholder="Cant."
                      className="w-20 px-3 py-1.5 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-[#1E3A5F]"
                    />
                    <button
                      type="button"
                      onClick={agregarRepuesto}
                      disabled={!repuestoSelId}
                      className="px-3 py-1.5 text-sm bg-[#1E3A5F] text-white rounded-lg hover:bg-[#16304f] disabled:opacity-40"
                    >
                      Agregar
                    </button>
                  </div>
                  {stockError && <p className="text-xs text-red-500">{stockError}</p>}
                </>
              )}
              {/* Lista */}
              {repuestos.length === 0 && (
                <p className="text-xs text-gray-400 italic">Sin repuestos agregados.</p>
              )}
              <div className="flex flex-col gap-1">
                {repuestos.map((field, i) => (
                  <div key={field.id} className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2 text-sm">
                    <span className="flex-1 font-medium text-gray-700">{field.nombre}</span>
                    <span className="text-gray-500">x{field.cantidad}</span>
                    <span className="text-gray-600">{fmt(field.precioUnitario * field.cantidad)}</span>
                    {!readonly && (
                      <button type="button" onClick={() => removeRepuesto(i)} className="text-red-400 hover:text-red-600 text-lg leading-none ml-1">×</button>
                    )}
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            {mutation.isError && (
              <p className="text-xs text-red-500">Error al guardar. Intentá de nuevo.</p>
            )}
            <div className="flex gap-2 ml-auto">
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
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Modal Confirmar Eliminar ────────────────────────────────────────────────
function ConfirmarEliminar({ orden, onClose }) {
  const eliminar = useEliminarOrden();
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-2">Eliminar orden</h2>
        <p className="text-sm text-gray-600 mb-6">
          ¿Eliminás la orden{" "}
          <span className="font-medium">#{orden.numero}</span> de{" "}
          <span className="font-medium">{orden.clienteNombre} {orden.clienteApellido}</span>?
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
            onClick={() => eliminar.mutate(orden.id, { onSuccess: onClose })}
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

// ── Tarjeta Kanban ──────────────────────────────────────────────────────────
function OrdenCard({ orden, onVer, onEditar, onEliminar }) {
  const cambiarEstado = useCambiarEstadoOrden();
  const qc = useQueryClient();
  const siguiente = SIGUIENTE_ESTADO[orden.estado];

  const handleAvanzar = () => {
    cambiarEstado.mutate(
      { id: orden.id, nuevoEstado: siguiente },
      {
        onSuccess: async () => {
          if (siguiente === "LISTO" && orden.repuestos?.length) {
            await Promise.all(
              orden.repuestos.map((r) =>
                api.patch(`/repuestos/${r.id}/stock?cantidad=${-r.cantidad}`)
              )
            );
            qc.invalidateQueries({ queryKey: ["repuestos"] });
          }
        },
      }
    );
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-3 shadow-sm flex flex-col gap-2">
      {/* Número + fecha */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-[#1E3A5F]">#{orden.numero}</span>
        {orden.fechaIngreso && (
          <span className="text-xs text-gray-400">
            {new Date(orden.fechaIngreso).toLocaleDateString("es-AR")}
          </span>
        )}
      </div>
      {orden.fechaEntrega && (
        <p className="text-xs text-gray-500">
          Entrega: <span className="font-medium">{new Date(orden.fechaEntrega).toLocaleDateString("es-AR")}</span>
        </p>
      )}

      {/* Cliente */}
      <p className="text-sm font-medium text-gray-800 leading-tight">
        {orden.clienteNombre} {orden.clienteApellido}
      </p>

      {/* Vehículo */}
      <p className="text-xs text-gray-500">
        {orden.vehiculoPatente} — {orden.vehiculoMarca} {orden.vehiculoModelo}
      </p>

      {/* Descripción */}
      {orden.descripcionProblema && (
        <p className="text-xs text-gray-600 line-clamp-2">{orden.descripcionProblema}</p>
      )}

      {/* Total */}
      {orden.total > 0 && (
        <p className="text-sm font-semibold text-gray-800">{fmt(orden.total)}</p>
      )}

      {/* Acciones */}
      <div className="flex items-center gap-1 mt-1">
        {siguiente && (
          <button
            onClick={handleAvanzar}
            disabled={cambiarEstado.isPending}
            className="flex-1 px-2 py-1 text-xs rounded-lg bg-[#F97316] text-white hover:bg-orange-600 disabled:opacity-60 text-center"
          >
            → {ESTADO_CONFIG[siguiente].label}
          </button>
        )}
        <div className="ml-auto">
          <ActionsMenu actions={[
            { label: "Ver",    onClick: () => onVer(orden) },
            { label: "Editar", onClick: () => onEditar(orden) },
            { label: "Borrar", onClick: () => onEliminar(orden), danger: true },
          ]} />
        </div>
      </div>
    </div>
  );
}

// ── Página principal ────────────────────────────────────────────────────────
export default function Ordenes() {
  const [modal, setModal] = useState(null);
  const [aVer, setAVer] = useState(null);
  const [aEliminar, setAEliminar] = useState(null);

  const { data: ordenes = [], isLoading, isError } = useOrdenes();

  const porEstado = ESTADOS.reduce((acc, estado) => {
    acc[estado] = ordenes.filter((o) => o.estado === estado);
    return acc;
  }, {});

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Órdenes de Trabajo</h1>
          <p className="text-sm text-gray-500 mt-0.5">{ordenes.length} en total</p>
        </div>
        <button
          onClick={() => setModal("crear")}
          className="px-4 py-2 bg-[#1E3A5F] text-white text-sm font-medium rounded-lg hover:bg-[#16304f] transition-colors"
        >
          + Nueva orden
        </button>
      </div>

      {/* Kanban */}
      {isLoading ? (
        <p className="text-sm text-gray-500">Cargando...</p>
      ) : isError ? (
        <p className="text-sm text-red-500">Error al cargar órdenes.</p>
      ) : (
        <div className="grid grid-cols-4 gap-4 flex-1 min-h-0">
          {ESTADOS.map((estado) => {
            const cfg = ESTADO_CONFIG[estado];
            const items = porEstado[estado];
            return (
              <div
                key={estado}
                className={`flex flex-col rounded-xl border ${cfg.col} overflow-hidden`}
              >
                {/* Column header */}
                <div className={`px-4 py-3 ${cfg.header} flex items-center justify-between`}>
                  <span className="text-sm font-semibold">{cfg.label}</span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${cfg.badge}`}>
                    {items.length}
                  </span>
                </div>

                {/* Cards */}
                <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-3 bg-gray-50/50">
                  {items.length === 0 ? (
                    <p className="text-xs text-gray-400 text-center mt-4">Sin órdenes</p>
                  ) : (
                    items.map((o) => (
                      <OrdenCard
                        key={o.id}
                        orden={o}
                        onVer={setAVer}
                        onEditar={setModal}
                        onEliminar={setAEliminar}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modales */}
      {modal === "crear" && <OrdenModal onClose={() => setModal(null)} />}
      {modal && modal !== "crear" && <OrdenModal orden={modal} onClose={() => setModal(null)} />}
      {aVer && <OrdenModal orden={aVer} onClose={() => setAVer(null)} readonly />}
      {aEliminar && <ConfirmarEliminar orden={aEliminar} onClose={() => setAEliminar(null)} />}
    </div>
  );
}
