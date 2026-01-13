import Sidebar from "./SideBar";
import Topbar from "./Topbar";
import { Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FaRocket, FaCheckCircle, FaClock, FaTicketAlt } from "react-icons/fa";

const DashboardLayout = () => {
  const { user } = useAuth();
  const location = useLocation();
  
  // Check if we are exactly at "/dashboard" or "/dashboard/"
  const isLandingPage = location.pathname === "/dashboard" || location.pathname === "/dashboard/";

  return (
    <div className="flex h-screen bg-[#f8fafc]">
      <Sidebar />

      <div className="flex flex-col flex-1 overflow-hidden">
        <Topbar />
        
        <main className="flex-1 p-8 overflow-y-auto custom-scrollbar">
          <div className="max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
            
            {isLandingPage ? (
              /* --- BEAUTIFIED LANDING PAGE CONTENT --- */
              <div className="space-y-8">
                {/* Welcome Hero */}
                <div className="relative overflow-hidden bg-gradient-to-r from-blue-700 to-indigo-800 rounded-[2.5rem] p-10 text-white shadow-2xl">
                  <div className="relative z-10">
                    <h1 className="text-4xl font-black mb-2 tracking-tight">
                      Welcome back, {user?.name || "User"}! 👋
                    </h1>
                    <p className="text-blue-100 text-lg font-medium max-w-md">
                      You are logged in as <span className="text-white font-bold underline decoration-indigo-400">{user?.role}</span>. 
                      Everything looks good for today.
                    </p>
                    <div className="mt-8 flex gap-4">
                      <div className="bg-white/10 backdrop-blur-md border border-white/20 px-6 py-3 rounded-2xl">
                        <span className="block text-[10px] font-black uppercase text-blue-200">System Status</span>
                        <span className="text-sm font-bold flex items-center gap-2">
                          <span className="w-2 h-2 bg-emerald-400 rounded-full animate-ping" /> Operational
                        </span>
                      </div>
                    </div>
                  </div>
                  {/* Decorative Icon */}
                  <FaRocket className="absolute -right-4 -bottom-4 text-[12rem] text-white/5 -rotate-12" />
                </div>

                {/* Quick Actions / Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-all group">
                    <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-500 mb-4 group-hover:scale-110 transition-transform">
                      <FaClock size={20} />
                    </div>
                    <h3 className="text-slate-900 font-black text-lg">Pending Tasks</h3>
                    <p className="text-slate-500 text-sm">Check your latest ticket updates and responses.</p>
                  </div>

                  <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-all group">
                    <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-500 mb-4 group-hover:scale-110 transition-transform">
                      <FaCheckCircle size={20} />
                    </div>
                    <h3 className="text-slate-900 font-black text-lg">Completed</h3>
                    <p className="text-slate-500 text-sm">You've resolved 0 issues this week. Keep it up!</p>
                  </div>

                  <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-all group">
                    <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-500 mb-4 group-hover:scale-110 transition-transform">
                      <FaTicketAlt size={20} />
                    </div>
                    <h3 className="text-slate-900 font-black text-lg">Quick Access</h3>
                    <p className="text-slate-500 text-sm">Need help? Start a new support inquiry instantly.</p>
                  </div>
                </div>
              </div>
            ) : (
              /* --- SUB-PAGE CONTENT --- */
              <Outlet />
            )}
            
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;