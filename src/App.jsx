import { useState } from 'react';
import './App.css';
import './index.css';
// CORRECCIÓN: Importación con S mayúscula para evitar errores en Linux/Sistemas Case-Sensitive
import LoginSplit from './pages/LoginSplit';
import Usuario from './pages/Usuario'; 
import DashboardUsuario from "./pages/DashboardUsuario";
import DashboardAdmin from "./pages/DashboardAdmin";
import DashboardLegal from "./pages/DashboardLegal";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [rol, setRol] = useState(null); 
  const [vista, setVista] = useState("usuario"); 

  const [datosUsuario, setDatosUsuario] = useState({
    nombre_completo: "Usuario POE", 
    cedula: "V-00000000",
    cargo_empleado: "Analista de Sistemas",
    salario: 1250,
    anos_trabajados: 1,
    prestamoActivo: "$0",
    estado: "Disponible",
    proximoPago: "Sin deudas",
    puedeSolicitar: true
  });

  const [datosFinanzas, setDatosFinanzas] = useState({
    totalPrestamo: 0,
    totalAbonado: 0,
    cuotasPagadas: 0,
    totalCuotas: 0,
    proximoVencimiento: "N/A",
    historial: [] 
  });

  const [historialEmpleados, setHistorialEmpleados] = useState([
    {
      id: "EMP-001",
      nombre: "Pedrito Gamer",
      objeto: "Laptop ASUS ROG Strix",
      valorEstimado: 1800,
      montoPrestado: 1200,
      cuotasTotales: 12,
      cuotasPagadas: 8,
      estado: "Al día",
      fechaSolicitud: "10/01/2026",
      departamento: "Desarrollo",
      telefono: "+58 412-1234567",
      estadoContrato: "Vigente"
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
      fechaSolicitud: "05/11/2025",
      departamento: "Recursos Humanos",
      telefono: "+58 424-7654321",
      estadoContrato: "Cancelado"
    }
  ]);

  const handleCerrarSesion = () => {
    setIsLoggedIn(false);
    setRol(null);
    setVista("usuario");
  };

  const handleProcesarSolicitud = (datosSolicitud) => {
    // 🛡️ COMPATIBILIDAD TOTAL: Leemos tanto el formato de Usuario.jsx nuevo como el antiguo
    const monto = parseFloat(datosSolicitud.monto || datosSolicitud.montoSolicitado || 0);
    const cuotas = parseInt(datosSolicitud.cuotas || 1, 10);
    const objeto = datosSolicitud.garantia?.objeto || datosSolicitud.objetoEmpeño || "Bien en garantía";
    const valorEst = parseFloat(datosSolicitud.garantia?.valor || datosSolicitud.valorEstimado || 0);

    setDatosUsuario(prev => ({
      ...prev,
      prestamoActivo: `$${monto.toLocaleString()}`,
      estado: "En proceso de validación",
      puedeSolicitar: false, 
      proximoPago: "Por definir (Revisión Legal)"
    }));

    setDatosFinanzas(prev => ({
      ...prev,
      totalPrestamo: monto,
      totalAbonado: 0,
      cuotasPagadas: 0,
      totalCuotas: cuotas,
      proximoVencimiento: "Pendiente de aprobación",
      historial: [] 
    }));

    const nuevaSolicitudLegal = {
      id: datosUsuario.cedula || datosUsuario.codigoCliente || datosUsuario.id || "EMP-NUEVO", 
      nombre: datosUsuario.nombre_completo || datosUsuario.nombre || "Colaborador P.O.E.",     
      objeto: objeto,
      valorEstimado: valorEst,
      montoPrestado: monto,
      cuotasTotales: cuotas,
      cuotasPagadas: 0,
      estado: "Pendiente",
      fechaSolicitud: new Date().toLocaleDateString('es-VE'),
      departamento: datosSolicitud.puesto || datosUsuario.cargo_empleado || "Sistemas",
      telefono: "+58 412-5555555",
      estadoContrato: "En revisión legal" 
    };

    setHistorialEmpleados(prev => {
      const existe = prev.some(emp => emp.id === nuevaSolicitudLegal.id);
      if (existe) {
        return prev.map(emp => emp.id === nuevaSolicitudLegal.id ? nuevaSolicitudLegal : emp);
      }
      return [nuevaSolicitudLegal, ...prev];
    });
  };

  const handleAprobarContrato = (idEmpleado) => {
    if (idEmpleado === (datosUsuario.cedula || datosUsuario.codigoCliente)) {
      setDatosUsuario(prev => ({
        ...prev,
        estado: "Aprobado",
        proximoPago: "Al día"
      }));
      setDatosFinanzas(prev => ({
        ...prev,
        proximoVencimiento: "05/08/2026"
      }));
    }

    setHistorialEmpleados(prev =>
      prev.map(emp => emp.id === idEmpleado ? { ...emp, estadoContrato: "Vigente", estado: "Al día" } : emp)
    );
  };

  const handleRechazarContrato = (idEmpleado) => {
    if (idEmpleado === (datosUsuario.cedula || datosUsuario.codigoCliente)) {
      setDatosUsuario(prev => ({
        ...prev,
        prestamoActivo: "$0",
        estado: "Rechazado por Dept. Legal",
        puedeSolicitar: true,
        proximoPago: "Sin deudas"
      }));
      setDatosFinanzas({
        totalPrestamo: 0,
        totalAbonado: 0,
        cuotasPagadas: 0,
        totalCuotas: 0,
        proximoVencimiento: "N/A",
        historial: []
      });
    }

    setHistorialEmpleados(prev =>
      prev.map(emp => emp.id === idEmpleado ? { ...emp, estadoContrato: "Rechazado", estado: "No aprobado" } : emp)
    );
  };

  return (
    <>
      {!isLoggedIn ? (
        <LoginSplit 
          onLoginSuccess={(empleadoData) => {
            setIsLoggedIn(true);
            setRol("usuario");
            setVista("usuario"); 
            if (empleadoData) {
              setDatosUsuario(prev => ({
                ...prev,
                ...empleadoData,
                prestamoActivo: "$0",
                estado: "Disponible",
                proximoPago: "Sin deudas",
                puedeSolicitar: true
              }));
            }
          }} 
          onAdminLoginSuccess={(adminData) => {
            setIsLoggedIn(true);
            setRol("admin"); 
          }}
          onLegalLoginSuccess={(legalData) => {
            setIsLoggedIn(true);
            setRol("legal");
          }}
        />
      ) : rol === "admin" ? (
        <DashboardAdmin 
          alCerrarSesion={handleCerrarSesion} 
          historialEmpleados={historialEmpleados}
          alAprobarContrato={handleAprobarContrato}
          alRechazarContrato={handleRechazarContrato}
        />
      ) : rol === "legal" ? (
        <DashboardLegal 
          alCerrarSesion={handleCerrarSesion} 
          historialEmpleados={historialEmpleados}
          alAprobarContrato={handleAprobarContrato}
          alRechazarContrato={handleRechazarContrato}
        />
      ) : (
        vista === "usuario" ? (
          <Usuario 
            alIrADashboard={() => setVista("dashboard")} 
            datosUsuario={datosUsuario}
            alProcesarSolicitud={handleProcesarSolicitud}
            onLogout={handleCerrarSesion} 
          />
        ) : (
          <DashboardUsuario 
            alRegresar={() => setVista("usuario")} 
            datosFinanzas={datosFinanzas}
          /> 
        )
      )}
    </>
  );
}

export default App;