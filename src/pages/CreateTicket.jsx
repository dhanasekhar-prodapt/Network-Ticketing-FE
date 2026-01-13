import { useState } from "react";
import api from "../api/axios"; // Using your api instance
import { useAuth } from "../context/AuthContext";
import { FaTicketAlt, FaUserCircle, FaExclamationTriangle, FaCheckCircle, FaMagic } from "react-icons/fa";

const CreateTicket = () => {
  const { user } = useAuth();
  const isAgent = user?.role === "AGENT";

  const [description, setDescription] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const createdByUserId = isAgent ? customerId : user.userId;

    if (!createdByUserId) {
      setError("A Customer ID is required to create a ticket on their behalf.");
      return;
    }
    if (!description.trim() || description.length < 10) {
      setError("Please provide a more detailed description (at least 10 characters).");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      // Pointing to your likely endpoint
      await api.post("/tickets", {
        createdByUserId,
        issueDescription: description,
      });

      setSuccess("Ticket created successfully! Our AI is now categorizing it.");
      setDescription("");
      setCustomerId("");
    } catch (err) {
      setError(err.response?.data?.message || "Internal Server Error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900 flex items-center gap-3">
          <FaTicketAlt className="text-blue-600" /> New Support Request
        </h1>
        <p className="text-gray-500 mt-2">
          Fill in the details below. Our system will use AI to analyze priority and assign the right expert.
        </p>
      </div>

      <div className="bg-white rounded-3xl shadow-xl shadow-blue-900/5 border border-gray-100 overflow-hidden">
        {/* Status Messages */}
        {success && (
          <div className="bg-emerald-50 border-b border-emerald-100 p-4 flex items-center gap-3 text-emerald-700 animate-in fade-in zoom-in duration-300">
            <FaCheckCircle className="text-xl" />
            <span className="font-medium">{success}</span>
          </div>
        )}

        {error && (
          <div className="bg-rose-50 border-b border-rose-100 p-4 flex items-center gap-3 text-rose-700 animate-in fade-in slide-in-from-top-2">
            <FaExclamationTriangle className="text-xl" />
            <span className="font-medium">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {/* AGENT ONLY SECTION */}
          {isAgent && (
            <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 space-y-3">
              <label className="flex items-center gap-2 text-sm font-bold text-blue-900 uppercase tracking-wider">
                <FaUserCircle /> Customer Identification
              </label>
              <input
                type="number"
                className="w-full bg-white border-none rounded-xl p-4 text-sm focus:ring-2 focus:ring-blue-500 shadow-sm"
                placeholder="Enter the Customer's User ID..."
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
              />
              <p className="text-[10px] text-blue-600 font-medium italic">
                Note: You are creating this ticket as an Agent.
              </p>
            </div>
          )}

          {/* DESCRIPTION SECTION */}
          <div className="space-y-3">
            <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider ml-1">
              Issue Description
            </label>
            <div className="relative">
              <textarea
                className="w-full bg-gray-50 border-2 border-gray-50 rounded-2xl p-4 text-gray-800 placeholder:text-gray-400 focus:bg-white focus:border-blue-500 focus:ring-0 transition-all min-h-[200px] text-base"
                placeholder="Provide as much detail as possible. E.g., 'The office Wi-Fi is dropping every 5 minutes on the 3rd floor...'"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>

          {/* AI INFO CARD */}
          <div className="flex items-start gap-4 p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100/50">
            <div className="bg-white p-2 rounded-lg shadow-sm">
              <FaMagic className="text-indigo-600 animate-pulse" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-indigo-900 uppercase tracking-widest">Smart Processing Active</h4>
              <p className="text-[11px] text-indigo-700/80 leading-relaxed mt-1">
                Your description will be processed to determine **Severity, Priority, Category,** and **SLA** automatically.
              </p>
            </div>
          </div>

          {/* SUBMIT BUTTON */}
          <div className="pt-4">
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-4 rounded-2xl font-bold text-lg transition-all flex items-center justify-center gap-3 shadow-lg ${
                loading 
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed" 
                  : "bg-blue-600 text-white hover:bg-blue-700 hover:shadow-blue-500/30 active:scale-[0.98]"
              }`}
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
                  Analyzing & Creating...
                </>
              ) : (
                "Launch Ticket"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTicket;