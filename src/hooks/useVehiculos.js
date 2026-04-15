import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../api/axios";

const fetchVehiculos = () => api.get("/vehiculos").then((r) => r.data);
const crearVehiculo = (data) => api.post("/vehiculos", data).then((r) => r.data);
const editarVehiculo = ({ id, ...data }) => api.put(`/vehiculos/${id}`, data).then((r) => r.data);
const eliminarVehiculo = (id) => api.delete(`/vehiculos/${id}`);

export function useVehiculos() {
  return useQuery({
    queryKey: ["vehiculos"],
    queryFn: fetchVehiculos,
  });
}

export function useCrearVehiculo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: crearVehiculo,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["vehiculos"] }),
  });
}

export function useEditarVehiculo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: editarVehiculo,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["vehiculos"] }),
  });
}

export function useEliminarVehiculo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: eliminarVehiculo,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["vehiculos"] }),
  });
}
