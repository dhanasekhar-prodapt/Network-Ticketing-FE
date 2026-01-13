import { useEffect, useState } from "react";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { 
  Plus, 
  Search, 
  MessageSquare, 
  Clock, 
  CheckCircle2, 
  ChevronRight,
  LifeBuoy
} from "lucide-react";

const CustomerHome = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCustomerTickets();
  }, []);

  const fetchCustomerTickets = async () => {
    setLoading(true);
    try {
      // Fetching tickets created by this specific user
      const res = await api.get(`/tickets/customer/${user.userId}`);
      setTickets(res.data);
    } catch (err) {
      console.error("Failed to load dashboard", err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusInfo = (status) => {
    switch (status) {
      case "NEW": return { color: "text-blue-500", bg: "bg-blue-50", label: "Received" };
      case "IN_PROGRESS": return { color: "text-amber-500", bg: "bg-amber-50", label: "In Review" };
      case "RESOLVED": return { color: "text-emerald-500", bg: "bg-emerald-50", label: "Resolved" };
      default: return { color: "text-slate-400", bg: "bg-slate-50", label: status };
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-96">
      <div className="w-10 h-10 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin" />
    </div>
  );

  const activeTickets = tickets.filter(t => t.status !== "CLOSED" && t.status !== "RESOLVED");

  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-10">
      
      {/* 1. HERO HEADER */}
      <div className="relative overflow-hidden bg-blue-600 rounded-[2.5rem] p-8 md:p-12 text-white shadow-2xl shadow-blue-200">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="text-center md:text-left">
            <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-2">
              How can we help, {user?.name?.split(' ')[0]}?
            </h1>
            <p className="text-blue-100 font-medium text-lg">
              Track your requests or launch a new support ticket.
            </p>
          </div>
          <Link 
            to="/dashboard/create-ticket"
            className="flex items-center gap-2 bg-white text-blue-600 px-8 py-4 rounded-2xl font-black shadow-xl hover:bg-blue-50 transition-all hover:-translate-y-1 active:scale-95"
          >
            <Plus size={20} strokeWidth={3} />
            Create New Ticket
          </Link>
        </div>
        {/* Decorative background circle */}
        <div className="absolute -right-20 -top-20 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
      </div>

      {/* 2. STATS OVERVIEW */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl"><MessageSquare size={24} /></div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Requests</p>
            <p className="text-2xl font-black text-slate-900">{tickets.length}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl"><Clock size={24} /></div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Pending</p>
            <p className="text-2xl font-black text-slate-900">{activeTickets.length}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl"><CheckCircle2 size={24} /></div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Resolved</p>
            <p className="text-2xl font-black text-slate-900">{tickets.length - activeTickets.length}</p>
          </div>
        </div>
      </div>

      {/* 3. RECENT ACTIVITY TABLE */}
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
            <Search size={14} className="text-blue-500" /> Recent Activity
          </h2>
          <button className="text-xs font-bold text-blue-600 hover:underline">View All History</button>
        </div>

        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden">
          {tickets.length > 0 ? (
            <div className="divide-y divide-slate-50">
              {tickets.slice(0, 5).map((ticket) => {
                const status = getStatusInfo(ticket.status);
                return (
                  <div 
                    key={ticket.ticketId}
                    onClick={() => navigate(`/dashboard/tickets/${ticket.ticketId}`)}
                    className="p-6 hover:bg-slate-50 transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 group"
                  >
                    <div className="flex items-start gap-4">
                      <div className={`mt-1 p-2 rounded-xl ${status.bg} ${status.color}`}>
                        <LifeBuoy size={20} />
                      </div>
                      <div>
                        <h3 className="text-sm font-black text-slate-800 group-hover:text-blue-600 transition-colors">
                          {ticket.issueDescription.substring(0, 60)}...
                        </h3>
                        <p className="text-xs text-slate-400 font-medium mt-1">
                          Ticket #{ticket.ticketId} • Created {new Date(...ticket.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-6">
                      <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider ${status.bg} ${status.color}`}>
                        {status.label}
                      </div>
                      <ChevronRight size={18} className="text-slate-300 group-hover:text-blue-500 transition-all group-hover:translate-x-1" />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-20 text-center">
              <div className="inline-flex p-6 bg-slate-50 rounded-full text-slate-200 mb-4">
                <LifeBuoy size={48} />
              </div>
              <p className="text-slate-500 font-bold text-lg">No active tickets found</p>
              <p className="text-slate-400 text-sm mt-1">When you create a ticket, it will appear here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerHome;