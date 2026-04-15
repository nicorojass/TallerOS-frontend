import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../api/axios";

const fetchRepuestos = () => api.get("/repuestos").then((r) => r.data);
const crearRepuesto = (data) => api.post("/repuestos", data).then((r) => r.data);
const editarRepuesto = ({ id, ...data }) => api.put(`/repuestos/${id}`, data).then((r) => r.data);
const eliminarRepuesto = (id) => api.delete(`/repuestos/${id}`);
const ajustarStock = ({ id, cantidad }) =>
  api.patch(`/repuestos/${id}/stock?cantidad=${cantidad}`).then((r) => r.data);

export function useRepuestos() {
  return useQuery({ queryKey: ["repuestos"], queryFn: fetchRepuestos });
}

export function useCrearRepuesto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: crearRepuesto,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["repuestos"] }),
  });
}

export function useEditarRepuesto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: editarRepuesto,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["repuestos"] }),
  });
}

export function useEliminarRepuesto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: eliminarRepuesto,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["repuestos"] }),
  });
}

export function useAjustarStock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ajustarStock,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["repuestos"] }),
  });
}
