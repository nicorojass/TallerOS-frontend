import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../api/axios";

const fetchClientes = () => api.get("/clientes").then((r) => r.data);
const buscarClientes = (q) => api.get(`/clientes/buscar?query=${q}`).then((r) => r.data);
const crearCliente = (data) => api.post("/clientes", data).then((r) => r.data);
const editarCliente = ({ id, ...data }) => api.put(`/clientes/${id}`, data).then((r) => r.data);
const eliminarCliente = (id) => api.delete(`/clientes/${id}`);

export function useClientes(search) {
  return useQuery({
    queryKey: ["clientes", search],
    queryFn: () => (search ? buscarClientes(search) : fetchClientes()),
  });
}

export function useCrearCliente() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: crearCliente,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["clientes"] }),
  });
}

export function useEditarCliente() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: editarCliente,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["clientes"] }),
  });
}

export function useEliminarCliente() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: eliminarCliente,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["clientes"] }),
  });
}
