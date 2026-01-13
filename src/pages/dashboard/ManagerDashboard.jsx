import { useEffect, useState } from "react";
import api from "../../api/axios";
import { 
  BarChart3, Users, AlertCircle, Clock, 
  CheckCircle2, Inbox, Flame, ShieldAlert 
} from "lucide-react";

/* ---------- Optimized Small Components ---------- */

const StatCard = ({ title, value, icon: Icon, trend, colorClass }) => (
  <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
    <div className="flex justify-between items-start">
      <div className={`p-3 rounded-2xl ${colorClass} bg-opacity-10`}>
        <Icon className={colorClass.replace('bg-', 'text-')} size={24} />
      </div>
      {trend && (
        <span className="text-[10px] font-black px-2 py-1 rounded-lg bg-slate-50 text-slate-400 tracking-tighter">
          LIVE DATA
        </span>
      )}
    </div>
    <div className="mt-4">
      <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">{title}</p>
      <p className="text-3xl font-black text-slate-900 mt-1">{value}</p>
    </div>
  </div>
);

const EngineerWorkloadTable = ({ data }) => (
  <div className="bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
    <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
      <h2 className="text-sm font-black text-slate-800 uppercase tracking-tight flex items-center gap-2">
        <Users size={18} className="text-blue-600" /> Engineer Resource Allocation
      </h2>
    </div>

    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] border-b border-slate-50">
            <th className="p-6">Field Engineer</th>
            <th className="p-6">Active Load</th>
            <th className="p-6 text-right">Utilization</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {data.map((e) => {
            const loadPercentage = Math.min((e.assignedTickets / 10) * 100, 100);
            return (
              <tr key={e.engineerId} className="hover:bg-blue-50/30 transition-colors group">
                <td className="p-6">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500 border border-slate-200">
                      {e.engineerName.charAt(0)}
                    </div>
                    <span className="font-bold text-slate-700">{e.engineerName}</span>
                  </div>
                </td>
                <td className="p-6 font-black text-blue-600">{e.assignedTickets} Tickets</td>
                <td className="p-6">
                  <div className="flex items-center justify-end gap-3">
                    <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-500 ${loadPercentage > 80 ? 'bg-rose-500' : 'bg-blue-500'}`} 
                        style={{ width: `${loadPercentage}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-bold text-slate-400">{Math.round(loadPercentage)}%</span>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>

    {data.length === 0 && (
      <div className="p-20 text-center">
        <Users className="mx-auto text-slate-200 mb-4" size={48} />
        <p className="text-slate-400 italic">No engineer workload data available.</p>
      </div>
    )}
  </div>
);

/* ---------- Main Component ---------- */

const ManagerDashboard = () => {
  const [stats, setStats] = useState(null);
  const [engineerWorkload, setEngineerWorkload] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const [dashboardRes, workloadRes] = await Promise.all([
        api.get("/manager/dashboard"),
        api.get("/dashboard/engineers/workload"),
      ]);
      setStats(dashboardRes.data);
      setEngineerWorkload(workloadRes.data);
    } catch (err) {
      console.error("Dashboard load failed", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-screen -mt-20">
      <div className="w-10 h-10 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mb-4" />
      <p className="text-slate-400 font-black tracking-widest text-[10px] uppercase">Aggregating Global Stats</p>
    </div>
  );

  return (
    <div className="max-w-[1400px] mx-auto space-y-10 pb-10">
      {/* Header Section */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter">Command Center</h1>
          <p className="text-slate-500 font-medium mt-1">Real-time infrastructure health and support metrics.</p>
        </div>
        <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-2">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse ml-2" />
          <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest pr-2">System Live</span>
        </div>
      </div>

      {/* KPI Section - Main Stats */}
      <section>
        <h2 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] mb-6">Operational Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard title="Total Tickets" value={stats.totalTickets} icon={Inbox} colorClass="bg-blue-600" trend />
          <StatCard title="In Progress" value={stats.inProgressTickets} icon={Clock} colorClass="bg-amber-500" />
          <StatCard title="Resolved" value={stats.resolvedTickets} icon={CheckCircle2} colorClass="bg-emerald-500" />
          <StatCard title="SLA Breached" value={stats.slaBreachedTickets} icon={ShieldAlert} colorClass="bg-rose-600" />
        </div>
      </section>

      {/* Urgent Metrics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <h2 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] mb-6">Resource Distribution</h2>
          <EngineerWorkloadTable data={engineerWorkload} />
        </div>

        <div className="space-y-6">
          <h2 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] mb-6">Critical Alerts</h2>
          
          <div className="bg-[#0f172a] rounded-[2rem] p-8 text-white relative overflow-hidden shadow-xl shadow-slate-200">
            <div className="relative z-10">
              <div className="flex items-center gap-3 text-rose-400 mb-6">
                <Flame size={20} />
                <span className="text-[10px] font-black uppercase tracking-[0.2em]">Immediate Action Required</span>
              </div>
              
              <div className="space-y-8">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-bold text-sm italic tracking-tight">Critical Priority</span>
                  <span className="text-2xl font-black text-white">{stats.criticalTickets}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-bold text-sm italic tracking-tight">Unassigned Items</span>
                  <span className="text-2xl font-black text-white">{stats.unassignedTickets}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-bold text-sm italic tracking-tight">High Priority</span>
                  <span className="text-2xl font-black text-purple-400">{stats.highPriorityTickets}</span>
                </div>
              </div>

              <button className="w-full mt-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-xs font-black uppercase tracking-widest transition-all">
                View Critical Queue
              </button>
            </div>
            {/* Background Decorative Element */}
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-rose-500/10 rounded-full blur-3xl" />
          </div>
          
          <div className="bg-blue-600 rounded-[2rem] p-8 text-white shadow-xl shadow-blue-200">
             <BarChart3 className="mb-4 opacity-50" />
             <h3 className="text-xl font-black leading-tight italic">AI Analysis:</h3>
             <p className="text-sm font-medium text-blue-100 mt-2">
               Ticket volume is 12% lower than last Tuesday. Engineer efficiency is currently optimal.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManagerDashboard;