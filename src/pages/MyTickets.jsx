import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";
import { 
  Ticket, 
  ChevronRight, 
  Clock, 
  CheckCircle2, 
  RotateCcw, 
  Star, 
  Bot, 
  AlertCircle,
  ChevronLeft
} from "lucide-react";

/* ---------- Helpers ---------- */
const PRIORITY_ORDER = { CRITICAL: 1, HIGH: 2, MEDIUM: 3, LOW: 4 };

const getStatusStyles = (status) => {
  switch (status) {
    case "NEW": return "bg-blue-50 text-blue-600 border-blue-200";
    case "IN_PROGRESS": return "bg-amber-50 text-amber-600 border-amber-200";
    case "RESOLVED": return "bg-emerald-50 text-emerald-600 border-emerald-200";
    case "CLOSED": return "bg-slate-100 text-slate-500 border-slate-200";
    case "REOPENED": return "bg-rose-50 text-rose-600 border-rose-200";
    default: return "bg-gray-50 text-gray-600 border-gray-200";
  }
};

const MyTickets = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);

  // Engineer/Customer interaction states
  const [resolvingTicketId, setResolvingTicketId] = useState(null);
  const [remarks, setRemarks] = useState("");

  // AI states
  const [aiTicketId, setAiTicketId] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState(null);

  useEffect(() => { fetchTickets(); }, [page]);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const url = user.role === "ENGINEER"
          ? `/tickets/engineer/${user.userId}?page=${page}&size=10`
          : `/tickets/creator/${user.userId}?page=${page}&size=3`;
      
      const res = await api.get(url);
      
      // Sorting Logic: 
      // 1. All Non-Closed tickets at the top (sorted by Priority)
      // 2. All Closed tickets at the bottom (sorted by Priority)
      const sorted = res.data.content.sort((a, b) => {
        const aIsClosed = a.status === "CLOSED";
        const bIsClosed = b.status === "CLOSED";

        if (aIsClosed && !bIsClosed) return 1;
        if (!aIsClosed && bIsClosed) return -1;

        return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
      });

      setTickets(sorted);
      setTotalPages(res.data.totalPages);
    } catch (err) { 
        console.error("Fetch failed:", err); 
    } finally { 
        setLoading(false); 
    }
  };

  const resolveTicket = async (ticketId) => {
    if (!remarks.trim()) return alert("Remarks are required");
    await api.put("/tickets/status/status", { 
        ticketId, 
        newStatus: "RESOLVED", 
        performedByUserId: user.userId, 
        remarks 
    });
    setResolvingTicketId(null); 
    setRemarks(""); 
    fetchTickets();
  };

  const fetchAiSuggestion = async (ticketId) => {
    setAiTicketId(ticketId); 
    setAiLoading(true); 
    setAiSuggestion(null);
    try {
      const res = await api.post(`/ai/suggest-resolution/${ticketId}`);
      setAiSuggestion(res.data);
    } catch (err) { 
        console.error(err); 
    } finally { 
        setAiLoading(false); 
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-64 space-y-4">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      <p className="text-gray-500 animate-pulse font-medium">Fetching your tickets...</p>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-10">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
            {user.role === "ENGINEER" ? "Assigned Queue" : "Service Requests"}
          </h1>
          <p className="text-gray-500 mt-1">Manage and track your support tickets here.</p>
        </div>
        <div className="bg-blue-50 px-4 py-2 rounded-full text-blue-700 text-sm font-bold border border-blue-100">
          {/* Only counting active/not closed tickets for the badge */}
          {tickets.filter(t => t.status !== "CLOSED").length} Active Tickets
        </div>
      </div>

      {/* Ticket List */}
      <div className="grid gap-6">
        {tickets.map((ticket) => {
          const isClosed = ticket.status === "CLOSED";
          
          return (
            <div 
              key={ticket.ticketId} 
              className={`group bg-white border rounded-xl shadow-sm transition-all duration-200 overflow-hidden 
                ${isClosed ? "opacity-60 grayscale-[0.4] bg-gray-50/50 border-gray-200" : "hover:shadow-md border-gray-200"}`}
            >
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg transition-colors ${isClosed ? "bg-gray-200" : "bg-gray-50 group-hover:bg-blue-50"}`}>
                      <Ticket className={`w-5 h-5 ${isClosed ? "text-gray-400" : "text-gray-400 group-hover:text-blue-500"}`} />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Case #{ticket.ticketId}</span>
                      <h3 className="text-lg font-bold text-gray-800 leading-none">Support Inquiry</h3>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <span className={`px-3 py-1 text-xs font-bold rounded-full border ${getStatusStyles(ticket.status)}`}>
                      {ticket.status}
                    </span>
                    <span className="px-3 py-1 text-xs font-bold rounded-full bg-purple-50 text-purple-600 border border-purple-100">
                      {ticket.priority}
                    </span>
                  </div>
                </div>

                <p className="text-gray-600 text-sm leading-relaxed mb-6 line-clamp-2">
                  {ticket.issueDescription}
                </p>

                <div className="flex items-center justify-between border-t border-gray-50 pt-4 mt-auto">
                  <button 
                    onClick={() => navigate(`/dashboard/tickets/${ticket.ticketId}`)}
                    className="flex items-center text-sm font-semibold text-blue-600 hover:text-blue-800 transition-colors cursor-pointer"
                  >
                    View full history <ChevronRight className="w-4 h-4 ml-1" />
                  </button>
                  
                  {/* Action Buttons (Hidden if Closed) */}
                  {!isClosed && (
                    <div className="flex items-center gap-3">
                      {user.role === "ENGINEER" && ticket.status === "IN_PROGRESS" && (
                        <>
                          <button 
                            onClick={() => fetchAiSuggestion(ticket.ticketId)}
                            className="flex items-center gap-2 bg-indigo-50 text-indigo-600 px-4 py-2 rounded-lg text-sm font-bold hover:bg-indigo-100 transition-all cursor-pointer disabled:opacity-50"
                            disabled={aiLoading}
                          >
                            <Bot className="w-4 h-4" /> Suggest
                          </button>
                          <button 
                            onClick={() => setResolvingTicketId(ticket.ticketId)}
                            className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-emerald-700 transition-all shadow-sm cursor-pointer"
                          >
                            <CheckCircle2 className="w-4 h-4" /> Resolve
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* AI SUGGESTION PANEL */}
              {aiTicketId === ticket.ticketId && aiSuggestion && (
                <div className="bg-indigo-50/50 border-t border-indigo-100 p-6 animate-in slide-in-from-top duration-300">
                  <div className="flex items-start gap-4">
                    <div className="bg-white p-2 rounded-full shadow-sm">
                      <Bot className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-bold text-indigo-400 uppercase mb-2">AI Copilot Analysis</p>
                      <ul className="space-y-2">
                        {aiSuggestion.steps.map((step, idx) => (
                          <li key={idx} className="text-sm text-indigo-900 flex items-start gap-2">
                            <span className="text-indigo-300">•</span> {step}
                          </li>
                        ))}
                      </ul>
                      <div className="mt-4 flex items-center text-xs text-indigo-500 font-medium">
                        <Clock className="w-3 h-3 mr-1" /> Estimated Resolution: {aiSuggestion.estimatedTime}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* RESOLVE PANEL */}
              {resolvingTicketId === ticket.ticketId && (
                <div className="bg-emerald-50 border-t border-emerald-100 p-6">
                    <textarea
                      className="w-full bg-white border border-emerald-200 rounded-xl p-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                      rows="3"
                      placeholder="Describe how the issue was fixed..."
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                    />
                    <div className="flex gap-2 mt-4">
                      <button onClick={() => resolveTicket(ticket.ticketId)} className="bg-emerald-600 text-white px-6 py-2 rounded-lg text-sm font-bold cursor-pointer hover:bg-emerald-700 transition-colors">Confirm</button>
                      <button onClick={() => setResolvingTicketId(null)} className="bg-gray-200 text-gray-600 px-6 py-2 rounded-lg text-sm font-bold cursor-pointer hover:bg-gray-300 transition-colors">Cancel</button>
                    </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Modern Pagination */}
      <div className="flex items-center justify-between border-t border-gray-200 pt-6">
        <button
          disabled={page === 0}
          onClick={() => setPage((p) => p - 1)}
          className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4 mr-1" /> Previous
        </button>
        <div className="flex gap-2">
          {Array.from({ length: totalPages }).map((_, i) => (
            <button
              key={i}
              onClick={() => setPage(i)}
              className={`w-10 h-10 rounded-lg text-sm font-bold transition-all ${page === i ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-gray-500 hover:bg-gray-100 cursor-pointer'}`}
            >
              {i + 1}
            </button>
          ))}
        </div>
        <button
          disabled={page + 1 >= totalPages}
          onClick={() => setPage((p) => p + 1)}
          className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          Next <ChevronRight className="w-4 h-4 ml-1" />
        </button>
      </div>
    </div>
  );
};

export default MyTickets;