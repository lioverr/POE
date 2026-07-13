import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";
import Navbar from "../components/Navbar";

const Usuario = ({ alIrADashboard, datosUsuario, alProcesarSolicitud, onLogout }) => {
  // Manejo de flujo de vistas: 'panel' | 'formulario' | 'contrato'
  const [vistaActual, setVistaActual] = useState('panel');
  const [loading, setLoading] = useState(false);

  // Estados para capturar los datos detallados del nuevo préstamo
  const [montoSolicitado, setMontoSolicitado] = useState("");
  const [cuotas, setCuotas] = useState("12");
  const [motivo, setMotivo] = useState("");
  const [objetoEmpeño, setObjetoEmpeño] = useState("");
  const [estadoObjeto, setEstadoObjeto] = useState("excelente");
  const [valorEstimado, setValorEstimado] = useState("");
  const [imagenes, setImagenes] = useState([]);
  
  // Estado para los Términos y Servicios y Firma
  const [aceptaTerminos, setAceptaTerminos] = useState(false);
  const [firmaDigital, setFirmaDigital] = useState("");

  // Datos laborales y de identidad dinámicos cargados desde las credenciales autenticadas
  const puestoEmpleado = datosUsuario?.cargo_empleado || datosUsuario?.puesto || "Analista de Sistemas";
  const salarioEmpleado = parseFloat(datosUsuario?.salario || 1250.00);
  const antiguedadEmpleado = parseFloat(datosUsuario?.anos_trabajados || datosUsuario?.antiguedad || 1);
  const nombreUsuario = datosUsuario?.nombre_completo || datosUsuario?.nombre || "Colaborador POE";
  const cedulaUsuario = datosUsuario?.cedula || datosUsuario?.codigoCliente || "V-00000000";

  // LÓGICA DE VALIDACIÓN EN TIEMPO REAL: Controla el color del botón indicador
  const esMontoValido = montoSolicitado && Number(montoSolicitado) > 0;
  const esMotivoValido = motivo && motivo.trim().length >= 5;
  const esObjetoValido = objetoEmpeño && objetoEmpeño.trim().length >= 3 && Number(valorEstimado) > 0;
  const esFormularioValido = esMontoValido && esMotivoValido && esObjetoValido && aceptaTerminos;

  // Limpieza de URLs creadas para evitar fugas de memoria en el navegador
  const limpiarFormulario = () => {
    imagenes.forEach((url) => URL.revokeObjectURL(url));
    setImagenes([]);
    setMontoSolicitado("");
    setMotivo("");
    setObjetoEmpeño("");
    setValorEstimado("");
    setAceptaTerminos(false);
    setFirmaDigital("");
    setVistaActual('panel');
  };

  // Revocar URLs si el componente se desmonta inesperadamente
  useEffect(() => {
    return () => {
      imagenes.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [imagenes]);

  // Manejador para previsualizar las fotos cargadas
  const handleCambioImagenes = (e) => {
    if (e.target.files) {
      const archivos = Array.from(e.target.files);
      const urlsPrevisualizacion = archivos.map((archivo) =>
        URL.createObjectURL(archivo)
      );
      setImagenes((prev) => [...prev, ...urlsPrevisualizacion]);
    }
  };

  const handleAvanzarContrato = (e) => {
    e.preventDefault();
    if (esFormularioValido) {
      setVistaActual('contrato');
    }
  };

  // ================= ENVÍO BLINDADO A SUPABASE =================
  const handleFirmarYEnviar = async () => {
    if (!firmaDigital || firmaDigital.trim().length < 3) {
      alert("Por favor, escribe tu nombre completo como firma digital para formalizar el documento.");
      return;
    }

    setLoading(true);

    try {
      // 🛡️ PAQUETE EXACTO: Calibrado bit a bit con las columnas de tu base de datos
      const paqueteSupabase = {
        nombres: nombreUsuario,
        monto_solicitado: parseFloat(montoSolicitado),
        cuotas_a_pagar: parseInt(cuotas, 10),
        motivo_del_prestamo: motivo.trim(),
        salario_del_empleado: salarioEmpleado,
        antiguedad_del_empleado: antiguedadEmpleado,
        puesto_del_empleado: puestoEmpleado,
        valor_estimado: parseFloat(valorEstimado),
        estado_del_objeto: estadoObjeto,
        objeto_garantia: objetoEmpeño.trim(),
        terminos_y_condiciones: aceptaTerminos,
        firma_digital: firmaDigital.trim(),
        estatus_general: "Pendiente"
      };

      console.log("🚀 Enviando paquete a Supabase:", paqueteSupabase);

      // Inserción directa en tu tabla aplanada
      const { data, error } = await supabase
        .from("poe_prestamos")
        .insert([paqueteSupabase])
        .select()
        .single();

      if (error) {
        console.error("❌ Error devuelto por Supabase:", error);
        alert(`Ocurrió un error al guardar en la base de datos:\n\n${error.message}`);
        setLoading(false);
        return;
      }

      console.log("✅ ¡Registro guardado exitosamente en la nube!", data);

      // Sincronización optimista con App.jsx
      if (alProcesarSolicitud) {
        alProcesarSolicitud({
          monto: parseFloat(montoSolicitado),
          cuotas: parseInt(cuotas, 10),
          puesto: puestoEmpleado,
          garantia: {
            objeto: objetoEmpeño.trim(),
            valor: parseFloat(valorEstimado),
            estado: estadoObjeto
          }
        });
      }

      alert(`¡Contrato firmado y registrado con éxito en Supabase!\n\nLa solicitud por $${parseFloat(montoSolicitado).toLocaleString()} bajo garantía de "${objetoEmpeño}" ha sido enviada a auditoría legal.`);
      limpiarFormulario();

    } catch (error) {
      console.error("❌ Error inesperado de ejecución:", error);
      alert("Ocurrió un error de red o de ejecución al intentar conectar con Supabase.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen w-full bg-slate-900 font-sans antialiased relative overflow-hidden">
      {/* ================= DIBUJO VECTORIAL (SVG) ORIGINAL INDISPENSABLE ================= */}
      <div className="absolute inset-0 w-full h-full pointer-events-none z-0">
        <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" className="opacity-70">
          <defs>
            <pattern id="technical-grid" width="50" height="50" patternUnits="userSpaceOnUse">
              <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#1e293b" strokeWidth="0.8" />
              <circle cx="50" cy="0" r="1" fill="#334155" />
            </pattern>
            <linearGradient id="emerald-glow-1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.18" />
              <stop offset="50%" stopColor="#047857" stopOpacity="0.05" />
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="emerald-glow-2" x1="100%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#059669" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#064e3b" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="100%" height="100%" fill="url(#technical-grid)" />
          <path d="M-200,300 C200,100 400,600 800,250 C1200,-50 1300,400 1800,150 L1800,1200 L-200,1200 Z" fill="url(#emerald-glow-1)" />
          <path d="M100,800 C500,550 700,900 1100,600 C1500,300 1600,800 2000,700 L2000,1200 L100,1200 Z" fill="url(#emerald-glow-2)" />
          <g stroke="#10b981" strokeWidth="1" opacity="0.25" fill="none">
            <polyline points="50,120 250,180 400,100 650,220 900,140 1200,300" />
            <circle cx="250" cy="180" r="3" fill="#10b981" />
            <circle cx="650" cy="220" r="3" fill="#10b981" />
            <circle cx="900" cy="140" r="3" fill="#10b981" />
            <polyline points="-50,700 300,600 550,750 850,580 1200,800 1500,650" stroke="#059669" strokeWidth="1.5" strokeDasharray="6 4" />
            <circle cx="550" cy="750" r="4" fill="#059669" />
            <circle cx="850" cy="580" r="4" fill="#059669" />
          </g>
          <circle cx="85%" cy="20%" r="150" fill="none" stroke="#047857" strokeWidth="0.75" strokeDasharray="5 5" opacity="0.3" />
          <circle cx="85%" cy="20%" r="100" fill="none" stroke="#10b981" strokeWidth="0.5" opacity="0.2" />
        </svg>
      </div>

      <Navbar />

      <div className="flex-1 flex items-center justify-center p-4 sm:p-6 md:p-10 z-10">
        <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden transition-all duration-300">
          
          {/* Encabezado de la Tarjeta con Botón de Cierre */}
          <div className="bg-gradient-to-r from-emerald-700 to-slate-900 p-6 text-white relative flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold tracking-wider text-emerald-300 uppercase">
                Garantía Prendaria y Corporativa — FinTech v2.5
              </p>
              <h2 className="text-2xl font-bold mt-1">Préstamos Orientados al Éxito</h2>
            </div>
            {onLogout && (
              <button 
                onClick={onLogout}
                className="bg-slate-800/80 hover:bg-rose-900/80 text-slate-200 hover:text-white px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-700 transition-colors shadow-sm"
              >
                Cerrar Sesión
              </button>
            )}
          </div>

          {/* VISTA 1: PANEL PRINCIPAL */}
          {vistaActual === 'panel' && (
            <div className="p-8 space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Empleado / Cliente</p>
                <h3 className="text-2xl font-bold text-slate-800 mt-1">{nombreUsuario}</h3>
                <span className="text-xs text-slate-500 font-mono">ID / Cédula: {cedulaUsuario}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-50 p-5 rounded-xl border border-slate-100">
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Deuda Activa</p>
                  <p className="text-2xl font-black text-slate-900 mt-1">{datosUsuario?.prestamoActivo || "$0"}</p>
                </div>

                <div className="bg-slate-50 p-5 rounded-xl border border-slate-100 flex flex-col justify-between">
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Línea de Crédito</p>
                  <span className={`self-start inline-flex items-center px-3 py-1 rounded-full text-xs font-bold mt-2 ${datosUsuario?.puedeSolicitar ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                    ● {datosUsuario?.estado || "Disponible"}
                  </span>
                </div>
              </div>

              <div className="bg-emerald-50/60 border border-emerald-100 p-4 rounded-xl flex justify-between items-center">
                <div>
                  <p className="text-xs text-emerald-900 font-bold uppercase tracking-wider">Estatus de Pagos</p>
                  <p className="text-base font-semibold text-slate-800 mt-0.5">{datosUsuario?.proximoPago || "Sin pagos pendientes"}</p>
                </div>
                <span className="text-xs text-emerald-600 font-bold font-mono tracking-widest">P.O.E FINTECH</span>
              </div>

              <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {datosUsuario?.puedeSolicitar !== false ? (
                  <button
                    onClick={() => setVistaActual('formulario')}
                    className="w-full bg-emerald-600 text-white font-bold py-4 rounded-xl hover:bg-emerald-700 transition-all active:scale-[0.99] shadow-lg shadow-emerald-600/20 text-center"
                  >
                    Solicitar Crédito con Empeño
                  </button>
                ) : (
                  <div className="w-full bg-slate-100 text-slate-400 font-bold py-4 rounded-xl flex items-center justify-center border border-slate-200 text-center cursor-not-allowed">
                    Solicitud en Proceso 🔒
                  </div>
                )}

                <button
                  onClick={alIrADashboard}
                  className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl hover:bg-slate-800 transition-all active:scale-[0.99] text-center"
                >
                  Historial e Informes Financieros
                </button>
              </div>
            </div>
          )}

          {/* VISTA 2: FORMULARIO DE SOLICITUD */}
          {vistaActual === 'formulario' && (
            <form onSubmit={handleAvanzarContrato} className="p-8 space-y-6 max-h-[72vh] overflow-y-auto custom-scrollbar">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-2xl font-bold text-slate-900">Nueva Solicitud Especial</h3>
                <p className="text-xs text-slate-500 mt-1">Declare los detalles financieros y el artículo físico que respaldará el préstamo.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Cantidad a Solicitar ($)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    step="any"
                    value={montoSolicitado}
                    onChange={(e) => setMontoSolicitado(e.target.value)}
                    placeholder="Ej. 2500"
                    className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-3 text-slate-900 outline-none transition-colors focus:border-emerald-600 font-medium"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Plazo de Devolución</label>
                  <select
                    value={cuotas}
                    onChange={(e) => setCuotas(e.target.value)}
                    className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-3 text-slate-900 outline-none transition-colors focus:border-emerald-600 font-medium"
                  >
                    <option value="6">6 Meses (Corto Plazo)</option>
                    <option value="12">12 Meses (Estándar)</option>
                    <option value="24">24 Meses (Plazo Extendido)</option>
                    <option value="36">36 Meses (Largo Plazo)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Motivo del Préstamo</label>
                <textarea
                  required
                  rows="2"
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                  placeholder="Explique brevemente el destino de los fondos solicitados..."
                  className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-3 text-slate-900 outline-none transition-colors focus:border-emerald-600 resize-none font-medium"
                />
              </div>

              <div className="bg-slate-50/80 p-5 rounded-xl border border-slate-200/60 space-y-4">
                <h4 className="text-sm font-bold text-emerald-800 uppercase tracking-wider border-b border-slate-200/60 pb-1.5">
                  🛡️ Registro de Garantía Física (Prenda)
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600">Objeto / Artículo a Empeñar</label>
                    <input
                      type="text"
                      required
                      value={objetoEmpeño}
                      onChange={(e) => setObjetoEmpeño(e.target.value)}
                      placeholder="Ej. Laptop ASUS ROG Strix"
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 outline-none focus:border-emerald-600 text-sm font-medium"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600">Valor Comercial Estimado ($)</label>
                    <input
                      type="number"
                      required
                      min="1"
                      step="any"
                      value={valorEstimado}
                      onChange={(e) => setValorEstimado(e.target.value)}
                      placeholder="Ej. 1800"
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 outline-none focus:border-emerald-600 text-sm font-medium font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600">Estado de Conservación</label>
                  <div className="grid grid-cols-3 gap-2">
                    {["excelente", "bueno", "regular"].map((estado) => (
                      <button
                        key={estado}
                        type="button"
                        onClick={() => setEstadoObjeto(estado)}
                        className={`py-2 px-3 text-xs font-bold capitalize rounded-lg border transition-all ${
                          estadoObjeto === estado
                            ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                            : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {estado}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-600 block">Fotos de la Garantía</label>
                  <div className="flex items-center justify-center w-full">
                    <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-slate-300 border-dashed rounded-xl cursor-pointer bg-white hover:bg-slate-100/70 transition-colors">
                      <div className="flex flex-col items-center justify-center pt-2 pb-2">
                        <span className="text-xl">📷</span>
                        <p className="text-xs text-slate-500 mt-1 font-medium">Haga clic para subir imágenes</p>
                      </div>
                      <input type="file" multiple accept="image/*" className="hidden" onChange={handleCambioImagenes} />
                    </label>
                  </div>

                  {imagenes.length > 0 && (
                    <div className="grid grid-cols-4 gap-2 pt-2">
                      {imagenes.map((src, index) => (
                        <div key={index} className="relative aspect-square rounded-lg overflow-hidden border border-slate-200 shadow-sm">
                          <img src={src} alt={`Garantía ${index + 1}`} className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Sección de Términos */}
              <div className="flex items-start gap-3 bg-rose-50/50 p-4 rounded-xl border border-rose-100 mt-4">
                <input
                  type="checkbox"
                  id="terminos"
                  checked={aceptaTerminos}
                  onChange={(e) => setAceptaTerminos(e.target.checked)}
                  className="mt-0.5 w-4 h-4 text-emerald-600 bg-white border-slate-300 rounded cursor-pointer accent-emerald-600"
                />
                <label htmlFor="terminos" className="text-xs text-slate-600 leading-relaxed cursor-pointer select-none">
                  He leído y acepto las <span className="font-bold text-emerald-700 hover:underline">Políticas de Financiamiento</span>. Reconozco que el artículo quedará sujeto a retención preventiva corporativa por parte de P.O.E Fintech en caso de impago.
                </label>
              </div>

              {/* Botones de Control con Indicador de Color Visual */}
              <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="submit"
                  disabled={!esFormularioValido}
                  className={`w-full font-bold py-4 rounded-xl transition-all text-center flex items-center justify-center gap-3 shadow-lg ${
                    esFormularioValido 
                    ? "bg-emerald-600 text-white hover:bg-emerald-700 active:scale-[0.99] shadow-emerald-600/20 cursor-pointer" 
                    : "bg-slate-300 text-slate-500 cursor-not-allowed"
                  }`}
                >
                  <span className={`w-2.5 h-2.5 rounded-full shadow-sm ${esFormularioValido ? "bg-emerald-400 animate-pulse" : "bg-rose-500"}`}></span>
                  {esFormularioValido ? "Generar Contrato Legal" : "Campos Incompletos"}
                </button>

                <button type="button" onClick={limpiarFormulario} className="w-full bg-slate-200 text-slate-700 font-bold py-4 rounded-xl hover:bg-slate-300 transition-all active:scale-[0.99]">
                  Regresar al Panel
                </button>
              </div>
            </form>
          )}

          {/* VISTA 3: PANTALLA DE CONTRATO LEGAL PREMIUM */}
          {vistaActual === 'contrato' && (
            <div className="p-8 space-y-6 animate-fadeIn">
              <div className="bg-amber-50/60 p-6 border border-amber-200 rounded-xl font-serif text-sm text-slate-800 shadow-inner max-h-[45vh] overflow-y-auto custom-scrollbar">
                <div className="text-center mb-6 border-b border-amber-900/20 pb-4">
                  <h3 className="text-lg font-bold uppercase tracking-widest text-amber-900">Contrato de Mutuo con Garantía Prendaria</h3>
                  <p className="text-[10px] text-slate-500 font-sans font-semibold mt-1">Ref Documental: POE-FIN-{Math.floor(Math.random() * 90000 + 10000)}</p>
                </div>
                
                <p className="mb-4 text-justify leading-relaxed">
                  Conste por medio del presente documento vinculante, que por una parte la empresa <b>P.O.E Fintech S.A.</b> (en adelante, "El Acreedor") y por la otra el empleado contratado de forma activa, <b>{nombreUsuario}</b> (identificado con el Nº <b>{cedulaUsuario}</b>), celebran este contrato bajo los siguientes términos:
                </p>
                <p className="mb-4 text-justify leading-relaxed">
                  <b>PRIMERA (Monto y Retención):</b> El Acreedor desembolsará la suma exacta de <b>${parseFloat(montoSolicitado || 0).toLocaleString()} USD</b>. El deudor acepta de forma explícita que las cuotas mensuales proporcionales al esquema de <b>{cuotas} meses</b> seleccionadas sean deducidas de manera automatizada de su esquema de compensación base (calculado bajo la tasa estándar corporativa sobre un estimado mensual de <b>${salarioEmpleado.toLocaleString()} USD</b> para el cargo de <b>{puestoEmpleado}</b>).
                </p>
                <p className="mb-4 text-justify leading-relaxed">
                  <b>SEGUNDA (Garantía Ejecutable):</b> En señal de conformidad, el solicitante cede en garantía prendaria mobiliaria el objeto verificado como <b>"{objetoEmpeño}"</b> en estado <b>{estadoObjeto}</b>, con un valor estimado de mercado de <b>${parseFloat(valorEstimado || 0).toLocaleString()} USD</b>. En caso de morosidad prolongada, el bien pasará a disposición de la junta administrativa legal.
                </p>

                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6 font-sans">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase text-slate-500 font-bold tracking-wider">Escriba su Nombre (Firma Digital)</label>
                    <input 
                      type="text" 
                      required
                      placeholder={`Ej. ${nombreUsuario}`} 
                      value={firmaDigital}
                      onChange={(e) => setFirmaDigital(e.target.value)}
                      disabled={loading}
                      className="w-full border-b-2 border-slate-400 bg-transparent py-2 outline-none font-mono text-base text-slate-900 focus:border-emerald-600 transition-colors disabled:opacity-50"
                    />
                  </div>
                  <div className="space-y-2 opacity-60 text-[11px] font-mono text-slate-500 flex flex-col justify-end">
                    <p>● ENDOSO: [PENDIENTE ADMINISTRADOR]</p>
                    <p>● AUDITORÍA: POE SECURE SSL v2.5</p>
                  </div>
                </div>
              </div>

              {/* Botones de acción del Contrato */}
              <div className="grid grid-cols-2 gap-4">
                <button 
                  type="button"
                  onClick={() => setVistaActual('formulario')} 
                  disabled={loading}
                  className="bg-slate-200 text-slate-700 font-bold py-4 rounded-xl hover:bg-slate-300 transition-all active:scale-[0.99] text-center disabled:opacity-50"
                >
                  ← Modificar Datos
                </button>
                <button 
                  type="button"
                  onClick={handleFirmarYEnviar} 
                  disabled={firmaDigital.trim().length < 3 || loading}
                  className="bg-emerald-800 text-white font-bold py-4 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-[0.99] shadow-lg shadow-emerald-800/20 text-center flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <span>⏳ Registrando en Nube...</span>
                  ) : (
                    <span>✍️ Firmar y Enviar Solicitud</span>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Footer Corporativo */}
          <div className="bg-slate-50 px-8 py-4 text-center border-t border-slate-100">
            <p className="text-xs text-slate-400 font-medium">
              Copyright © 2026 POE S.A. Todos los derechos reservados.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Usuario;