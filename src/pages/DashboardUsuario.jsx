import { useState } from "react";
import Navbar from "../components/Navbar";

// ============================================================================
// SUBCOMPONENTE: MODAL VISUALIZADOR DE CONTRATO (SOLO LECTURA)
// ============================================================================
const ModalVerContrato = ({ abierto, onClose, contrato }) => {
  if (!abierto || !contrato) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-white border border-slate-200 rounded-3xl shadow-2xl w-full max-w-4xl overflow-hidden font-sans relative flex flex-col max-h-[92vh]">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-emerald-600 to-slate-900"></div>

        {/* Header Modal */}
        <div className="p-6 pb-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <div>
            <span className="text-[10px] font-bold font-mono bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded uppercase tracking-wider">
              Documento Validado • {contrato.idDoc}
            </span>
            <h3 className="text-xl font-black text-slate-900 mt-1">Copia Certificada de Contrato</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 text-xl font-bold p-2">✕</button>
        </div>

        {/* Cuerpo del Contrato (Estilo Papel Notarial) */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm">
          <div className="bg-amber-50/50 p-6 border border-amber-200/80 rounded-2xl font-serif text-slate-800 shadow-inner relative">
            
            {/* Marca de agua de documento firmado */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03] select-none overflow-hidden">
              <p className="text-emerald-800 font-sans font-black text-7xl rotate-12 uppercase tracking-widest">
                P.O.E FINTECH FIRMADO
              </p>
            </div>

            <div className="text-center mb-6 border-b border-amber-900/10 pb-4">
              <h3 className="text-base font-bold uppercase tracking-widest text-amber-950">
                Contrato de Mutuo con Garantía Prendaria
              </h3>
              <p className="text-[11px] text-slate-500 font-sans font-semibold mt-0.5">
                Antigüedad Laboral: {contrato.antiguedad} • Plazo Obligado: {contrato.cuotas} Cuotas
              </p>
            </div>

            <p className="mb-4 text-justify leading-relaxed">
              Conste por medio del presente documento vinculante, que por una parte la empresa <b>P.O.E Fintech S.A.</b> y por la otra el empleado <b>{contrato.empleado}</b> en su rol de <b>{contrato.puesto}</b>, celebran de mutuo acuerdo el siguiente esquema crediticio:
            </p>
            <p className="mb-4 text-justify leading-relaxed">
              <b>PRIMERA:</b> El Acreedor desembolsará la cantidad total de <b>${contrato.monto.toLocaleString()} USD</b>. El deudor acepta y autoriza de forma expresa que las cuotas proporcionales pactadas sean deducidas automatizadamente de su compensación salarial mensual registrada (Sueldo base de <b>${contrato.salarioMensual.toLocaleString()} USD</b>).
            </p>
            <p className="mb-4 text-justify leading-relaxed">
              <b>SEGUNDA:</b> En respaldo al cumplimiento de la obligación monetaria, el solicitante cede en garantía prendaria el activo de su propiedad: <b>"{contrato.objeto}"</b> (declarado en estado <b>{contrato.estadoObjeto}</b>, con un valor de tasación oficial de <b>${contrato.valorEstimado.toLocaleString()} USD</b>).
            </p>

            {/* Bloque de Firmas Estilo Dashboard Legal */}
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-6 font-sans relative z-10">
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase text-slate-400 font-bold tracking-wider">1. Firma Solicitante</label>
                <div className="w-full border-b-2 border-slate-300 py-1.5 font-mono text-sm font-bold text-slate-800 bg-slate-50/50 px-1">
                  ✍️ {contrato.firmaUsuario || "[PENDIENTE DE FIRMA]"}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase text-slate-400 font-bold tracking-wider">2. Sello Administración</label>
                <div className="w-full border-b-2 border-slate-300 py-1.5 font-mono text-sm font-bold text-slate-800 bg-slate-50/50 px-1">
                  🏢 {contrato.firmaAdmin || "[PENDIENTE DE SELLO]"}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase text-slate-400 font-bold tracking-wider">3. Dictamen Legal</label>
                <div className={`w-full border-b-2 py-1.5 font-mono text-sm font-bold bg-slate-50/50 px-1 ${
                  contrato.estatusLegal === "Aprobado" ? "border-emerald-600 text-emerald-700" :
                  contrato.estatusLegal === "Rechazado" ? "border-rose-500 text-rose-600" : "border-amber-500 text-amber-600"
                }`}>
                  ⚖️ {contrato.firmaLegal || "[PENDIENTE DE DICTAMEN]"}
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Footer Modal */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button 
            onClick={onClose} 
            className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold rounded-xl transition-all"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// COMPONENTE PRINCIPAL: DASHBOARD USUARIO
// ============================================================================
const DashboardUsuario = ({ alRegresar, datosFinanzas = {} }) => {
  const [verContrato, setVerContrato] = useState(false);

  // Desestructuración y asignación de fallbacks de seguridad de las finanzas
  const totalPrestamo = Number(datosFinanzas.totalPrestamo) || 0;
  const totalAbonado = Number(datosFinanzas.totalAbonado) || 0;
  const cuotasPagadas = datosFinanzas.cuotasPagadas || 0;
  const totalCuotas = datosFinanzas.totalCuotas || 0;
  const proximoVencimiento = datosFinanzas.proximoVencimiento || "N/A - Sin Deuda";
  const historial = Array.isArray(datosFinanzas.historial) ? datosFinanzas.historial : [];

  const pendiente = Math.max(totalPrestamo - totalAbonado, 0);
  const porcentajePagado = totalPrestamo > 0 ? (totalAbonado / totalPrestamo) * 100 : 0;

  // Adaptación de los datos del contrato asociados al usuario actual
  const contratoData = {
    idDoc: datosFinanzas.idDoc || "DOC-9921",
    empleado: datosFinanzas.empleado || "Manuel Perez",
    puesto: datosFinanzas.puesto || "Desarrollador Backend",
    antiguedad: datosFinanzas.antiguedad || "2 años",
    monto: totalPrestamo || 1200,
    objeto: datosFinanzas.objeto || "Laptop ASUS ROG Strix G16",
    estadoObjeto: datosFinanzas.estadoObjeto || "excelente",
    valorEstimado: datosFinanzas.valorEstimado || 1800,
    cuotas: totalCuotas || 12,
    salarioMensual: datosFinanzas.salarioMensual || 950,
    firmaUsuario: datosFinanzas.firmaUsuario || "M. Perez",
    firmaAdmin: datosFinanzas.firmaAdmin || "Admin G. Lopez",
    firmaLegal: datosFinanzas.firmaLegal || "Lic. R. Gomez",
    estatusLegal: datosFinanzas.estatusLegal || "Aprobado"
  };

  return (
    <div className="flex flex-col min-h-screen w-full bg-slate-900 font-sans antialiased relative overflow-hidden">
      
      {/* VECTOR DE FONDO */}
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
          <path d="M-200,300 C200,100 400,600 800,250 C1200,-50 1300,400 1800,150 L1800,1200 L-200,1200 Z" fill="none" />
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
        </svg>
      </div>

      <div className="relative z-10 w-full">
        <Navbar />
      </div>

      <div className="flex-1 flex flex-col items-center p-4 md:p-10 z-10 relative w-full">
        <div className="w-full max-w-4xl space-y-6">
          
          {/* Encabezado de Navegación */}
          <div className="flex items-center justify-between text-white mb-2">
            <button 
              onClick={alRegresar}
              className="flex items-center gap-2 text-emerald-400 hover:text-emerald-300 transition-colors font-bold font-mono text-sm"
            >
              ← Regresar al Panel
            </button>
            <h1 className="text-xs font-bold tracking-widest text-slate-400 font-mono">ESTADO DE CUENTA CORPORATIVO</h1>
          </div>

          {/* Tarjeta Principal de Resumen */}
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
            <div className="bg-gradient-to-r from-emerald-700 to-slate-900 p-8 text-white">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div>
                  <p className="text-emerald-300 text-xs font-bold uppercase font-mono">Total del Crédito</p>
                  <p className="text-3xl font-black">${totalPrestamo.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-emerald-400 text-xs font-bold uppercase font-mono">Total Abonado</p>
                  <p className="text-3xl font-black text-emerald-400">${totalAbonado.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-rose-400 text-xs font-bold uppercase font-mono">Saldo Pendiente</p>
                  <p className="text-3xl font-black text-rose-400">${pendiente.toLocaleString()}</p>
                </div>
              </div>

              {/* Progreso de pago */}
              <div className="mt-10 space-y-3">
                <div className="flex justify-between text-sm font-bold font-mono">
                  <span>Progreso de Pago</span>
                  <span className="text-emerald-400">{porcentajePagado.toFixed(1)}% Completado</span>
                </div>
                <div className="relative w-full h-4 bg-slate-900/60 rounded-full overflow-hidden border border-slate-700">
                  <div 
                    style={{ width: `${porcentajePagado}%` }}
                    className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 transition-all duration-1000 shadow-[0_0_15px_rgba(16,185,129,0.5)]"
                  ></div>
                </div>
              </div>
            </div>

            {/* Detalles Adicionales e Historial */}
            <div className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Columna Izquierda: Info Cuotas + Acceso al Contrato */}
              <div className="space-y-4">
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <p className="text-slate-400 text-[10px] font-bold uppercase font-mono">Cuotas Pagadas</p>
                  <p className="text-xl font-bold text-slate-800">{cuotasPagadas} / {totalCuotas}</p>
                </div>
                <div className="bg-emerald-50/60 p-4 rounded-2xl border border-emerald-100">
                  <p className="text-emerald-700 text-[10px] font-bold uppercase font-mono">Próximo Pago</p>
                  <p className="text-xl font-bold text-slate-800">{proximoVencimiento}</p>
                </div>
                
                {/* Botón para visualizar el Contrato Digital */}
                <button
                  onClick={() => setVerContrato(true)}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold uppercase font-mono tracking-wider p-4 rounded-2xl transition-all border border-slate-700 flex items-center justify-center gap-2 shadow-md"
                >
                  ⚖️ Ver Contrato Firmado
                </button>
              </div>

              {/* Columna Derecha: Tabla de Historial */}
              <div className="lg:col-span-2">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-widest font-mono mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                  Registro de Transacciones
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-slate-400 text-xs uppercase border-b border-slate-100 font-bold font-mono">
                        <th className="pb-3">Fecha</th>
                        <th className="pb-3">Monto</th>
                        <th className="pb-3">Método</th>
                        <th className="pb-3 text-right">Estatus</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm">
                      {historial.length > 0 ? (
                        historial.map((pago) => (
                          <tr key={pago.id || pago.fecha} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                            <td className="py-4 font-medium text-slate-600 font-mono text-xs">{pago.fecha}</td>
                            <td className="py-4 font-bold text-slate-900">${Number(pago.monto).toLocaleString()}</td>
                            <td className="py-4 text-slate-500 text-xs font-mono">{pago.metodo || "Transferencia"}</td>
                            <td className="py-4 text-right">
                              <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                                EXITOSO
                              </span>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="4" className="py-8 text-center text-slate-400 font-medium font-mono text-xs">
                            Aún no hay transacciones registradas para esta cuenta.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          </div>

          <footer className="text-center">
            <p className="text-slate-500 text-[10px] font-mono uppercase tracking-widest">
              Sistema de Auditoría P.O.E FinTech v2.4 - Conexión Segura SSL
            </p>
          </footer>
        </div>
      </div>

      {/* RENDERIZADO DEL MODAL */}
      <ModalVerContrato 
        abierto={verContrato} 
        onClose={() => setVerContrato(false)} 
        contrato={contratoData} 
      />
    </div>
  );
};

export default DashboardUsuario;