import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";
import Navbar from "../components/Navbar";

const Usuario = ({ alIrADashboard, datosUsuario, alProcesarSolicitud, onLogout }) => {
  const [vistaActual, setVistaActual] = useState('panel');
  const [loading, setLoading] = useState(false);

  // Estados del formulario
  const [montoSolicitado, setMontoSolicitado] = useState("");
  const [cuotas, setCuotas] = useState("12");
  const [motivo, setMotivo] = useState("");
  const [objetoEmpeño, setObjetoEmpeño] = useState("");
  const [estadoObjeto, setEstadoObjeto] = useState("excelente");
  const [valorEstimado, setValorEstimado] = useState("");
  
  // Estados para las imágenes (Vista previa y Archivos Reales)
  const [imagenes, setImagenes] = useState([]);
  const [archivosImagen, setArchivosImagen] = useState([]);
  
  const [aceptaTerminos, setAceptaTerminos] = useState(false);
  const [firmaDigital, setFirmaDigital] = useState("");

  // Datos laborales del usuario
  const puestoEmpleado = datosUsuario?.cargo_empleado || datosUsuario?.puesto || "Analista de Sistemas";
  const salarioEmpleado = parseFloat(datosUsuario?.salario || 1250.00);
  const nombreUsuario = datosUsuario?.nombre_completo || datosUsuario?.nombre || "Colaborador POE";
  const cedulaUsuario = datosUsuario?.cedula || datosUsuario?.codigoCliente || "V-00000000";

  // ================= LÓGICA DE VALIDACIÓN =================
  const esMontoValido = montoSolicitado !== "" && Number(montoSolicitado) > 0;
  const esMotivoValido = motivo.trim().length >= 4;
  const esObjetoValido = objetoEmpeño.trim().length >= 2;
  const esValorValido = valorEstimado !== "" && Number(valorEstimado) > 0;
  const esFormularioValido = esMontoValido && esMotivoValido && esObjetoValido && esValorValido && aceptaTerminos;

  const getTextoBotonValidacion = () => {
    if (!esMontoValido) return "Falta: Ingresar Monto a Solicitar";
    if (!esMotivoValido) return "Falta: Motivo (Mínimo 4 letras)";
    if (!esObjetoValido) return "Falta: Nombre del Objeto (Mín. 2 letras)";
    if (!esValorValido) return "Falta: Valor Estimado del Objeto";
    if (!aceptaTerminos) return "Falta: Aceptar los Términos";
    return "Generar Contrato Legal";
  };

  const limpiarFormulario = () => {
    imagenes.forEach((url) => URL.revokeObjectURL(url));
    setImagenes([]);
    setArchivosImagen([]);
    setMontoSolicitado("");
    setMotivo("");
    setObjetoEmpeño("");
    setValorEstimado("");
    setAceptaTerminos(false);
    setFirmaDigital("");
    setVistaActual('panel');
  };

  useEffect(() => {
    return () => {
      imagenes.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [imagenes]);

  const handleCambioImagenes = (e) => {
    if (e.target.files) {
      const archivos = Array.from(e.target.files);
      
      const urlsPrevisualizacion = archivos.map((archivo) =>
        URL.createObjectURL(archivo)
      );
      setImagenes((prev) => [...prev, ...urlsPrevisualizacion]);
      setArchivosImagen((prev) => [...prev, ...archivos]);
    }
  };

  const handleAvanzarContrato = (e) => {
    e.preventDefault();
    if (esFormularioValido) {
      setVistaActual('contrato');
    }
  };

  // ================= ENVÍO A SUPABASE (RELACIONAL + STORAGE) =================
  const handleFirmarYEnviar = async () => {
    if (!firmaDigital || firmaDigital.trim().length < 3) {
      alert("Por favor, escribe tu nombre completo como firma digital.");
      return;
    }

    setLoading(true);

    try {
      // 1. SUBIR IMAGEN A STORAGE (Si hay imágenes)
      let urlImagenFinal = null;
      
      if (archivosImagen.length > 0) {
        // Tomamos la primera imagen para guardarla en la columna foto_objeto_url
        const archivo = archivosImagen[0];
        const fileExt = archivo.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
        const filePath = `garantias/${fileName}`; 

        // Asegúrate de tener un bucket público llamado 'archivos_poe' en tu Supabase
        const { error: uploadError } = await supabase.storage
          .from('archivos_poe') 
          .upload(filePath, archivo);

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from('archivos_poe')
          .getPublicUrl(filePath);

        urlImagenFinal = publicUrlData.publicUrl;
      }

      // 2. INSERTAR EN TABLA MAESTRA (poe_prestamos)
      const { data: prestamoInsertado, error: errorPrestamo } = await supabase
        .from("poe_prestamos")
        .insert([{
          id_empleado: datosUsuario?.id || datosUsuario?.id_empleado, 
          cantidad_a_recibir: parseFloat(montoSolicitado),
          justificacion: motivo.trim(),
          estado: "Pendiente"
        }])
        .select("id_pres")
        .single();

      if (errorPrestamo) throw errorPrestamo;

      // 3. INSERTAR EN TABLA HIJA (poe_bienes_garantia)
      if (prestamoInsertado && prestamoInsertado.id_pres) {
        const { error: errorGarantia } = await supabase
          .from("poe_bienes_garantia")
          .insert([{
            id_pres: prestamoInsertado.id_pres,
            nombre_objeto: objetoEmpeño.trim(),
            estado_objeto: estadoObjeto,
            valor_objeto: parseFloat(valorEstimado),
            foto_objeto_url: urlImagenFinal // URL guardada exactamente como en tu diagrama
          }]);

        if (errorGarantia) throw errorGarantia;
      }

      console.log("✅ ¡Registro relacional e imagen guardados exitosamente!");

      if (alProcesarSolicitud) {
        alProcesarSolicitud({
          monto: parseFloat(montoSolicitado),
          cuotas: parseInt(cuotas, 10),
          puesto: puestoEmpleado,
          garantia: {
            objeto: objetoEmpeño.trim(),
            valor: parseFloat(valorEstimado),
            estado: estadoObjeto,
            fotoUrl: urlImagenFinal
          }
        });
      }

      alert(`¡Contrato firmado con éxito!\nLa solicitud por $${parseFloat(montoSolicitado).toLocaleString()} ha sido enviada a auditoría.`);
      limpiarFormulario();

    } catch (error) {
      console.error("❌ Error de inserción en Supabase:", error);
      alert(`Ocurrió un error al intentar conectar con la base de datos:\n${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen w-full bg-slate-900 font-sans antialiased relative overflow-hidden">
      {/* Fondo Vectorial */}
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
        </svg>
      </div>

      <Navbar />

      <div className="flex-1 flex items-center justify-center p-4 sm:p-6 md:p-10 z-10">
        <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden transition-all duration-300">
          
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
                  <span className={`self-start inline-flex items-center px-3 py-1 rounded-full text-xs font-bold mt-2 ${datosUsuario?.puedeSolicitar !== false ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                    ● {datosUsuario?.estado || "Disponible"}
                  </span>
                </div>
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
                  Historial Financiero
                </button>
              </div>
            </div>
          )}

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
                    required min="1" step="any"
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
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Motivo del Préstamo</label>
                <textarea
                  required rows="2"
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                  placeholder="Explique brevemente el destino de los fondos..."
                  className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-3 text-slate-900 outline-none transition-colors focus:border-emerald-600 resize-none font-medium"
                />
              </div>

              <div className="bg-slate-50/80 p-5 rounded-xl border border-slate-200/60 space-y-4">
                <h4 className="text-sm font-bold text-emerald-800 uppercase tracking-wider border-b border-slate-200/60 pb-1.5">
                  🛡️ Registro de Garantía Física (Prenda)
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600">Objeto a Empeñar</label>
                    <input
                      type="text" required
                      value={objetoEmpeño}
                      onChange={(e) => setObjetoEmpeño(e.target.value)}
                      placeholder="Ej. Consola PS5"
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 outline-none focus:border-emerald-600 text-sm font-medium"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600">Valor Estimado ($)</label>
                    <input
                      type="number" required min="1" step="any"
                      value={valorEstimado}
                      onChange={(e) => setValorEstimado(e.target.value)}
                      placeholder="Ej. 500"
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 outline-none focus:border-emerald-600 text-sm font-medium font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600">Estado de Conservación</label>
                  <div className="grid grid-cols-3 gap-2">
                    {["excelente", "bueno", "regular"].map((estado) => (
                      <button
                        key={estado} type="button"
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

                {/* VISOR Y CARGA DE FOTOGRAFÍAS */}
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

              <div className="flex items-start gap-3 bg-rose-50/50 p-4 rounded-xl border border-rose-100 mt-4">
                <input
                  type="checkbox" id="terminos"
                  checked={aceptaTerminos}
                  onChange={(e) => setAceptaTerminos(e.target.checked)}
                  className="mt-0.5 w-4 h-4 text-emerald-600 bg-white border-slate-300 rounded cursor-pointer accent-emerald-600"
                />
                <label htmlFor="terminos" className="text-xs text-slate-600 leading-relaxed cursor-pointer select-none">
                  He leído y acepto las <span className="font-bold text-emerald-700 hover:underline">Políticas de Financiamiento</span>. Reconozco que el artículo quedará sujeto a retención preventiva.
                </label>
              </div>

              {/* BOTÓN VALIDADO */}
              <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="submit"
                  disabled={!esFormularioValido}
                  className={`w-full font-bold py-4 rounded-xl transition-all text-center flex items-center justify-center gap-3 shadow-lg text-sm ${
                    esFormularioValido 
                    ? "bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-600/20 cursor-pointer" 
                    : "bg-slate-200 text-rose-600 cursor-not-allowed border border-rose-100"
                  }`}
                >
                  {esFormularioValido && <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-sm"></span>}
                  {getTextoBotonValidacion()}
                </button>

                <button type="button" onClick={limpiarFormulario} className="w-full bg-slate-100 text-slate-700 font-bold py-4 rounded-xl hover:bg-slate-200 transition-all text-sm">
                  Cancelar
                </button>
              </div>
            </form>
          )}

          {vistaActual === 'contrato' && (
            <div className="p-8 space-y-6 animate-fadeIn">
              <div className="bg-amber-50/60 p-6 border border-amber-200 rounded-xl font-serif text-sm text-slate-800 shadow-inner max-h-[45vh] overflow-y-auto custom-scrollbar">
                <div className="text-center mb-6 border-b border-amber-900/20 pb-4">
                  <h3 className="text-lg font-bold uppercase tracking-widest text-amber-900">Contrato de Mutuo con Garantía Prendaria</h3>
                </div>
                
                <p className="mb-4 text-justify leading-relaxed">
                  Conste por medio del presente documento vinculante, que por una parte la empresa <b>P.O.E Fintech S.A.</b> (en adelante, "El Acreedor") y por la otra el empleado <b>{nombreUsuario}</b> (Nº <b>{cedulaUsuario}</b>), celebran este contrato.
                </p>
                <p className="mb-4 text-justify leading-relaxed">
                  <b>PRIMERA:</b> El Acreedor desembolsará <b>${parseFloat(montoSolicitado || 0).toLocaleString()} USD</b>. El deudor acepta que las cuotas a <b>{cuotas} meses</b> sean deducidas de su salario.
                </p>
                <p className="mb-4 text-justify leading-relaxed">
                  <b>SEGUNDA:</b> El solicitante cede en garantía prendaria el objeto verificado como <b>"{objetoEmpeño}"</b> en estado <b>{estadoObjeto}</b>, con un valor estimado de <b>${parseFloat(valorEstimado || 0).toLocaleString()} USD</b>.
                </p>

                <div className="mt-8 font-sans">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase text-slate-500 font-bold tracking-wider">Escriba su Nombre (Firma Digital)</label>
                    <input 
                      type="text" required
                      placeholder={`Ej. ${nombreUsuario}`} 
                      value={firmaDigital}
                      onChange={(e) => setFirmaDigital(e.target.value)}
                      disabled={loading}
                      className="w-full border-b-2 border-slate-400 bg-transparent py-2 outline-none font-mono text-base text-slate-900 focus:border-emerald-600 transition-colors"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button 
                  type="button"
                  onClick={() => setVistaActual('formulario')} 
                  disabled={loading}
                  className="bg-slate-200 text-slate-700 font-bold py-4 rounded-xl hover:bg-slate-300 transition-all text-sm"
                >
                  ← Atrás
                </button>
                <button 
                  type="button"
                  onClick={handleFirmarYEnviar} 
                  disabled={firmaDigital.trim().length < 3 || loading}
                  className="bg-emerald-800 text-white font-bold py-4 rounded-xl disabled:opacity-40 transition-all text-sm flex items-center justify-center gap-2"
                >
                  {loading ? "⏳ Guardando..." : "✍️ Firmar Contrato"}
                </button>
              </div>
            </div>
          )}

          <div className="bg-slate-50 px-8 py-4 text-center border-t border-slate-100">
            <p className="text-xs text-slate-400 font-medium">Copyright © 2026 POE S.A.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Usuario;