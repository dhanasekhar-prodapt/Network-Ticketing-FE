import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import { 
  FaTicketAlt, FaUser, FaCalendarAlt, FaShieldAlt, 
  FaComments, FaInfoCircle, FaPaperPlane, FaHistory,
  FaStar, FaUndoAlt, FaCheckCircle, FaQuoteLeft, FaArrowRight
} from "react-icons/fa";

const TicketDetails = () => {
  const { ticketId } = useParams();
  const { user } = useAuth();

  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Status Update State (Manager/Admin)
  const [remarks, setRemarks] = useState("");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Customer Feedback Form States
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState("");

  const role = user?.role?.toUpperCase();
  const isAdminOrManager = role === "ADMIN" || role === "MANAGER";
  const isStaff = ["ADMIN", "MANAGER", "ENGINEER"].includes(role);
  const isCustomer = role === "CUSTOMER";

  useEffect(() => {
    fetchTicket();
    fetchComments();
    fetchFeedback();
  }, [ticketId]);

  const fetchTicket = async () => {
    try {
      const res = await api.get(`/tickets/${ticketId}`);
      setTicket(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const fetchFeedback = async () => {
    try {
      const res = await api.get(`/tickets/${ticketId}/feedback`);
      setFeedback(res.data);
    } catch (err) { setFeedback(null); }
  };

  const fetchComments = async () => {
    try {
      const res = await api.get(`/tickets/comments/${ticketId}`);
      setComments(res.data);
    } catch { setComments([]); }
  };

  /* ---------- STATUS TRANSITION LOGIC (Admin/Manager Only) ---------- */
  const updateTicketStatus = async (newStatus) => {
    if (!remarks.trim()) return alert("Remarks are required to change status");
    
    try {
      setIsUpdatingStatus(true);
      await api.put("/tickets/status/status", { 
        ticketId: parseInt(ticketId), 
        newStatus, 
        performedByUserId: user.userId, 
        remarks 
      });
      setRemarks("");
      fetchTicket();
    } catch (err) {
      alert("Failed to update status");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  /* ---------- CUSTOMER ACTIONS ---------- */
  const handleFeedbackAndClose = async () => {
    if (!feedbackComment.trim()) return alert("Please provide a comment");
    try {
      await api.post(`/tickets/${ticketId}/feedback`, { rating, comment: feedbackComment });
      setShowFeedbackForm(false);
      fetchTicket();
      fetchFeedback();
    } catch (err) { console.error("Feedback failed", err); }
  };

  const handleReopen = async () => {
    const reason = prompt("Why are you reopening this ticket?");
    if (!reason) return;
    try {
      await api.put(`/tickets/${ticketId}/reopen`, { reason });
      fetchTicket(); 
    } catch (err) {
      console.error("Reopen failed", err);
    }
  };

  /* ---------- STAFF ACTIONS ---------- */
  const submitInternalComment = async () => {
    if (!commentText.trim()) return;
    try {
      await api.post("/tickets/comments", {
        ticketId, authorId: user.userId, type: "INTERNAL", message: commentText,
      });
      setCommentText("");
      fetchComments();
    } catch (err) { console.error(err); }
  };

  const renderDate = (dateArray) => {
    if (!dateArray || !Array.isArray(dateArray)) return "Processing...";
    return new Date(...dateArray).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
  };

  const getStatusColor = (status) => {
    const colors = {
      OPEN: "bg-blue-500",
      IN_PROGRESS: "bg-amber-500",
      RESOLVED: "bg-emerald-500",
      CLOSED: "bg-slate-500",
      REOPENED: "bg-rose-500"
    };
    return colors[status?.toUpperCase()] || "bg-gray-500";
  };

  if (loading) return <div className="p-20 text-center animate-pulse font-black text-slate-400">LOADING CASE...</div>;
  if (!ticket) return <div className="p-20 text-center text-rose-500 font-bold">Ticket not found</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20 p-4">
      
      {/* 1. HEADER SECTION */}
      <div className="bg-white rounded-[2rem] shadow-xl border border-slate-100 p-8 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-5">
          <div className={`p-4 rounded-2xl text-white shadow-lg ${getStatusColor(ticket.status)}`}>
            <FaTicketAlt size={28} />
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-black text-slate-900">Case #{ticket.ticketId}</h1>
              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase text-white ${getStatusColor(ticket.status)}`}>
                {ticket.status}
              </span>
            </div>
            <p className="text-slate-400 text-xs font-bold mt-1 uppercase tracking-widest">
              Created: {renderDate(ticket.createdAt)}
            </p>
          </div>
        </div>

        {/* MANAGER/ADMIN STATUS CONTROLS */}
        {isAdminOrManager && ticket.status !== "CLOSED" && (
          <div className="flex flex-col gap-3 w-full md:w-auto">
            <input 
              type="text" 
              placeholder="Enter status remarks..." 
              className="text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
            />
            <div className="flex gap-2">
              {(ticket.status === "OPEN" || ticket.status === "REOPENED") && (
                <button 
                  disabled={isUpdatingStatus}
                  onClick={() => updateTicketStatus("IN_PROGRESS")}
                  className="flex-1 bg-amber-500 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-amber-600 transition-all flex items-center justify-center gap-2"
                >
                  Start Progress <FaArrowRight />
                </button>
              )}
              {ticket.status === "IN_PROGRESS" && (
                <button 
                  disabled={isUpdatingStatus}
                  onClick={() => updateTicketStatus("RESOLVED")}
                  className="flex-1 bg-emerald-500 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-600 transition-all flex items-center justify-center gap-2"
                >
                  Mark Resolved <FaCheckCircle />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          
          {/* 2. ISSUE DESCRIPTION */}
          <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 p-8">
            <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Issue Details</h2>
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
              <p className="text-slate-700 italic">"{ticket.issueDescription}"</p>
            </div>
          </div>

          {/* 3. CLOSED FEEDBACK VIEW */}
          {ticket.status === "CLOSED" && (
            <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 p-8">
               <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <FaStar className="text-yellow-500" /> Resolution Feedback
              </h2>
              {feedback ? (
                <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 relative">
                  <div className="flex items-center gap-1 mb-3 justify-end">
                    {[...Array(5)].map((_, i) => (
                      <FaStar key={i} className={i < feedback.rating ? "text-yellow-400" : "text-slate-200"} size={18} />
                    ))}
                  </div>
                  <p className="text-slate-700 text-lg font-semibold text-center italic">"{feedback.comments || feedback.comment}"</p>
                </div>
              ) : (
                <div className="bg-slate-50 rounded-2xl p-8 border border-dashed border-slate-300 text-center font-bold italic text-slate-400">
                  Ticket was closed without feedback
                </div>
              )}
            </div>
          )}

          {/* 4. CUSTOMER RESOLVED ACTION PANEL */}
          {isCustomer && ticket.status === "RESOLVED" && (
            <div className="bg-indigo-600 rounded-[2rem] shadow-xl p-8 text-white animate-in zoom-in-95">
              <h3 className="text-xl font-black mb-4 flex items-center gap-3">
                <FaCheckCircle /> Finalize Your Case
              </h3>
              {showFeedbackForm ? (
                <div className="space-y-4">
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button key={star} onClick={() => setRating(star)} className={`transition-transform active:scale-90 ${rating >= star ? 'text-yellow-400' : 'text-indigo-400'}`}>
                        <FaStar size={28} />
                      </button>
                    ))}
                  </div>
                  <textarea 
                    className="w-full bg-white/10 border border-white/20 rounded-xl p-4 text-white outline-none focus:ring-2 focus:ring-white/20"
                    placeholder="Tell us how we did..."
                    value={feedbackComment}
                    onChange={(e) => setFeedbackComment(e.target.value)}
                  />
                  <div className="flex gap-3">
                    <button onClick={handleFeedbackAndClose} className="flex-1 bg-white text-indigo-600 py-3 rounded-xl font-black text-xs uppercase shadow-lg hover:bg-slate-100 transition-colors">Submit & Close Case</button>
                    <button onClick={() => setShowFeedbackForm(false)} className="px-6 border border-white/20 rounded-xl font-black text-[10px] uppercase">Cancel</button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-4">
                  <button onClick={() => setShowFeedbackForm(true)} className="flex-1 bg-white text-indigo-600 py-4 rounded-xl font-black text-xs uppercase shadow-xl hover:-translate-y-1 transition-all flex items-center justify-center gap-2">
                    <FaStar /> Give Feedback & Close
                  </button>
                  <button onClick={handleReopen} className="flex-1 bg-indigo-700/50 border border-white/10 text-white py-4 rounded-xl font-black text-xs uppercase hover:bg-rose-600 transition-all flex items-center justify-center gap-2">
                    <FaUndoAlt /> Reopen Ticket
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 5. INTERNAL TROUBLESHOOTING LOG (Staff Only) */}
          {isStaff && (
            <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden">
              <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
                <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <FaComments className="text-indigo-500" /> Troubleshooting Log
                </h2>
              </div>
              <div className="p-8 space-y-6 max-h-[400px] overflow-y-auto bg-slate-50/20">
                {comments.length === 0 ? (
                    <p className="text-center py-10 text-slate-400 italic text-sm font-medium">No internal comments yet.</p>
                ) : (
                    comments.map((c) => (
                    <div key={c.id || Math.random()} className="flex gap-4">
                        <div className="flex-1 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                        <div className="flex justify-between items-center mb-1">
                            <span className="text-[10px] font-black text-slate-800 uppercase tracking-tighter">{c.createdByRole} #{c.authorUserId}</span>
                            <span className="text-[9px] text-slate-400 font-bold">{renderDate(c.createdAt)}</span>
                        </div>
                        <p className="text-sm text-slate-600 font-medium">{c.message}</p>
                        </div>
                    </div>
                    ))
                )}
              </div>
              {ticket.status !== "CLOSED" && (
                <div className="p-6 bg-white border-t border-slate-100 flex gap-2">
                  <input 
                    className="flex-1 bg-slate-50 border-none rounded-xl p-4 text-sm outline-none focus:ring-2 focus:ring-indigo-500/10"
                    placeholder="Enter internal technician note..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                  />
                  <button onClick={submitInternalComment} className="p-4 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors shadow-lg active:scale-95">
                    <FaPaperPlane />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 6. SIDEBAR */}
        <div className="space-y-6">
          <div className="bg-[#0f172a] rounded-[2rem] p-8 text-white shadow-xl">
            <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6 flex items-center gap-2">
                <FaShieldAlt className="text-blue-400"/> Case Metrics
            </h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-4 border-b border-white/5">
                <span className="text-xs text-slate-400 italic">Priority</span>
                <span className={`text-xs font-black uppercase ${ticket.priority === 'CRITICAL' ? 'text-rose-400' : 'text-blue-400'}`}>{ticket.priority}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400 italic">Severity</span>
                <span className="text-xs font-black uppercase text-slate-200">{ticket.severity || 'TBD'}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-sm text-center">
            <FaHistory className="mx-auto text-slate-200 mb-2" size={32} />
            <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest">History</h3>
            <p className="text-[10px] font-medium text-slate-400 mt-2 italic">
              Opened On:<br/>
              <span className="text-slate-600 font-bold uppercase not-italic">{renderDate(ticket.createdAt)}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketDetails;