import { useState } from "react";
import Navbar from "../components/Navbar"; // Asegúrate de que la ruta sea correcta

const DashboardAdmin = ({ alCerrarSesion }) => {
  // Estado para alternar entre pestañas
  const [pestañaActiva, setPestañaActiva] = useState("prestamos"); // 'prestamos' o 'usuarios'

  // ================= ESTADOS: PRESTAMOS (Mock Data) =================
  const [historialEmpleados] = useState([
    {
      id: "EMP-001",
      nombre: "Pedrito Gamer",
      objeto: "Laptop ASUS ROG Strix",
      valorEstimado: 1800,
      montoPrestado: 1200,
      cuotasTotales: 12,
      cuotasPagadas: 8,
      estado: "Al día",
      fechaSolicitud: "10/01/2026"
    },
    {
      id: "EMP-002",
      nombre: "Gabriela Mendoza",
      objeto: "Reloj Inteligente Garmin",
      valorEstimado: 450,
      montoPrestado: 200,
      cuotasTotales: 6,
      cuotasPagadas: 6,
      estado: "Liquidado",
      fechaSolicitud: "05/11/2025"
    }
  ]);

  const getColorEstado = (estado) => {
    switch (estado) {
      case "Al día": return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "Liquidado": return "bg-blue-100 text-blue-800 border-blue-200";
      case "Atrasado": return "bg-rose-100 text-rose-800 border-rose-200";
      default: return "bg-slate-100 text-slate-800 border-slate-200";
    }
  };

  // ================= ESTADOS: CREACIÓN DE USUARIOS =================
  const [cuentasCreadas, setCuentasCreadas] = useState([]);
  const [nuevoUsuario, setNuevoUsuario] = useState({
    nombre: "",
    apellido: "",
    cedula: "",
    puesto: "",
    añoIngreso: "",
    sueldo: "",
    correo: "",
    contraseña: ""
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNuevoUsuario({ ...nuevoUsuario, [name]: value });
  };

  const handleCrearUsuario = (e) => {
    e.preventDefault();
    // Agregamos el usuario a la lista temporal
    setCuentasCreadas([...cuentasCreadas, nuevoUsuario]);
    
    // Limpiamos el formulario
    setNuevoUsuario({
      nombre: "", apellido: "", cedula: "", puesto: "",
      añoIngreso: "", sueldo: "", correo: "", contraseña: ""
    });
    
    alert("¡Usuario encolado con éxito! Recuerda exportar el Excel para guardar los datos.");
  };

  // Función para exportar la tabla a formato CSV (Compatible con Excel)
  const handleExportarExcel = () => {
    if (cuentasCreadas.length === 0) {
      alert("No hay usuarios nuevos para exportar.");
      return;
    }

    // Cabeceras del Excel
    const headers = ["Nombre", "Apellido", "Cedula", "Puesto", "Año de Ingreso", "Sueldo ($)", "Correo", "Contrasena"];
    
    // Convertir el array de objetos a formato CSV
    const csvContent = [
      headers.join(","), // Fila de cabeceras
      ...cuentasCreadas.map(user => 
        `"${user.nombre}","${user.apellido}","${user.cedula}","${user.puesto}","${user.añoIngreso}","${user.sueldo}","${user.correo}","${user.contraseña}"`
      )
    ].join("\n");

    // Crear el archivo descargable
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "Nuevos_Usuarios_POE.csv"); // Formato CSV (Abre en Excel)
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col min-h-screen w-full bg-slate-900 font-sans antialiased relative overflow-hidden">
      {/* Fondo técnico SVG */}
      <div className="absolute inset-0 w-full h-full pointer-events-none z-0 opacity-40">
        <svg width="100%" height="100%">
          <pattern id="grid-admin" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e293b" strokeWidth="1" />
          </pattern>
          <rect width="100%" height="100%" fill="url(#grid-admin)" />
        </svg>
      </div>

      <Navbar />

      <div className="flex-1 flex flex-col items-center p-4 md:p-10 z-10 w-full">
        <div className="w-full max-w-6xl space-y-6">
          
          {/* Encabezado */}
          <div className="flex flex-col md:flex-row md:items-end justify-between text-white mb-2 gap-4">
            <div>
              <p className="text-emerald-400 text-xs font-bold tracking-widest uppercase mb-1">P.O.E Fintech</p>
              <h1 className="text-3xl font-bold tracking-tight">Panel de Control Administrativo</h1>
            </div>
            <button 
              onClick={alCerrarSesion}
              className="px-4 py-2 bg-slate-800 hover:bg-rose-900/50 text-white text-sm font-bold rounded-lg border border-slate-700 transition-colors"
            >
              Cerrar Sesión Admin
            </button>
          </div>

          {/* Menú de Pestañas */}
          <div className="flex gap-2 border-b border-slate-700 pb-px">
            <button
              onClick={() => setPestañaActiva("prestamos")}
              className={`px-6 py-3 font-bold text-sm rounded-t-xl transition-all ${
                pestañaActiva === "prestamos" 
                ? "bg-slate-800 text-emerald-400 border-t border-x border-slate-700" 
                : "text-slate-400 hover:text-slate-200"
              }`}
            >
              📊 Historial de Garantías
            </button>
            <button
              onClick={() => setPestañaActiva("usuarios")}
              className={`px-6 py-3 font-bold text-sm rounded-t-xl transition-all ${
                pestañaActiva === "usuarios" 
                ? "bg-slate-800 text-emerald-400 border-t border-x border-slate-700" 
                : "text-slate-400 hover:text-slate-200"
              }`}
            >
              👥 Gestión de Usuarios
            </button>
          </div>

          {/* CONTENIDO DE LAS PESTAÑAS */}
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
            
            {pestañaActiva === "prestamos" ? (
              // ================= PESTAÑA 1: PRÉSTAMOS =================
              <>
                <div className="bg-slate-800 p-6 border-b border-slate-700">
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <span className="text-emerald-400">🛡️</span> Registro Global de Garantías Hipotecadas
                  </h2>
                  <p className="text-slate-400 text-sm mt-1">Supervisión de préstamos activos, cuotas y objetos en custodia.</p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 font-bold">
                        <th className="p-4">ID / Nombre</th>
                        <th className="p-4">Objeto en Garantía</th>
                        <th className="p-4 text-right">Valor Est.</th>
                        <th className="p-4 text-right">Monto Prestado</th>
                        <th className="p-4 text-center">Cuotas (Pagadas/Total)</th>
                        <th className="p-4">Estado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {historialEmpleados.map((empleado, index) => (
                        <tr key={index} className="hover:bg-slate-50/50 transition-colors">
                          <td className="p-4">
                            <p className="text-sm font-bold text-slate-900">{empleado.nombre}</p>
                            <p className="text-xs text-slate-500 font-mono">{empleado.id}</p>
                          </td>
                          <td className="p-4">
                            <p className="text-sm font-semibold text-slate-800">{empleado.objeto}</p>
                            <p className="text-xs text-slate-400">Sol: {empleado.fechaSolicitud}</p>
                          </td>
                          <td className="p-4 text-right text-sm font-medium text-slate-600">${empleado.valorEstimado}</td>
                          <td className="p-4 text-right text-sm font-bold text-slate-900">${empleado.montoPrestado}</td>
                          <td className="p-4">
                            <div className="flex flex-col items-center gap-1">
                              <span className="text-sm font-bold text-slate-700">
                                {empleado.cuotasPagadas} <span className="text-slate-400 font-normal">/ {empleado.cuotasTotales}</span>
                              </span>
                              <div className="w-full max-w-[80px] h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                <div className="h-full bg-emerald-500" style={{ width: `${(empleado.cuotasPagadas / empleado.cuotasTotales) * 100}%` }}></div>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${getColorEstado(empleado.estado)}`}>
                              {empleado.estado}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              // ================= PESTAÑA 2: USUARIOS =================
              <>
                <div className="bg-slate-800 p-6 border-b border-slate-700 flex justify-between items-center">
                  <div>
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                      <span className="text-emerald-400">➕</span> Alta de Nuevos Empleados
                    </h2>
                    <p className="text-slate-400 text-sm mt-1">Registra la información y expórtala a Excel (CSV).</p>
                  </div>
                  <button 
                    onClick={handleExportarExcel}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-2 transition-all shadow-lg shadow-emerald-900/20"
                  >
                    <span>📥</span> Exportar Excel
                  </button>
                </div>

                <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Formulario de Registro */}
                  <div className="lg:col-span-1 bg-slate-50 p-6 rounded-2xl border border-slate-200">
                    <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 border-b border-slate-200 pb-2">Datos del Empleado</h3>
                    <form onSubmit={handleCrearUsuario} className="space-y-4">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-slate-600">Nombre</label>
                          <input type="text" name="nombre" value={nuevoUsuario.nombre} onChange={handleInputChange} required className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm outline-none focus:border-emerald-500" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-slate-600">Apellido</label>
                          <input type="text" name="apellido" value={nuevoUsuario.apellido} onChange={handleInputChange} required className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm outline-none focus:border-emerald-500" />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600">Cédula</label>
                        <input type="text" name="cedula" value={nuevoUsuario.cedula} onChange={handleInputChange} required className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm outline-none focus:border-emerald-500" />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-slate-600">Puesto</label>
                          <input type="text" name="puesto" value={nuevoUsuario.puesto} onChange={handleInputChange} required className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm outline-none focus:border-emerald-500" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-slate-600">Año Ingreso</label>
                          <input type="number" name="añoIngreso" value={nuevoUsuario.añoIngreso} onChange={handleInputChange} required placeholder="Ej. 2024" className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm outline-none focus:border-emerald-500" />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600">Sueldo Base ($)</label>
                        <input type="number" name="sueldo" value={nuevoUsuario.sueldo} onChange={handleInputChange} required className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm outline-none focus:border-emerald-500" />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600">Correo Corporativo</label>
                        <input type="email" name="correo" value={nuevoUsuario.correo} onChange={handleInputChange} required className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm outline-none focus:border-emerald-500" />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600">Contraseña Asignada</label>
                        <input type="text" name="contraseña" value={nuevoUsuario.contraseña} onChange={handleInputChange} required className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm outline-none focus:border-emerald-500" />
                      </div>

                      <button type="submit" className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl hover:bg-slate-800 transition-all mt-4 text-sm">
                        Encolar Usuario
                      </button>
                    </form>
                  </div>

                  {/* Vista previa de los usuarios a exportar */}
                  <div className="lg:col-span-2">
                    <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4">Usuarios Listos para Exportar ({cuentasCreadas.length})</h3>
                    
                    {cuentasCreadas.length === 0 ? (
                      <div className="w-full h-64 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-slate-400 bg-slate-50">
                        <span className="text-4xl mb-2">📋</span>
                        <p className="font-medium text-sm">No hay usuarios encolados.</p>
                        <p className="text-xs">Llena el formulario a la izquierda para agregar.</p>
                      </div>
                    ) : (
                      <div className="border border-slate-200 rounded-xl overflow-hidden">
                        <div className="max-h-[500px] overflow-y-auto">
                          <table className="w-full text-left text-sm">
                            <thead className="bg-slate-100 sticky top-0">
                              <tr>
                                <th className="p-3 font-bold text-slate-600 border-b border-slate-200">Empleado</th>
                                <th className="p-3 font-bold text-slate-600 border-b border-slate-200">Puesto / Año</th>
                                <th className="p-3 font-bold text-slate-600 border-b border-slate-200">Sueldo</th>
                                <th className="p-3 font-bold text-slate-600 border-b border-slate-200">Credenciales</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {cuentasCreadas.map((u, i) => (
                                <tr key={i} className="hover:bg-slate-50">
                                  <td className="p-3">
                                    <p className="font-bold text-slate-900">{u.nombre} {u.apellido}</p>
                                    <p className="text-xs text-slate-500 font-mono">CI: {u.cedula}</p>
                                  </td>
                                  <td className="p-3">
                                    <p className="text-slate-800">{u.puesto}</p>
                                    <p className="text-xs text-slate-500">Ingreso: {u.añoIngreso}</p>
                                  </td>
                                  <td className="p-3 font-bold text-emerald-600">
                                    ${u.sueldo}
                                  </td>
                                  <td className="p-3 text-xs">
                                    <p className="text-slate-600">{u.correo}</p>
                                    <p className="text-slate-400 font-mono">Psw: {u.contraseña}</p>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardAdmin;