import React, { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";
import { supabase } from "../supabaseClient"; 
import Navbar from "../components/Navbar";

// NOTA: Asegúrate de importar o definir SUPABASE_URL y SUPABASE_ANON_KEY
// const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
// const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

const DashboardAdmin = ({ alCerrarSesion }) => {
  const [pestañaActiva, setPestañaActiva] = useState("prestamos");
  const [loading, setLoading] = useState(false);
  const [historialPrestamos, setHistorialPrestamos] = useState([]);
  const [empleadoSeleccionado, setEmpleadoSeleccionado] = useState(null);

  // ================= ESTADOS Y LOGICA: GESTIÓN DE USUARIOS =================
  const [cuentasCreadas, setCuentasCreadas] = useState([]);
  const [nuevoUsuario, setNuevoUsuario] = useState({
    nombre: "", apellido: "", cedula: "", puesto: "",
    añoIngreso: "", sueldo: "", correo: "", contraseña: ""
  });

  // ================= FETCH SEGURO DE DATOS (Basado en el esquema) =================
  const cargarPrestamosYGarantias = async () => {
    setLoading(true);
    try {
      // 1. Obtenemos los préstamos y sus tablas hijas directas
      const { data: prestamosData, error: prestamosError } = await supabase
        .from("poe_prestamos")
        .select(`
          id_pres,
          cantidad_a_recibir,
          estado,
          fecha_solicitud,
          id_empleado,
          poe_bienes_garantia (
            nombre_objeto,
            valor_objeto
          ),
          poe_cuotas (
            id_cuota,
            estado
          ),
          poe_evaluacion (
            es_apto
          )
        `)
        .order("fecha_solicitud", { ascending: false });

      if (prestamosError) throw prestamosError;

      // 2. Extraemos los UUIDs de los empleados para buscar sus perfiles y cargos
      const empleadosIds = [...new Set((prestamosData || []).map(p => p.id_empleado).filter(Boolean))];

      let perfilesData = [];
      let empleadosLaboralData = [];

      if (empleadosIds.length > 0) {
        const [resPerfiles, resLaboral] = await Promise.all([
          supabase.from("perfiles").select("id, nombre_completo").in("id", empleadosIds),
          supabase.from("poe_empleado").select("id_empleado, cargo_empleado").in("id_empleado", empleadosIds)
        ]);
        perfilesData = resPerfiles.data || [];
        empleadosLaboralData = resLaboral.data || [];
      }

      // 3. Mapeamos la data unificada para la tabla
      const datosFormateados = prestamosData.map(prestamo => {
        const perfil = perfilesData.find(p => p.id === prestamo.id_empleado) || {};
        const datosLab = empleadosLaboralData.find(e => e.id_empleado === prestamo.id_empleado) || {};
        
        // Manejo de arrays que retorna Supabase en joins
        const bien = Array.isArray(prestamo.poe_bienes_garantia) ? prestamo.poe_bienes_garantia[0] : prestamo.poe_bienes_garantia;
        const evaluacion = Array.isArray(prestamo.poe_evaluacion) ? prestamo.poe_evaluacion[0] : prestamo.poe_evaluacion;
        const cuotas = prestamo.poe_cuotas || [];
        
        const cuotasPagadas = cuotas.filter(c => c.estado === 'Pagada' || c.estado === 'Pagado').length;

        return {
          id: prestamo.id_pres,
          idEmpleado: prestamo.id_empleado,
          nombre: perfil.nombre_completo || 'Usuario Desconocido',
          puesto: datosLab.cargo_empleado || 'N/A',
          objeto: bien?.nombre_objeto || 'Sin Garantía',
          valorEstimado: bien?.valor_objeto || 0,
          montoPrestado: prestamo.cantidad_a_recibir || 0,
          estatusLegal: evaluacion?.es_apto === true ? 'Aprobado' : evaluacion?.es_apto === false ? 'Rechazado' : 'En Revisión',
          estado: prestamo.estado || 'Desconocido',
          fechaSolicitud: prestamo.fecha_solicitud,
          cuotasPagadas: cuotasPagadas,
          cuotasTotales: cuotas.length
        };
      });

      setHistorialPrestamos(datosFormateados);
    } catch (error) {
      console.error("Error al cargar datos combinados:", error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (pestañaActiva === "prestamos") {
      cargarPrestamosYGarantias();
    }
  }, [pestañaActiva]);

  // ================= FUNCIONES DE UTILIDAD (UI) =================
  const getBadgeLegal = (estatus) => {
    switch(estatus) {
      case 'Aprobado': return <span className="text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-md font-bold text-xs border border-emerald-200">Aprobado</span>;
      case 'Rechazado': return <span className="text-rose-700 bg-rose-100 px-2.5 py-1 rounded-md font-bold text-xs border border-rose-200">Rechazado</span>;
      default: return <span className="text-amber-700 bg-amber-100 px-2.5 py-1 rounded-md font-bold text-xs border border-amber-200">En Revisión</span>;
    }
  };

  const getColorEstado = (estado) => {
    const normalize = estado?.toLowerCase();
    if (normalize?.includes("al día") || normalize?.includes("activo")) return "bg-emerald-100 text-emerald-800 border-emerald-200";
    if (normalize?.includes("liquidado") || normalize?.includes("pagado")) return "bg-blue-100 text-blue-800 border-blue-200";
    if (normalize?.includes("atrasado") || normalize?.includes("mora")) return "bg-rose-100 text-rose-800 border-rose-200";
    return "bg-slate-100 text-slate-800 border-slate-200";
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNuevoUsuario({ ...nuevoUsuario, [name]: value });
  };

  const handleCrearUsuario = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const authAisladoClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: { persistSession: false }
      });

      const { data: authData, error: authError } = await authAisladoClient.auth.signUp({
        email: nuevoUsuario.correo,
        password: nuevoUsuario.contraseña
      });

      if (authError) throw authError;

      const nuevoUUID = authData.user?.id;

      if (nuevoUUID) {
        const { error: perfilError } = await supabase.from("perfiles").insert({
          id: nuevoUUID,
          nombre_completo: `${nuevoUsuario.nombre} ${nuevoUsuario.apellido}`,
          rol: "empleado",
          correo: nuevoUsuario.correo
        });

        if (perfilError) throw perfilError;

        const { error: empleadoError } = await supabase.from("poe_empleado").insert({
          id_empleado: nuevoUUID,
          cedula: nuevoUsuario.cedula,
          cargo_empleado: nuevoUsuario.puesto,
          anos_trabajados: parseInt(nuevoUsuario.añoIngreso) || 0,
          salario: parseFloat(nuevoUsuario.sueldo) || 0
        });

        if (empleadoError) throw empleadoError;

        setCuentasCreadas([...cuentasCreadas, nuevoUsuario]);
        setNuevoUsuario({
          nombre: "", apellido: "", cedula: "", puesto: "",
          añoIngreso: "", sueldo: "", correo: "", contraseña: ""
        });
        alert("¡Usuario registrado con éxito en la base de datos!");
      }
    } catch (error) {
      alert(`Error al registrar usuario: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleExportarExcel = () => {
    if (cuentasCreadas.length === 0) {
      alert("No hay usuarios nuevos en esta sesión para exportar.");
      return;
    }
    const headers = ["Nombre", "Apellido", "Cedula", "Puesto", "Año de Ingreso", "Sueldo ($)", "Correo", "Contrasena"];
    const csvContent = [
      headers.join(","),
      ...cuentasCreadas.map(user => 
        `"${user.nombre}","${user.apellido}","${user.cedula}","${user.puesto}","${user.añoIngreso}","${user.sueldo}","${user.correo}","${user.contraseña}"`
      )
    ].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "Nuevos_Usuarios_POE.csv");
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
        <div className="w-full max-w-7xl space-y-6">
          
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
              <>
                <div className="bg-slate-800 p-6 border-b border-slate-700">
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <span className="text-emerald-400">🛡️</span> Registro Global de Garantías Hipotecadas
                  </h2>
                  <p className="text-slate-400 text-sm mt-1">Supervisión integral de dictámenes legales, préstamos activos y cuotas pagadas.</p>
                </div>

                <div className="overflow-x-auto">
                  {loading ? (
                    <div className="flex flex-col items-center justify-center py-16 text-slate-500 gap-3">
                      <svg className="animate-spin h-8 w-8 text-emerald-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                      <span className="font-bold">Sincronizando con Supabase...</span>
                    </div>
                  ) : historialPrestamos.length === 0 ? (
                    <div className="text-center py-10 text-slate-400">No hay expedientes registrados en la base de datos.</div>
                  ) : (
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 font-bold">
                          <th className="p-4">Empleado / ID</th>
                          <th className="p-4">Objeto en Garantía</th>
                          <th className="p-4 text-center">Dictamen Legal</th>
                          <th className="p-4 text-right">Tasación vs Préstamo</th>
                          <th className="p-4 text-center">Progreso (Cuotas)</th>
                          <th className="p-4 text-center">Estado</th>
                          <th className="p-4 text-right">Auditoría</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {historialPrestamos.map((prestamo) => (
                          <tr key={prestamo.id} className={`hover:bg-slate-50/80 transition-colors ${prestamo.estatusLegal === 'Rechazado' ? 'bg-rose-50/20' : ''}`}>
                            <td className="p-4">
                              <p className="text-sm font-bold text-slate-900">{prestamo.nombre}</p>
                              <p className="text-xs text-slate-500 font-mono truncate max-w-[140px]" title={prestamo.id}>{prestamo.id?.slice(0, 8)}... • {prestamo.puesto}</p>
                            </td>
                            <td className="p-4">
                              <p className="text-sm font-semibold text-slate-800">{prestamo.objeto}</p>
                              <p className="text-xs text-slate-400">Solicitado: {prestamo.fechaSolicitud}</p>
                            </td>
                            <td className="p-4 text-center">
                              {getBadgeLegal(prestamo.estatusLegal)}
                            </td>
                            <td className="p-4 text-right">
                              <p className="text-sm font-bold text-slate-900">${Number(prestamo.montoPrestado).toLocaleString()} <span className="text-[10px] text-slate-400">USD</span></p>
                              <p className="text-xs text-emerald-600 font-semibold">Tasado: ${Number(prestamo.valorEstimado).toLocaleString()}</p>
                            </td>
                            <td className="p-4">
                              <div className="flex flex-col items-center gap-1">
                                <span className="text-xs font-bold text-slate-700">
                                  {prestamo.cuotasPagadas} <span className="text-slate-400 font-normal">/ {prestamo.cuotasTotales}</span>
                                </span>
                                <div className="w-full max-w-[90px] h-2 bg-slate-200 rounded-full overflow-hidden">
                                  <div 
                                    className="h-full bg-emerald-500 transition-all duration-500" 
                                    style={{ width: prestamo.cuotasTotales > 0 ? `${(prestamo.cuotasPagadas / prestamo.cuotasTotales) * 100}%` : '0%' }}
                                  ></div>
                                </div>
                              </div>
                            </td>
                            <td className="p-4 text-center">
                              <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold border ${getColorEstado(prestamo.estado)} uppercase tracking-wider`}>
                                {prestamo.estado}
                              </span>
                            </td>
                            <td className="p-4 text-right">
                              <button 
                                onClick={() => setEmpleadoSeleccionado(prestamo)} 
                                className="text-[11px] font-bold bg-slate-900 text-white hover:bg-slate-800 px-3 py-1.5 rounded-lg transition-all shadow-sm flex items-center gap-1.5 ml-auto"
                              >
                                <span>🔍</span> Detalles
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="bg-slate-800 p-6 border-b border-slate-700 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                      <span className="text-emerald-400">➕</span> Alta de Nuevos Empleados
                    </h2>
                    <p className="text-slate-400 text-sm mt-1">Registra la información directamente en Auth y Public Schema.</p>
                  </div>
                  <button 
                    onClick={handleExportarExcel}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-2 transition-all shadow-lg shadow-emerald-900/20 w-full sm:w-auto justify-center"
                  >
                    <span>📥</span> Exportar CSV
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
                          <label className="text-xs font-bold text-slate-600">Años Trabajados</label>
                          <input type="number" name="añoIngreso" value={nuevoUsuario.añoIngreso} onChange={handleInputChange} required className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm outline-none focus:border-emerald-500" />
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

                      <button type="submit" disabled={loading} className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl hover:bg-slate-800 transition-all mt-4 text-sm disabled:bg-slate-600 flex justify-center items-center gap-2">
                        {loading ? (
                          <>
                            <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                            Registrando...
                          </>
                        ) : "Registrar e Insertar"}
                      </button>
                    </form>
                  </div>

                  {/* Vista previa */}
                  <div className="lg:col-span-2">
                    <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4">Usuarios Creados esta Sesión ({cuentasCreadas.length})</h3>
                    
                    {cuentasCreadas.length === 0 ? (
                      <div className="w-full h-64 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-slate-400 bg-slate-50 p-6 text-center">
                        <span className="text-4xl mb-2">📋</span>
                        <p className="font-medium text-sm">No has creado usuarios en esta sesión.</p>
                        <p className="text-xs mt-1">Usa el formulario para subirlos a Supabase en tiempo real.</p>
                      </div>
                    ) : (
                      <div className="border border-slate-200 rounded-xl overflow-hidden">
                        <div className="max-h-[500px] overflow-y-auto">
                          <table className="w-full text-left text-sm">
                            <thead className="bg-slate-100 sticky top-0 shadow-sm z-10">
                              <tr>
                                <th className="p-3 font-bold text-slate-600 border-b border-slate-200">Empleado</th>
                                <th className="p-3 font-bold text-slate-600 border-b border-slate-200">Puesto / Años</th>
                                <th className="p-3 font-bold text-slate-600 border-b border-slate-200">Sueldo</th>
                                <th className="p-3 font-bold text-slate-600 border-b border-slate-200">Credenciales</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 bg-white">
                              {cuentasCreadas.map((u, i) => (
                                <tr key={i} className="hover:bg-slate-50 transition-colors">
                                  <td className="p-3">
                                    <p className="font-bold text-slate-900">{u.nombre} {u.apellido}</p>
                                    <p className="text-xs text-slate-500 font-mono">CI: {u.cedula}</p>
                                  </td>
                                  <td className="p-3">
                                    <p className="text-slate-800">{u.puesto}</p>
                                    <p className="text-xs text-slate-500">Años: {u.añoIngreso}</p>
                                  </td>
                                  <td className="p-3 font-bold text-emerald-600">
                                    ${u.sueldo}
                                  </td>
                                  <td className="p-3 text-xs">
                                    <p className="text-slate-600">{u.correo}</p>
                                    <p className="text-slate-400 font-mono mt-0.5">Psw: {u.contraseña}</p>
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