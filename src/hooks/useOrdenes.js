import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../api/axios";

const fetchOrdenes = () => api.get("/ordenes").then((r) => r.data);
const crearOrden = (data) => api.post("/ordenes", data).then((r) => r.data);
const editarOrden = ({ id, ...data }) => api.put(`/ordenes/${id}`, data).then((r) => r.data);
const eliminarOrden = (id) => api.delete(`/ordenes/${id}`);
const cambiarEstado = ({ id, nuevoEstado }) =>
  api.patch(`/ordenes/${id}/estado?nuevoEstado=${nuevoEstado}`).then((r) => r.data);

export function useOrdenes() {
  return useQuery({ queryKey: ["ordenes"], queryFn: fetchOrdenes });
}

export function useCrearOrden() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: crearOrden,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["ordenes"] }),
  });
}

export function useEditarOrden() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: editarOrden,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["ordenes"] }),
  });
}

export function useEliminarOrden() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: eliminarOrden,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["ordenes"] }),
  });
}

export function useCambiarEstadoOrden() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: cambiarEstado,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["ordenes"] }),
  });
}
