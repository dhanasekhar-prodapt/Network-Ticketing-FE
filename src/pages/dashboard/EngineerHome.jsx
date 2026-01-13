import { useEffect, useState } from "react";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { 
  Terminal, 
  Activity, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  ExternalLink,
  Zap
} from "lucide-react";

const EngineerHome = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ active: 0, critical: 0, resolved: 0 });
  const [recentTickets, setRecentTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEngineerData();
  }, []);

  const fetchEngineerData = async () => {
    setLoading(true);
    try {
      // Assuming you have an endpoint for engineer-specific summary
      const res = await api.get(`/tickets/engineer/${user.userId}`);
      
      const tickets = res.data;
      setRecentTickets(tickets.slice(0, 5)); // Show top 5
      
      // Calculate mini-stats from the data
      setStats({
        active: tickets.filter(t => t.status === "IN_PROGRESS" || t.status === "REOPENED").length,
        critical: tickets.filter(t => t.priority === "CRITICAL").length,
        resolved: tickets.filter(t => t.status === "RESOLVED").length
      });
    } catch (err) {
      console.error("Failed to load engineer dashboard", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-96">
      <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      
      {/* 1. WELCOME SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-slate-900 rounded-2xl text-blue-400 shadow-xl shadow-blue-900/10">
            <Terminal size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Engineer Console</h1>
            <p className="text-slate-500 font-medium">Welcome back, {user?.name || "Member"}. Here is your active sprint.</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3 bg-white p-2 rounded-2xl border border-slate-100 shadow-sm">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse ml-2" />
          <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest pr-2">System Operational</span>
        </div>
      </div>

      {/* 2. PRODUCTIVITY STATS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-5 group hover:border-blue-200 transition-colors">
          <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl group-hover:scale-110 transition-transform">
            <Activity size={24} />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Active Tasks</p>
            <p className="text-2xl font-black text-slate-900 mt-1">{stats.active}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-5 group hover:border-rose-200 transition-colors">
          <div className="p-4 bg-rose-50 text-rose-600 rounded-2xl group-hover:scale-110 transition-transform">
            <AlertTriangle size={24} />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Critical Bugs</p>
            <p className="text-2xl font-black text-slate-900 mt-1">{stats.critical}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-5 group hover:border-emerald-200 transition-colors">
          <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl group-hover:scale-110 transition-transform">
            <CheckCircle size={24} />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Resolved (Today)</p>
            <p className="text-2xl font-black text-slate-900 mt-1">{stats.resolved}</p>
          </div>
        </div>
      </div>

      {/* 3. MAIN WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* RECENT QUEUE */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] px-2 flex items-center gap-2">
            <Clock size={14} className="text-blue-500" /> Current Work Queue
          </h2>
          
          <div className="space-y-4">
            {recentTickets.length > 0 ? (
              recentTickets.map((ticket) => (
                <div 
                  key={ticket.ticketId}
                  onClick={() => navigate(`/dashboard/tickets/${ticket.ticketId}`)}
                  className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md hover:translate-x-1 transition-all cursor-pointer flex items-center justify-between gap-4"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded italic">#{ticket.ticketId}</span>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        ticket.priority === 'CRITICAL' ? 'bg-rose-100 text-rose-600' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {ticket.priority}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-slate-800 truncate">{ticket.issueDescription}</p>
                  </div>
                  
                  <div className="flex-shrink-0">
                    <div className="p-2 bg-slate-50 text-slate-400 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
                      <ExternalLink size={18} />
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2rem] p-20 text-center">
                <Zap size={40} className="mx-auto text-slate-300 mb-4" />
                <p className="text-slate-500 font-medium">Inbox zero. You're all caught up!</p>
              </div>
            )}
          </div>
        </div>

        {/* HELPFUL LINKS / SIDE PANEL */}
        <div className="space-y-6">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] px-2">Knowledge Base</h2>
          <div className="bg-[#0f172a] rounded-[2rem] p-8 text-white shadow-xl shadow-blue-900/20">
            <h3 className="text-lg font-black italic mb-4 text-blue-400 tracking-tight">AI Insights</h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-6 font-medium">
              Based on your recent activity, most tickets are categorized under <span className="text-white font-bold">Network Connectivity</span>. 
              Check the documentation for internal routing protocols.
            </p>
            <button className="w-full py-3 bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all">
              View Internal Docs
            </button>
          </div>
          
          <div className="p-6 bg-blue-50 rounded-[2rem] border border-blue-100">
            <h4 className="text-xs font-black text-blue-900 uppercase mb-2">Quick Tip</h4>
            <p className="text-[11px] text-blue-700 leading-relaxed font-medium">
              Don't forget to mark tickets as "RESOLVED" to notify the customer immediately before closing the case.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default EngineerHome;