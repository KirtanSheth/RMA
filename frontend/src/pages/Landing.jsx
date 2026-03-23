import React from 'react';
import { useNavigate } from 'react-router-dom';

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0d1117] text-[#c9d1d9] flex flex-col items-center justify-center p-6 relative overflow-hidden font-['Outfit',sans-serif]">
      {/* Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#1f6feb] opacity-10 blur-[120px] rounded-full"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#8a2be2] opacity-10 blur-[120px] rounded-full"></div>
      
      <div className="z-10 text-center max-w-[800px]">
        <div className="mb-8 animate-fade-in-down">
          <h1 className="text-[4.5rem] md:text-[6rem] m-0 font-bold tracking-tight bg-gradient-to-br from-[#58a6ff] via-[#1f6feb] to-[#8a2be2] bg-clip-text [-webkit-background-clip:text] [-webkit-text-fill-color:transparent] drop-shadow-2xl">
            RMA System
          </h1>
          <p className="text-[1.2rem] md:text-[1.5rem] text-[#8b949e] mt-4 font-light tracking-wide max-w-[600px] mx-auto leading-relaxed">
            Ultimate Restaurant & Hotel Management Solution. 
            <span className="block mt-2 italic opacity-80 text-[#58a6ff]">Smart. Seamless. Scalable.</span>
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-6 justify-center items-center mt-12 animate-fade-in-up">
          <button 
            onClick={() => navigate('/login')}
            className="group relative px-10 py-5 bg-[#1f6feb] text-white font-bold text-xl rounded-2xl cursor-pointer overflow-hidden transition-all duration-300 hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(31,111,235,0.4)]"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
            Go to Management Console
          </button>
          
          <div className="flex gap-4">
             <div className="px-6 py-3 bg-[#161b22] border border-[#30363d] rounded-xl text-[#8b949e] text-sm font-medium">
                Restaurant POS
             </div>
             <div className="px-6 py-3 bg-[#161b22] border border-[#30363d] rounded-xl text-[#8b949e] text-sm font-medium">
                Hotel Booking
             </div>
             <div className="px-6 py-3 bg-[#161b22] border border-[#30363d] rounded-xl text-[#8b949e] text-sm font-medium">
                Real-time Analytics
             </div>
          </div>
        </div>

        <div className="mt-24 grid grid-cols-2 md:grid-cols-4 gap-8 opacity-60">
           <div className="flex flex-col items-center">
              <span className="text-3xl mb-2">🍽️</span>
              <span className="text-xs uppercase tracking-widest">Smart POS</span>
           </div>
           <div className="flex flex-col items-center">
              <span className="text-3xl mb-2">📦</span>
              <span className="text-xs uppercase tracking-widest">Inventory</span>
           </div>
           <div className="flex flex-col items-center">
              <span className="text-3xl mb-2">🏨</span>
              <span className="text-xs uppercase tracking-widest">Hotel Booking</span>
           </div>
           <div className="flex flex-col items-center">
              <span className="text-3xl mb-2">📈</span>
              <span className="text-xs uppercase tracking-widest">Analytics</span>
           </div>
        </div>
      </div>

      <footer className="absolute bottom-10 text-[#484f58] text-sm tracking-widest uppercase">
        &copy; 2026 RMA International • Premium Management Suite
      </footer>
      
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes fade-in-down {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-down { animation: fade-in-down 0.8s ease-out; }
        .animate-fade-in-up { animation: fade-in-up 1s ease-out backwards; }
      `}} />
    </div>
  );
};

export default Landing;
