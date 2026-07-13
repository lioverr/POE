import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js"; // Requerido para el truco de alta de usuarios
import { supabase } from "../supabaseClient"; // Tu cliente principal de Supabase
import Navbar from "../components/Navbar";

// Traemos las credenciales del entorno para el cliente alterno de Auth
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

const DashboardAdmin = ({ alCerrarSesion }) => {
  const [pestañaActiva, setPestañaActiva] = useState("prestamos");
  const [loading, setLoading] = useState(false);

  // ================= ESTADOS: PRÉSTAMOS REALES =================
  const [historialEmpleados, setHistorialEmpleados] = useState([]);

// ================= CORRECCIÓN EN DASHBOARD ADMIN =================
  const cargarPrestamosYGarantias = async () => {
    setLoading(true);
    try {
      // Hacemos la consulta usando tus nombres de columnas reales de poe_prestamos
      const { data, error } = await supabase
        .from("poe_prestamos")
        .select(`
          id_pres,
          cantidad_a_recibir,
          justificacion,
          estado,
          fecha_solicitud,
          id_empleado,
          poe_bienes_garantia (
            nombre_objeto,
            estado_objeto,
            valor_objeto
          ),
          poe_cuotas (
            numero_cuota,
            monto_cuota,
            estado
          ),
          poe_evaluacion (
            es_apto,
            observaciones
          )
        `)
        .order("fecha_solicitud", { ascending: false });

      if (error) throw error;
      
      console.log("✅ Datos cargados correctamente para el Admin:", data);
      setHistorialEmpleados(data || []);
      
    } catch (error) {
      console.error("Error al cargar préstamos en Admin:", error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (pestañaActiva === "prestamos") {
      cargarPrestamosYGarantias();
    }
  }, [pestañaActiva]);

  const getColorEstado = (estado) => {
    switch (estado) {
      case "Al día": return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "Liquidado": return "bg-blue-100 text-blue-800 border-blue-200";
      case "Atrasado": return "bg-rose-100 text-rose-800 border-rose-200";
      default: return "bg-slate-100 text-slate-800 border-slate-200";
    }
  };

  // ================= ESTADOS Y LOGICA: GESTIÓN DE USUARIOS =================
  const [cuentasCreadas, setCuentasCreadas] = useState([]);
  const [nuevoUsuario, setNuevoUsuario] = useState({
    nombre: "", apellido: "", cedula: "", puesto: "",
    añoIngreso: "", sueldo: "", correo: "", contraseña: ""
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNuevoUsuario({ ...nuevoUsuario, [name]: value });
  };

  const handleCrearUsuario = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // TRUCO PRO: Creamos un cliente aislado para evitar desloguear al Admin
      const authAisladoClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: { persistSession: false }
      });

      // 1. Crear el usuario en la sección oculta de Autenticación de Supabase
      const { data: authData, error: authError } = await authAisladoClient.auth.signUp({
        email: nuevoUsuario.correo,
        password: nuevoUsuario.contraseña
      });

      if (authError) throw authError;

      const nuevoUUID = authData.user?.id;

      if (nuevoUUID) {
        // 2. Insertar en tu tabla limpia de 'perfiles'
        const { error: perfilError } = await supabase
          .from("perfiles")
          .insert({
            id: nuevoUUID,
            nombre_completo: `${nuevoUsuario.nombre} ${nuevoUsuario.apellido}`,
            rol: "empleado",
            correo: nuevoUsuario.correo
          });

        if (perfilError) throw perfilError;

        // 3. Insertar en tu tabla de datos laborales 'poe_empleado'
        const { error: empleadoError } = await supabase
          .from("poe_empleado")
          .insert({
            id_empleado: nuevoUUID,
            cedula: nuevoUsuario.cedula,
            cargo_empleado: nuevoUsuario.puesto,
            anos_trabajados: parseInt(nuevoUsuario.añoIngreso) || 0,
            salario: parseFloat(nuevoUsuario.sueldo) || 0
          });

        if (empleadoError) throw empleadoError;

        // Agregamos a la lista visual de la derecha para control administrativo
        setCuentasCreadas([...cuentasCreadas, nuevoUsuario]);
        
        // Limpiamos formulario
        setNuevoUsuario({
          nombre: "", apellido: "", cedula: "", puesto: "",
          añoIngreso: "", sueldo: "", correo: "", contraseña: ""
        });
        
        alert("¡Usuario registrado con éxito en la base de datos de Supabase!");
      }
    } catch (error) {
      alert(`Error al registrar usuario: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Función para exportar la tabla a formato CSV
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
              <>
                <div className="bg-slate-800 p-6 border-b border-slate-700">
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <span className="text-emerald-400">🛡️</span> Registro Global de Garantías Hipotecadas
                  </h2>
                  <p className="text-slate-400 text-sm mt-1">Supervisión de préstamos activos, cuotas y objetos en custodia.</p>
                </div>

                <div className="overflow-x-auto">
                  {loading ? (
                    <div className="text-center py-10 text-slate-500 font-bold">Cargando registros reales...</div>
                  ) : historialEmpleados.length === 0 ? (
                    <div className="text-center py-10 text-slate-400">No hay préstamos ni garantías registradas en la base de datos.</div>
                  ) : (
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 font-bold">
                          <th className="p-4">Empleado</th>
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
                              <p className="text-xs text-slate-500 font-mono truncate max-w-[150px]">{empleado.id}</p>
                            </td>
                            <td className="p-4">
                              <p className="text-sm font-semibold text-slate-800">{empleado.objeto}</p>
                              <p className="text-xs text-slate-400">Aprobado: {empleado.fechaSolicitud}</p>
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
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="bg-slate-800 p-6 border-b border-slate-700 flex justify-between items-center">
                  <div>
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                      <span className="text-emerald-400">➕</span> Alta de Nuevos Empleados
                    </h2>
                    <p className="text-slate-400 text-sm mt-1">Registra la información directamente en Supabase y guarda respaldo local.</p>
                  </div>
                  <button 
                    onClick={handleExportarExcel}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-2 transition-all shadow-lg shadow-emerald-900/20"
                  >
                    <span>📥</span> Exportar Historial de Sesión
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
                          <input type="number" name="añoIngreso" value={nuevoUsuario.añoIngreso} onChange={handleInputChange} required placeholder="Ej. 2" className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm outline-none focus:border-emerald-500" />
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

                      <button type="submit" disabled={loading} className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl hover:bg-slate-800 transition-all mt-4 text-sm disabled:bg-slate-600">
                        {loading ? "Registrando..." : "Registrar e Insertar"}
                      </button>
                    </form>
                  </div>

                  {/* Vista previa de los usuarios creados en la sesión actual */}
                  <div className="lg:col-span-2">
                    <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4">Usuarios Creados esta Sesión ({cuentasCreadas.length})</h3>
                    
                    {cuentasCreadas.length === 0 ? (
                      <div className="w-full h-64 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-slate-400 bg-slate-50">
                        <span className="text-4xl mb-2">📋</span>
                        <p className="font-medium text-sm">No has creado usuarios en esta sesión.</p>
                        <p className="text-xs">Usa el formulario para subirlos a Supabase en tiempo real.</p>
                      </div>
                    ) : (
                      <div className="border border-slate-200 rounded-xl overflow-hidden">
                        <div className="max-h-[500px] overflow-y-auto">
                          <table className="w-full text-left text-sm">
                            <thead className="bg-slate-100 sticky top-0">
                              <tr>
                                <th className="p-3 font-bold text-slate-600 border-b border-slate-200">Empleado</th>
                                <th className="p-3 font-bold text-slate-600 border-b border-slate-200">Puesto / Años</th>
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
                                    <p className="text-xs text-slate-500">Años: {u.añoIngreso}</p>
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