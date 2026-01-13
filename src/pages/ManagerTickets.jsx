import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import {
  FaUserCog,
  FaCheckDouble,
  FaChevronLeft,
  FaChevronRight,
  FaTicketAlt,
  FaSearch,
  FaUserShield,
  FaClock,
} from "react-icons/fa";

const PRIORITY_ORDER = { CRITICAL: 1, HIGH: 2, MEDIUM: 3, LOW: 4 };

const getStatusStyles = (status) => {
  switch (status) {
    case "NEW": return "bg-blue-50 text-blue-600 border-blue-100";
    case "IN_PROGRESS": return "bg-amber-50 text-amber-600 border-amber-100";
    case "RESOLVED": return "bg-emerald-50 text-emerald-600 border-emerald-100";
    case "CLOSED": return "bg-slate-100 text-slate-400 border-slate-200";
    case "REOPENED": return "bg-rose-50 text-rose-600 border-rose-100";
    default: return "bg-gray-50 text-gray-500 border-gray-100";
  }
};

const getPriorityStyles = (priority) => {
  switch (priority) {
    case "CRITICAL": return "text-rose-600 font-black italic";
    case "HIGH": return "text-orange-600 font-bold";
    case "MEDIUM": return "text-blue-600 font-semibold";
    default: return "text-slate-400 font-medium";
  }
};

const ManagerTickets = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [tickets, setTickets] = useState([]);
  const [engineers, setEngineers] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchTickets();
    fetchEngineers();
  }, [page]);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/tickets?page=${page}&size=10`);
      
      /* --- CUSTOM SORTING LOGIC --- */
      const sorted = res.data.content.sort((a, b) => {
        // 1. Check if one is CLOSED and the other isn't
        if (a.status === "CLOSED" && b.status !== "CLOSED") return 1;
        if (a.status !== "CLOSED" && b.status === "CLOSED") return -1;

        // 2. If both have the same "closed status", sort by priority
        return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
      });

      setTickets(sorted);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      console.error("Failed to fetch tickets", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchEngineers = async () => {
    try {
      const res = await api.get("/users/role/ENGINEER");
      setEngineers(res.data);
    } catch (e) { console.error(e); }
  };

  const assignEngineer = async (ticketId, engineerId) => {
    if (!engineerId) return;
    await api.put("/tickets/assign", {
      ticketId,
      assignedToUserId: engineerId,
      assignedByUserId: user.userId,
    });
    fetchTickets();
  };

  const closeTicket = async (ticketId) => {
    await api.put("/tickets/status/status", {
      ticketId,
      newStatus: "CLOSED",
      performedByUserId: user.userId,
    });
    fetchTickets();
  };

  // Filter for search bar (Frontend filter for current page)
  const displayedTickets = tickets.filter(t => 
    t.ticketId.toString().includes(searchQuery) || 
    t.issueDescription.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-64 space-y-4">
      <div className="w-12 h-12 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin" />
      <p className="text-slate-400 font-medium animate-pulse">Syncing Console...</p>
    </div>
  );

  return (
    <div className="space-y-8 max-w-[1400px] mx-auto p-4">
      {/* Header & Stats Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <FaUserShield className="text-blue-600" /> Admin Console
          </h1>
          <p className="text-slate-500 font-medium">Engineer dispatch & Global oversight</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          {/* Search Bar */}
          <div className="relative group">
            <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
            <input 
              type="text"
              placeholder="Search ID or Issue..."
              className="pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 outline-none w-full sm:w-64 shadow-sm transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Dynamic Active Count */}
          <div className="bg-white px-6 py-3 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 min-w-[180px]">
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg animate-pulse">
              <FaTicketAlt />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest leading-tight">Active Cases</p>
              <p className="text-xl font-black text-slate-800">
                {tickets.filter((t) => t.status !== "CLOSED").length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="bg-white rounded-[2rem] shadow-xl shadow-slate-200/40 border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="p-6 text-[11px] font-black uppercase text-slate-400 tracking-widest">Identity</th>
                <th className="p-6 text-[11px] font-black uppercase text-slate-400 tracking-widest">Issue</th>
                <th className="p-6 text-[11px] font-black uppercase text-slate-400 tracking-widest">Urgency</th>
                <th className="p-6 text-[11px] font-black uppercase text-slate-400 tracking-widest">Assignment</th>
                <th className="p-6 text-[11px] font-black uppercase text-slate-400 tracking-widest text-right">Ops</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {displayedTickets.map((ticket) => (
                <tr
                  key={ticket.ticketId}
                  className={`transition-colors group ${ticket.status === "CLOSED" ? "opacity-60 bg-slate-50/30" : "hover:bg-blue-50/30"}`}
                >
                  <td className="p-6">
                    <div className="flex flex-col">
                      <span className="text-xs font-black text-blue-600 mb-1">#{ticket.ticketId}</span>
                      <span className={`w-fit px-3 py-1 rounded-full text-[10px] font-bold border ${getStatusStyles(ticket.status)}`}>
                        {ticket.status}
                      </span>
                    </div>
                  </td>

                  <td className="p-6 max-w-md">
                    <div
                      onClick={() => navigate(`/dashboard/tickets/${ticket.ticketId}`)}
                      className="cursor-pointer group-hover:translate-x-1 transition-transform"
                    >
                      <p className="text-sm font-bold text-slate-800 line-clamp-1 group-hover:text-blue-600 transition-colors">
                        {ticket.issueDescription}
                      </p>
                      <div className="flex items-center gap-2 mt-1 opacity-40 text-[10px] font-medium">
                        <FaClock /> Ref: {ticket.ticketId}
                      </div>
                    </div>
                  </td>

                  <td className="p-6">
                    <span className={`text-[11px] uppercase tracking-wider ${getPriorityStyles(ticket.priority)}`}>
                      {ticket.priority}
                    </span>
                  </td>

                  <td className="p-6">
                    {ticket.status === "NEW" || ticket.status === "REOPENED" ? (
                      <div className="relative flex items-center group/select">
                        <select
                          defaultValue=""
                          onChange={(e) => assignEngineer(ticket.ticketId, e.target.value)}
                          className="appearance-none bg-slate-100 border-none text-[11px] font-bold text-slate-600 rounded-xl px-4 py-2.5 pr-8 focus:ring-2 focus:ring-blue-500 w-full cursor-pointer hover:bg-slate-200 transition-all"
                        >
                          <option value="">Dispatch...</option>
                          {engineers.map((e) => (
                            <option key={e.userId} value={e.userId}>{e.name}</option>
                          ))}
                        </select>
                        <FaUserCog className="absolute right-3 text-slate-400 pointer-events-none text-xs group-focus-within/select:text-blue-500" />
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-slate-400 text-xs font-medium italic">
                        Processing...
                      </div>
                    )}
                  </td>

                  <td className="p-6 text-right">
                    {ticket.status === "RESOLVED" ? (
                      <button
                        onClick={() => closeTicket(ticket.ticketId)}
                        className="bg-slate-900 text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:bg-emerald-600 hover:shadow-lg hover:shadow-emerald-100 transition-all flex items-center gap-2 ml-auto cursor-pointer"
                      >
                        <FaCheckDouble size={12} /> Finalize
                      </button>
                    ) : (
                      <button
                        onClick={() => navigate(`/dashboard/tickets/${ticket.ticketId}`)}
                        className="text-[11px] font-black text-blue-600 uppercase tracking-widest hover:underline cursor-pointer"
                      >
                        Details
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="bg-slate-50/80 p-6 flex justify-between items-center border-t border-slate-100">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
            Page <span className="text-slate-900">{page + 1}</span> of <span className="text-slate-900">{totalPages}</span>
          </p>
          <div className="flex gap-2">
            <button
              disabled={page === 0}
              onClick={() => setPage((p) => p - 1)}
              className="p-3 bg-white border border-slate-200 rounded-xl text-slate-600 hover:bg-blue-600 hover:text-white disabled:opacity-30 transition-all shadow-sm cursor-pointer disabled:cursor-not-allowed"
            >
              <FaChevronLeft size={12} />
            </button>
            <button
              disabled={page + 1 >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="p-3 bg-white border border-slate-200 rounded-xl text-slate-600 hover:bg-blue-600 hover:text-white disabled:opacity-30 transition-all shadow-sm cursor-pointer disabled:cursor-not-allowed"
            >
              <FaChevronRight size={12} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManagerTickets;