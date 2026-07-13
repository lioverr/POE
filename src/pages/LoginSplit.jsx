import { useState } from 'react';
import { supabase } from '../supabaseClient'; 

const LoginSplit = ({ onLoginSuccess, onAdminLoginSuccess, onLegalLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({ email: '', password: '', general: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    let newErrors = { email: '', password: '', general: '' };
    let valid = true;

    const cleanEmail = email.trim();
    const cleanPassword = password.trim();

    if (!cleanEmail.includes('@')) {
      newErrors.email = 'Introduce un correo válido, por favor.';
      valid = false;
    }
    if (cleanPassword.length < 6) {
      newErrors.password = 'La contraseña debe tener al menos 6 caracteres.';
      valid = false;
    }

    setErrors(newErrors);
    if (!valid) return;

    setLoading(true);

    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: cleanPassword,
      });

      if (authError) {
        if (authError.status === 400) {
          if (authError.message.toLowerCase().includes('confirm')) {
            newErrors.general = 'Tu cuenta aún no ha sido confirmada. Revisa tu correo o deshabilita la confirmación en Supabase.';
          } else {
            newErrors.general = 'El correo o la contraseña son incorrectos, verifica por favor.';
          }
        } else {
          newErrors.general = authError.message;
        }
        setErrors(newErrors);
        setLoading(false);
        return;
      }

      const user = authData.user;
      const { data: perfil, error: perfilError } = await supabase
        .from('perfiles')
        .select('nombre_completo, rol')
        .eq('id', user.id)
        .single();

      if (perfilError || !perfil) {
        newErrors.general = 'No se pudo encontrar el rol asociado a tu perfil corporativo.';
        setErrors(newErrors);
        setLoading(false);
        return;
      }

      console.log(`Usuario autenticado con rol: ${perfil.rol}`);
      
      // ============================================================
      // 4. CORRECCIÓN CRÍTICA: Flexibilidad de strings para los Roles
      // ============================================================
      const esAdmin = perfil.rol === 'administrador' || perfil.rol === 'admin';
      const esLegal = perfil.rol === 'ente_juridico' || perfil.rol === 'legal';

      if (esAdmin) {
        if (onAdminLoginSuccess) onAdminLoginSuccess(perfil);
      } else if (esLegal) {
        if (onLegalLoginSuccess) onLegalLoginSuccess(perfil);
      } else {
        // Únicamente si es rol 'empleado' consultamos información laboral
        const { data: datosLaborales, error: laboralError } = await supabase
          .from('poe_empleado')
          .select('cedula, cargo_empleado, anos_trabajados, salario')
          .eq('id_empleado', user.id)
          .single();

        if (laboralError || !datosLaborales) {
          newErrors.general = 'Perfil de empleado identificado, pero faltan sus datos laborales en la base de datos.';
          setErrors(newErrors);
          setLoading(false);
          return;
        }

        const empleadoAutenticado = {
          id: user.id,
          nombre_completo: perfil.nombre_completo,
          rol: perfil.rol,
          cedula: datosLaborales.cedula,
          cargo_empleado: datosLaborales.cargo_empleado,
          anos_trabajados: datosLaborales.anos_trabajados,
          salario: Number(datosLaborales.salario)
        };

        if (onLoginSuccess) onLoginSuccess(empleadoAutenticado);
      }

    } catch (error) {
      newErrors.general = 'Ocurrió un error inesperado al conectar con el servidor.';
      setErrors(newErrors);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full font-sans antialiased">
      {/* Sección izquierda - Decorativa */}
      <div className="hidden w-1/2 bg-gradient-to-br from-emerald-700 to-slate-950 p-16 md:flex flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d="M0 100 C 20 0, 50 0, 100 100" stroke="white" fill="transparent" strokeWidth="0.1" />
            <path d="M0 80 C 30 20, 60 20, 100 80" stroke="white" fill="transparent" strokeWidth="0.1" />
          </svg>
        </div>

        <div className="relative z-10">
          <div className="mb-12">
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
              <span className="text-white text-2xl">✳</span>
            </div>
          </div>
          
          <h1 className="text-6xl font-bold text-white mb-6 leading-tight">
            Bienvenido <br /> a Préstamos Orientados al Éxito
          </h1>
        </div>

        <div className="relative z-10 text-blue-200 text-sm">
          Copyright © 2026 POE S.A.
        </div>
      </div>

      {/* Sección derecha - Formulario de Login */}
      <div className="w-full md:w-1/2 bg-white flex items-center justify-center p-8 md:p-20">
        <div className="w-full max-w-sm">
          <div className="mb-10">
            <h3 className="text-3xl font-bold text-slate-900 mb-2">¡Bienvenido de vuelta!</h3>
            <p className="text-sm text-slate-500">
              <a href="#" className="text-slate-900 font-semibold underline decoration-2 underline-offset-4">¿Problemas técnicos? ¡Contáctanos!</a>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {errors.general && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-200">
                {errors.general}
              </div>
            )}

            <div className="relative">
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="correo@empresa.com"
                disabled={loading}
                autoComplete="email"
                className="w-full border-b-2 border-slate-300 py-3 text-slate-900 outline-none transition-colors focus:border-emerald-600 placeholder:text-slate-500 disabled:opacity-50"
              />
              {errors.email && <p className="text-xs text-red-500 mt-1 absolute">{errors.email}</p>}
            </div>

            <div className="relative pt-4">
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Contraseña"
                disabled={loading}
                autoComplete="current-password"
                className="w-full border-b-2 border-slate-300 py-3 text-slate-900 outline-none transition-colors focus:border-emerald-600 placeholder:text-slate-500 disabled:opacity-50"
              />
              {errors.password && <p className="text-xs text-red-500 mt-1 absolute">{errors.password}</p>}
            </div>

            <div className="pt-4 space-y-4">
              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-emerald-700 text-white font-bold py-4 rounded-xl hover:bg-emerald-800 transition-all active:scale-[0.98] disabled:bg-slate-400 disabled:scale-100 flex items-center justify-center gap-2"
              >
                {loading ? 'Verificando credenciales...' : 'Iniciar Sesión'}
              </button>
            </div>

            <div className="text-center pt-1">
              <p className="text-sm text-slate-400">
                <a href="#" className="text-emerald-700 font-bold underline underline-offset-4">¿Olvidaste tu contraseña?</a>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginSplit;