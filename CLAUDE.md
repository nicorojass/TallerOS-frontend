# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# TallerOS — Frontend

## Descripción
Frontend de TallerOS, un SaaS de gestión para talleres mecánicos en LATAM.
Se conecta a una API REST Spring Boot corriendo en `http://localhost:8080`.

## Stack
- React + Vite
- Tailwind CSS
- React Router v6
- Axios (con interceptores JWT)
- React Query (@tanstack/react-query)
- React Hook Form

## Estructura
```
src/
  api/          → axios.js (instancia con interceptores JWT)
  components/
    layout/     → Layout.jsx, Sidebar.jsx
    ui/         → componentes reutilizables
  context/      → AuthContext.jsx (user, login, logout)
  hooks/        → custom hooks
  pages/
    auth/       → Login.jsx, Register.jsx
    clientes/   → lista, detalle, formulario
    vehiculos/  → lista, detalle, formulario
    ordenes/    → kanban, detalle, formulario
    turnos/     → agenda, formulario
    repuestos/  → lista, formulario
```

## Diseño
- Sidebar: azul oscuro `#1E3A5F`
- Acento: naranja `#F97316`
- Contenido: fondo gris claro `bg-gray-50`
- Fuente: Inter (sistema)
- Todo en español

## API — Endpoints disponibles

### Auth
- POST /api/auth/login → { token, email, nombre, role, tenantId, nombreTaller }
- POST /api/auth/register → igual que login

### Clientes
- GET    /api/clientes
- GET    /api/clientes/:id
- GET    /api/clientes/buscar?query=texto
- POST   /api/clientes
- PUT    /api/clientes/:id
- DELETE /api/clientes/:id

### Vehículos
- GET    /api/vehiculos
- GET    /api/vehiculos/:id
- GET    /api/vehiculos/cliente/:clienteId
- GET    /api/vehiculos/patente/:patente
- POST   /api/vehiculos
- PUT    /api/vehiculos/:id
- DELETE /api/vehiculos/:id

### Órdenes de Trabajo
- GET    /api/ordenes
- GET    /api/ordenes/:id
- GET    /api/ordenes/estado/:estado  (RECIBIDO | EN_PROCESO | LISTO | ENTREGADO)
- GET    /api/ordenes/vehiculo/:id
- GET    /api/ordenes/cliente/:id
- GET    /api/ordenes/hoy
- POST   /api/ordenes
- PATCH  /api/ordenes/:id/estado?nuevoEstado=EN_PROCESO
- PUT    /api/ordenes/:id
- DELETE /api/ordenes/:id

### Turnos
- GET    /api/turnos
- GET    /api/turnos/:id
- GET    /api/turnos/hoy
- GET    /api/turnos/rango?inicio=...&fin=...
- GET    /api/turnos/estado/:estado
- GET    /api/turnos/cliente/:id
- POST   /api/turnos
- PATCH  /api/turnos/:id/estado?nuevoEstado=CONFIRMADO
- PUT    /api/turnos/:id
- DELETE /api/turnos/:id

### Repuestos
- GET    /api/repuestos
- GET    /api/repuestos/:id
- GET    /api/repuestos/buscar?nombre=texto
- GET    /api/repuestos/categoria/:categoria
- GET    /api/repuestos/stock-bajo
- POST   /api/repuestos
- PUT    /api/repuestos/:id
- PATCH  /api/repuestos/:id/stock?cantidad=5
- DELETE /api/repuestos/:id

## Modelos principales

### Cliente
{ id, nombre, apellido, telefono, email, dni, cantidadVehiculos, createdAt }

### Vehículo
{ id, patente, marca, modelo, anio, kilometraje, color, tipo (AUTO|MOTO|CAMIONETA|CAMION|OTRO), clienteId, clienteNombre, clienteApellido, createdAt }

### OrdenDeTrabajo
{ id, numero, estado, descripcionProblema, observaciones, kilometrajeIngreso, clienteId, clienteNombre, clienteApellido, vehiculoId, vehiculoPatente, vehiculoMarca, vehiculoModelo, tareas: [{id, descripcion, precio}], repuestos: [{id, nombre, cantidad, precioUnitario, subtotal}], totalManoObra, totalRepuestos, total, fechaIngreso, fechaEntrega }

### Turno
{ id, fechaHora, motivo, observaciones, estado, clienteId, clienteNombre, clienteApellido, clienteTelefono, vehiculoId, vehiculoPatente, vehiculoMarca, vehiculoModelo, createdAt }

### Repuesto
{ id, nombre, codigo, categoria, descripcion, stock, stockMinimo, precioCosto, precioVenta, stockBajo, createdAt }

## Auth
- El token JWT se guarda en localStorage con key "token"
- El objeto user se guarda en localStorage con key "user"
- Axios agrega el token automáticamente en cada request via interceptor
- Si el backend devuelve 403, redirige a /login

## Reglas de desarrollo
- Respuestas cortas, sin preámbulos
- Editar archivos existentes, no reescribir todo
- Componentes en .jsx, lógica pura en .js
- Usar React Query para fetch de datos
- Usar React Hook Form para formularios
- No usar librerías adicionales salvo las ya instaladas

## Rules

1. **Contexto antes de codigo** — Lee archivos relevantes y git log antes de escribir. Si falta contexto, pregunta.
2. **Respuestas cortas** — 1-3 oraciones. Sin preambulos ni resumen final. No narres el codigo que escribes.
3. **No reescribir archivos completos** — Usa Edit (reemplazo parcial). Write solo si el cambio es >80% del archivo. Cambia solo lo necesario.
4. **No releer archivos ya leidos** — Si ya lo leiste en esta conversacion, no lo vuelvas a leer salvo que haya cambiado.
5. **Validar antes de declarar hecho** — Compila, corre tests, o verifica que funciona. Nunca digas "listo" sin evidencia.
6. **Cero charla aduladora** — Sin "Excelente pregunta", "Gran idea", etc. Ve directo al trabajo.
7. **Soluciones simples** — Lo minimo que resuelve el problema. Sin abstracciones, helpers, ni features no pedidos. 3 lineas repetidas > 1 abstraccion prematura.
8. **No pelear con el usuario** — Si dice "hazlo asi", hazlo. Menciona concerns en 1 oracion y procede.
9. **Leer solo lo necesario** — Usa offset/limit. Si sabes la ruta exacta, usa Read directo sin Glob + Grep previo.
10. **No narrar el plan** — No digas lo que vas a hacer. Solo hazlo. El usuario ve los tool calls.
11. **Paralelizar tool calls** — Lee archivos independientes en un solo mensaje. Menos roundtrips = menos tokens.
12. **No duplicar codigo en la respuesta** — Si editaste un archivo, no copies el resultado en texto. El usuario ve el diff.
13. **No usar Agent cuando Grep/Read basta** — Agent solo para busquedas amplias o tareas complejas multi-paso.
