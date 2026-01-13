import { useState, useRef, useEffect } from "react";
import api from "../api/axios";
import { FaRobot, FaUser, FaLightbulb, FaTools, FaPaperPlane, FaChevronRight } from "react-icons/fa";

const CustomerBotChat = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [category, setCategory] = useState("GENERAL");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, loading]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMsg = {
      sender: "USER",
      text: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await api.post("/ai/chat", {
        message: userMsg.text,
        category: category,
      });

      let botContent = "I'm sorry, I couldn't process that request.";
      if (res.data?.reply) {
        try {
          botContent = JSON.parse(res.data.reply);
        } catch (e) {
          botContent = res.data.reply;
        }
      }

      setMessages((prev) => [...prev, {
        sender: "BOT",
        text: botContent,
        timestamp: new Date(),
      }]);
    } catch (err) {
      setMessages((prev) => [...prev, {
        sender: "BOT",
        text: "System Offline. Please check your connection and try again.",
        timestamp: new Date(),
      }]);
    } finally {
      setLoading(false);
    }
  };

  const BotResponse = ({ content }) => {
    if (typeof content === "string") {
      return <p className="leading-relaxed whitespace-pre-wrap">{content}</p>;
    }

    return (
      <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
        {content.troubleshooting_steps && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-blue-600 font-bold text-[10px] uppercase tracking-[0.15em] mb-2">
              <FaTools className="animate-pulse" /> Suggested Fixes
            </div>
            
            <div className="grid gap-2">
              {content.troubleshooting_steps.map((step, idx) => {
                // Handle both String array and Object array formats
                const actionText = typeof step === 'string' ? step : step.action;
                const stepNum = typeof step === 'object' ? step.step : idx + 1;

                return (
                  <div key={idx} className="flex items-center gap-3 bg-white border border-gray-100 p-3 rounded-xl shadow-sm hover:border-blue-300 transition-all hover:shadow-md group">
                    <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center bg-blue-50 text-blue-600 rounded-lg text-xs font-black border border-blue-100 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                      {stepNum}
                    </div>
                    <p className="text-gray-700 font-medium text-xs leading-snug">
                      {actionText}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {content.additional_info && (
          <div className="relative overflow-hidden bg-gradient-to-br from-amber-50 to-orange-50 p-3 rounded-xl border border-amber-100 text-[11px] text-amber-900 flex gap-3 items-start shadow-inner">
            <div className="bg-white p-1.5 rounded-lg shadow-sm">
                <FaLightbulb className="text-amber-500" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold uppercase text-[9px] tracking-wider opacity-60">Pro Tip</span>
              <span className="leading-normal font-medium">{content.additional_info}</span>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-2xl mx-auto bg-white shadow-[0_20px_50px_rgba(8,_112,_184,_0.1)] rounded-3xl overflow-hidden flex flex-col h-[85vh] border border-gray-100 mt-4">
      {/* HEADER */}
      <div className="bg-gradient-to-r from-blue-700 to-blue-500 p-5 text-white flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 shadow-inner">
              <FaRobot size={24} />
            </div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 border-4 border-blue-600 rounded-full"></div>
          </div>
          <div>
            <h1 className="font-extrabold text-lg tracking-tight">Support AI</h1>
            <div className="flex items-center gap-2">
              <span className="text-[10px] bg-blue-400/30 px-2 py-0.5 rounded-full backdrop-blur-sm border border-white/10">v2.4 Active</span>
            </div>
          </div>
        </div>
      </div>

      {/* CHAT AREA */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-8 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px]">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-4 opacity-40">
            <div className="p-6 bg-gray-50 rounded-full">
                <FaRobot size={48} className="text-gray-300" />
            </div>
            <p className="text-sm font-medium italic">Describe your issue to begin troubleshooting...</p>
          </div>
        )}

        {messages.map((msg, index) => (
          <div key={index} className={`flex w-full animate-in fade-in duration-300 ${msg.sender === "USER" ? "justify-end" : "justify-start"}`}>
            <div className={`flex gap-3 max-w-[85%] ${msg.sender === "USER" ? "flex-row-reverse" : ""}`}>
              <div className={`flex-shrink-0 w-10 h-10 rounded-2xl flex items-center justify-center shadow-md transition-transform hover:scale-110 ${
                msg.sender === "USER" ? "bg-blue-600 text-white" : "bg-white text-blue-600 border border-gray-100"
              }`}>
                {msg.sender === "USER" ? <FaUser size={16} /> : <FaRobot size={20} />}
              </div>

              <div className={`relative p-4 rounded-2xl shadow-sm text-sm ${
                msg.sender === "USER" 
                  ? "bg-blue-600 text-white rounded-tr-none" 
                  : "bg-gray-50 text-gray-800 rounded-tl-none border border-gray-100"
              }`}>
                {msg.sender === "BOT" ? <BotResponse content={msg.text} /> : <p className="font-medium">{msg.text}</p>}
                <div className={`text-[9px] mt-2 font-bold uppercase tracking-tighter opacity-40 ${msg.sender === "USER" ? "text-right" : "text-left"}`}>
                   {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-3 ml-12">
            <div className="flex gap-1.5 p-3 bg-gray-100 rounded-2xl rounded-tl-none border border-gray-200">
              <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
              <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
              <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></span>
            </div>
          </div>
        )}
      </div>

      {/* INPUT AREA */}
      <div className="p-6 bg-white border-t border-gray-100">
        <div className="flex items-center gap-3 bg-gray-50 p-2 rounded-2xl border border-gray-200 focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-50 transition-all">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="text-[10px] font-black uppercase tracking-widest border-none bg-white shadow-sm rounded-xl px-3 py-2 focus:ring-0 cursor-pointer hover:bg-gray-100 transition-all text-blue-600"
          >
            <option value="GENERAL">General</option>
            <option value="NETWORK">Network</option>
            <option value="SOFTWARE">Software</option>
            <option value="HARDWARE">Hardware</option>
          </select>
          
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe your issue..."
            className="flex-1 border-none bg-transparent py-3 text-sm focus:ring-0 font-medium placeholder:text-gray-400"
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          />
          
          <button
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            className="p-4 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:bg-gray-200 transition-all shadow-lg hover:shadow-blue-200 flex items-center justify-center group"
          >
            <FaPaperPlane size={16} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
          </button>
        </div>
        <p className="text-[10px] text-gray-400 text-center mt-3 font-medium">
          Powered by Generative AI • Smart Ticketing System
        </p>
      </div>
    </div>
  );
};

export default CustomerBotChat;