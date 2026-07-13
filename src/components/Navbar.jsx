import { useState } from "react";

const Navbar = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <>
      <nav className="bg-white/95 border-b border-gray-200 px-6 py-3 flex items-center justify-between shadow-sm relative w-full">
        {/* Lado Izquierdo: LOGO DE POE */}
        <div className="flex items-center z-10">
          <div className="w-10 h-10 bg-emerald-700 rounded-lg flex items-center justify-center shadow-md">
            <span className="text-white text-xl font-bold">✳</span>
          </div>
        </div>

        {/* Centro: Título de la Empresa */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none px-16">
          <span className="text-base md:text-lg font-black text-slate-900 pointer-events-auto text-center leading-tight tracking-wide">
            P.O.E. Préstamos Orientados al Éxito
          </span>
        </div>

      </nav>

    </>
  );
};

export default Navbar;