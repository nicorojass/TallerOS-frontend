import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../api/axios";

const fetchTurnos = () => api.get("/turnos").then((r) => r.data);
const crearTurno = (data) => api.post("/turnos", data).then((r) => r.data);
const editarTurno = ({ id, ...data }) => api.put(`/turnos/${id}`, data).then((r) => r.data);
const eliminarTurno = (id) => api.delete(`/turnos/${id}`);
const cambiarEstado = ({ id, nuevoEstado }) =>
  api.patch(`/turnos/${id}/estado?nuevoEstado=${nuevoEstado}`).then((r) => r.data);

export function useTurnos() {
  return useQuery({ queryKey: ["turnos"], queryFn: fetchTurnos });
}

export function useCrearTurno() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: crearTurno,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["turnos"] }),
  });
}

export function useEditarTurno() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: editarTurno,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["turnos"] }),
  });
}

export function useEliminarTurno() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: eliminarTurno,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["turnos"] }),
  });
}

export function useCambiarEstadoTurno() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: cambiarEstado,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["turnos"] }),
  });
}
