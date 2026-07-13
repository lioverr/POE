import { useState, useMemo } from "react";
import Navbar from "../components/Navbar";

// ============================================================================
// DATOS INICIALES ESTÁTICOS
// ============================================================================
const CONTRATOS_INICIALES = [
  {
    idDoc: "DOC-9921",
    empleado: "Manuel Perez",
    puesto: "Desarrollador Backend",
    antiguedad: "2 años",
    fechaFirmaUsuario: "10/01/2026",
    monto: 1200,
    estatusLegal: "Aprobado",
    firmaUsuario: "M. Perez",
    firmaAdmin: "Admin G. Lopez",
    firmaLegal: "Lic. R. Gomez",
    objeto: "Laptop ASUS ROG Strix G16",
    estadoObjeto: "excelente",
    valorEstimado: 1800,
    cuotas: 12,
    salarioMensual: 950,
    matrizLegal: {
      tiempo: { estado: "Aprobado", nota: "Antigüedad óptima para el plazo de 12 cuotas." },
      prenda: { estado: "Aprobado", nota: "Valor de tasación ($1800) cubre sobradamente el préstamo." },
      sueldo: { estado: "Aprobado", nota: "Cuota estimada ($100/mes) representa solo el 10.5% de su sueldo." }
    }
  },
  {
    idDoc: "DOC-9922",
    empleado: "Pedro Sanchez",
    puesto: "Desarrollador Frontend",
    antiguedad: "1 año",
    fechaFirmaUsuario: "14/04/2026",
    monto: 450,
    estatusLegal: "Pendiente Revisión",
    firmaUsuario: "P. Sanchez",
    firmaAdmin: "Admin G. Lopez",
    firmaLegal: null,
    objeto: "Monitor Ultrawide LG 34''",
    estadoObjeto: "bueno",
    valorEstimado: 450,
    cuotas: 6,
    salarioMensual: 850,
    matrizLegal: {
      tiempo: { estado: "Aprobado", nota: "Cumple con el año mínimo requerido para el plazo solicitado." },
      prenda: { estado: "Aprobado", nota: "Tasación equitativa al monto (1:1). Estado físico verificado." },
      sueldo: { estado: "Aprobado", nota: "Margen salarial holgado para asumir cuota de $75/mes." }
    }
  },
  {
    idDoc: "DOC-9925",
    empleado: "Carlos Mendoza",
    puesto: "Analista de QA",
    antiguedad: "4 meses",
    fechaFirmaUsuario: "10/07/2026",
    monto: 350,
    estatusLegal: "Rechazado",
    firmaUsuario: "C. Mendoza",
    firmaAdmin: null,
    firmaLegal: "RECHAZADO",
    objeto: "iPhone 11 64GB",
    estadoObjeto: "regular",
    valorEstimado: 250,
    cuotas: 6,
    salarioMensual: 600,
    matrizLegal: {
      tiempo: { estado: "Rechazado", nota: "Antigüedad de 4 meses es insuficiente (mínimo 6 meses requeridos)." },
      prenda: { estado: "Rechazado", nota: "Tasación ($250) es menor al préstamo solicitado ($350)." },
      sueldo: { estado: "Aprobado", nota: "El sueldo ($600) sí soportaría la cuota de $58/mes." }
    }
  },
  {
    idDoc: "DOC-9927",
    empleado: "Sofía Castro",
    puesto: "Asistente de Marketing",
    antiguedad: "1.5 años",
    fechaFirmaUsuario: "11/07/2026",
    monto: 300,
    estatusLegal: "Rechazado",
    firmaUsuario: "S. Castro",
    firmaAdmin: null,
    firmaLegal: "RECHAZADO",
    objeto: "Smart TV Samsung 55'' 4K",
    estadoObjeto: "excelente",
    valorEstimado: 500,
    cuotas: 2,
    salarioMensual: 400,
    matrizLegal: {
      tiempo: { estado: "Aprobado", nota: "Antigüedad de 1.5 años cumple el estándar." },
      prenda: { estado: "Aprobado", nota: "El TV tasado en $500 respalda el préstamo de $300." },
      sueldo: { estado: "Rechazado", nota: "La cuota ($150/mes) excede el margen permitido del sueldo neto ($400)." }
    }
  }
];

// ============================================================================
// SUBCOMPONENTES UI (Para mantener el componente principal limpio)
// ============================================================================

const BackgroundVector = () => (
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
);

const BadgeEstado = ({ estado, enTabla = false }) => {
  const config = {
    Aprobado: { bg: "bg-emerald-50", text: "text-emerald-800", border: "border-emerald-200", dot: "bg-emerald-500", icon: "✓" },
    "Pendiente Revisión": { bg: "bg-amber-50", text: "text-amber-800", border: "border-amber-200", dot: "bg-amber-500", icon: "⌛" },
    Rechazado: { bg: "bg-rose-50", text: "text-rose-800", border: "border-rose-200", dot: "bg-rose-500", icon: "✕" }
  }[estado] || { bg: "bg-slate-50", text: "text-slate-600", border: "border-slate-200", dot: "bg-slate-400", icon: "•" };

  if (enTabla) {
    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${config.bg} ${config.text} ${config.border}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`}></span>
        {estado}
      </span>
    );
  }

  return (
    <span className={`font-bold text-[10px] px-2 py-0.5 rounded-md ${config.bg} ${config.text}`}>
      {config.icon} {estado}
    </span>
  );
};

const FactorRiesgo = ({ titulo, icono, datos }) => {
  const esRechazado = datos.estado === 'Rechazado';
  return (
    <div className={`p-3 rounded-xl border ${esRechazado ? 'bg-rose-950/40 border-rose-800/60' : 'bg-slate-800/80 border-slate-700'}`}>
      <div className="flex justify-between items-center mb-1.5">
        <span className="text-xs font-bold text-slate-200 flex items-center gap-1">{icono} {titulo}</span>
        <BadgeEstado estado={datos.estado} />
      </div>
      <p className="text-[11px] text-slate-300 leading-relaxed font-sans">{datos.nota}</p>
    </div>
  );
};

const ModalAuditoria = ({ contrato, onClose, onProcesar }) => {
  const [firmaInput, setFirmaInput] = useState("");

  if (!contrato) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-white border border-slate-200 rounded-3xl shadow-2xl w-full max-w-4xl overflow-hidden font-sans relative flex flex-col max-h-[92vh]">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-emerald-600 to-slate-900"></div>

        {/* Header Modal */}
        <div className="p-6 pb-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <div>
            <span className="text-[10px] font-bold font-mono bg-slate-200 text-slate-700 px-2 py-0.5 rounded uppercase tracking-wider">
              Expediente {contrato.idDoc}
            </span>
            <h3 className="text-xl font-black text-slate-900 mt-1">Auditoría Legal de Contrato Prendario</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 text-xl font-bold p-2">✕</button>
        </div>

        {/* Body Modal */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 custom-scrollbar text-sm">
          {/* Matriz de Riesgos */}
          {contrato.matrizLegal && (
            <div className="bg-slate-900 text-white p-5 rounded-2xl shadow-md border border-slate-800">
              <div className="flex justify-between items-center mb-3 border-b border-slate-800 pb-2">
                <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-1.5 font-mono">
                  <span>🛡️</span> Matriz de Riesgo Paramétrica (Evaluación Previa)
                </h4>
                <span className="text-xs text-slate-400 font-mono">Sueldo Base: ${contrato.salarioMensual}/mes</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <FactorRiesgo titulo="Factor Tiempo" icono="⏱️" datos={contrato.matrizLegal.tiempo} />
                <FactorRiesgo titulo="Factor Prenda" icono="📦" datos={contrato.matrizLegal.prenda} />
                <FactorRiesgo titulo="Factor Sueldo" icono="💰" datos={contrato.matrizLegal.sueldo} />
              </div>
            </div>
          )}

          {/* Documento de Contrato */}
          <div className="bg-amber-50/50 p-6 border border-amber-200/80 rounded-2xl font-serif text-sm text-slate-800 shadow-inner">
            <div className="text-center mb-6 border-b border-amber-900/10 pb-4">
              <h3 className="text-base font-bold uppercase tracking-widest text-amber-950">
                Contrato de Mutuo con Garantía Prendaria
              </h3>
              <p className="text-[11px] text-slate-500 font-sans font-semibold mt-0.5">
                Antigüedad: {contrato.antiguedad || "N/A"} • Plazo: {contrato.cuotas} Cuotas
              </p>
            </div>

            <p className="mb-4 text-justify leading-relaxed">
              Conste por medio del presente documento vinculante, que por una parte la empresa <b>P.O.E Fintech S.A.</b> y por la otra el empleado <b>{contrato.empleado}</b> {contrato.puesto && `(${contrato.puesto})`}, celebran este contrato:
            </p>
            <p className="mb-4 text-justify leading-relaxed">
              <b>PRIMERA:</b> El Acreedor desembolsará <b>${contrato.monto} USD</b>. El deudor acepta que las cuotas proporcionales a <b>{contrato.cuotas} meses</b> sean deducidas automatizadamente de su compensación (salario neto de <b>${contrato.salarioMensual} USD</b>).
            </p>
            <p className="mb-4 text-justify leading-relaxed">
              <b>SEGUNDA:</b> El solicitante cede en garantía prendaria <b>"{contrato.objeto}"</b> (estado: <b>{contrato.estadoObjeto}</b>, valor tasado: <b>${contrato.valorEstimado} USD</b>).
            </p>

            {/* Firmas */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-6 font-sans">
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase text-slate-400 font-bold tracking-wider">1. Firma Solicitante</label>
                <div className="w-full border-b-2 border-slate-300 py-1.5 font-mono text-sm font-bold text-slate-800">
                  {contrato.firmaUsuario || "[PENDIENTE]"}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase text-slate-400 font-bold tracking-wider">2. Sello Admin</label>
                <div className="w-full border-b-2 border-slate-300 py-1.5 font-mono text-sm font-bold text-slate-800">
                  {contrato.firmaAdmin || "[PENDIENTE]"}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase text-slate-400 font-bold tracking-wider">3. Dictamen Legal</label>
                {contrato.estatusLegal === "Pendiente Revisión" ? (
                  <input
                    type="text"
                    value={firmaInput}
                    onChange={(e) => setFirmaInput(e.target.value)}
                    placeholder="Escriba firma legal..."
                    className="w-full border-b-2 border-emerald-500 bg-emerald-100/60 py-1.5 px-2 font-mono text-sm text-emerald-950 font-bold outline-none focus:border-emerald-700 placeholder:text-emerald-800/40"
                  />
                ) : (
                  <div className={`w-full border-b-2 py-1.5 font-mono text-sm font-bold ${
                    contrato.estatusLegal === "Aprobado" ? "border-emerald-600 text-emerald-700" :
                    contrato.estatusLegal === "Rechazado" ? "border-rose-500 text-rose-600" : "border-slate-300 text-slate-400"
                  }`}>
                    {contrato.firmaLegal || "[PENDIENTE]"}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Modal */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
          <button onClick={onClose} className="px-5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-800 text-sm font-bold rounded-xl transition-all">
            ← Regresar
          </button>
          
          {contrato.estatusLegal === "Pendiente Revisión" && (
            <div className="flex gap-3">
              <button 
                onClick={() => onProcesar(contrato.idDoc, "Rechazado", "RECHAZADO")}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold rounded-xl shadow-md transition-all"
              >
                ✕ Rechazar
              </button>
              <button 
                onClick={() => onProcesar(contrato.idDoc, "Aprobado", firmaInput)}
                disabled={!firmaInput.trim()}
                className={`px-6 py-2.5 text-sm font-bold rounded-xl shadow-md flex items-center gap-1.5 transition-all ${
                  firmaInput.trim() ? "bg-emerald-600 hover:bg-emerald-700 text-white" : "bg-slate-300 text-slate-500 cursor-not-allowed"
                }`}
              >
                ✍️ Aprobar
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================
const DashboardLegal = ({ alCerrarSesion }) => {
  const [contratos, setContratos] = useState(CONTRATOS_INICIALES);
  const [contratoActivo, setContratoActivo] = useState(null);
  const [filtros, setFiltros] = useState({ estado: "Todos", orden: "fechaDesc" });

  const procesarContrato = (idDoc, nuevoEstado, firmaIngresada) => {
    setContratos((prev) => prev.map(c => 
      c.idDoc === idDoc ? { ...c, estatusLegal: nuevoEstado, firmaLegal: firmaIngresada } : c
    ));
    setContratoActivo(null);
  };

  const contratosProcesados = useMemo(() => {
    const parseFecha = (str) => {
      const [d, m, y] = str.split("/");
      return new Date(y, m - 1, d).getTime();
    };

    let result = [...contratos];
    if (filtros.estado !== "Todos") {
      result = result.filter(c => c.estatusLegal === filtros.estado);
    }

    return result.sort((a, b) => {
      switch (filtros.orden) {
        case "fechaDesc": return parseFecha(b.fechaFirmaUsuario) - parseFecha(a.fechaFirmaUsuario);
        case "fechaAsc": return parseFecha(a.fechaFirmaUsuario) - parseFecha(b.fechaFirmaUsuario);
        case "montoDesc": return b.monto - a.monto;
        case "montoAsc": return a.monto - b.monto;
        case "estado": return a.estatusLegal.localeCompare(b.estatusLegal);
        default: return 0;
      }
    });
  }, [contratos, filtros]);

  return (
    <div className="flex flex-col min-h-screen w-full bg-slate-900 font-sans antialiased relative overflow-hidden">
      <BackgroundVector />

      <div className="relative z-50 w-full">
        <Navbar alCerrarSesion={alCerrarSesion} />
      </div>

      <div className="flex-1 flex flex-col items-center p-6 md:p-10 w-full relative z-10">
        <div className="w-full max-w-6xl space-y-6">
          
          {/* Encabezado */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-800 pb-5 gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shadow-[0_0_8px_rgba(245,158,11,0.8)]"></span>
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest font-mono">P.O.E Departamento Legal</span>
              </div>
              <h1 className="text-3xl font-black tracking-tight text-white mt-1">Auditoría de Contratos & Medición</h1>
            </div>
            <button onClick={alCerrarSesion} className="bg-slate-900 text-white hover:bg-slate-800 border border-slate-700 px-4 py-2.5 rounded-xl font-bold transition-all text-sm shadow-lg">
              Cerrar Sesión Legal
            </button>
          </div>

          {/* Filtros */}
          <div className="flex flex-col sm:flex-row gap-4 bg-slate-800/50 p-4 rounded-xl border border-slate-700 backdrop-blur-sm">
            <div className="flex-1 flex items-center gap-3">
              <label className="text-sm font-bold text-slate-300">Estado Legal:</label>
              <select
                value={filtros.estado}
                onChange={(e) => setFiltros(prev => ({ ...prev, estado: e.target.value }))}
                className="bg-slate-900 border border-slate-600 text-slate-200 text-sm rounded-lg px-3 py-2 outline-none focus:border-emerald-500 transition-colors w-full sm:w-auto font-medium"
              >
                <option value="Todos">Todos los Documentos</option>
                <option value="Aprobado">Aprobados</option>
                <option value="Pendiente Revisión">Pendientes</option>
                <option value="Rechazado">Rechazados</option>
              </select>
            </div>
            <div className="flex-1 flex items-center gap-3">
              <label className="text-sm font-bold text-slate-300">Ordenar por:</label>
              <select
                value={filtros.orden}
                onChange={(e) => setFiltros(prev => ({ ...prev, orden: e.target.value }))}
                className="bg-slate-900 border border-slate-600 text-slate-200 text-sm rounded-lg px-3 py-2 outline-none focus:border-emerald-500 transition-colors w-full sm:w-auto font-medium"
              >
                <option value="fechaDesc">Fecha (Nuevos)</option>
                <option value="fechaAsc">Fecha (Antiguos)</option>
                <option value="montoDesc">Monto (Mayor)</option>
                <option value="montoAsc">Monto (Menor)</option>
                <option value="estado">Estatus Legal</option>
              </select>
            </div>
          </div>

          {/* Tabla */}
          <div className="bg-white rounded-2xl overflow-hidden shadow-2xl border border-slate-200">
            <div className="bg-gradient-to-r from-emerald-700 to-slate-900 p-5 text-white flex justify-between items-center">
              <div>
                <h2 className="text-lg font-bold">Listado de Expedientes</h2>
                <p className="text-xs text-emerald-300 font-medium font-mono">Criterios: Antigüedad, Prenda e Ingresos</p>
              </div>
              <span className="bg-emerald-900/50 text-emerald-100 text-xs font-bold px-3 py-1 rounded-full border border-emerald-500/30">
                {contratosProcesados.length} Registros
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-xs uppercase text-slate-500 font-bold border-b border-slate-200">
                    <th className="p-4 font-mono">ID / Empleado</th>
                    <th className="p-4">Garantía Prendaria</th>
                    <th className="p-4">Fecha</th>
                    <th className="p-4 text-right">Monto</th>
                    <th className="p-4">Estatus</th>
                    <th className="p-4 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {contratosProcesados.length === 0 ? (
                    <tr><td colSpan="6" className="p-8 text-center text-slate-400">Sin coincidencias.</td></tr>
                  ) : (
                    contratosProcesados.map((c) => (
                      <tr key={c.idDoc} className={`hover:bg-slate-50 ${c.estatusLegal === 'Rechazado' ? 'bg-rose-50/20' : ''}`}>
                        <td className="p-4">
                          <p className="font-bold text-slate-800 text-sm">{c.empleado}</p>
                          <p className="font-mono text-xs text-slate-400 font-semibold">{c.idDoc}</p>
                        </td>
                        <td className="p-4">
                          <p className="text-sm font-semibold text-slate-700">{c.objeto}</p>
                          <p className="text-xs text-emerald-600 font-medium">Tasado: ${c.valorEstimado}</p>
                        </td>
                        <td className="p-4 text-sm text-slate-600">{c.fechaFirmaUsuario}</td>
                        <td className="p-4 text-right font-bold text-emerald-600 text-base">${c.monto.toLocaleString()}</td>
                        <td className="p-4">
                          <BadgeEstado estado={c.estatusLegal} enTabla={true} />
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => setContratoActivo(c)}
                            className="text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 px-4 py-2 rounded-xl transition-all"
                          >
                            ⚖️ Revisar
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <ModalAuditoria 
        contrato={contratoActivo} 
        onClose={() => setContratoActivo(null)} 
        onProcesar={procesarContrato} 
      />
    </div>
  );
};

export default DashboardLegal;