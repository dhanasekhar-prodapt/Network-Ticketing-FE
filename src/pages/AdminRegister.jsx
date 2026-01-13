import { useState } from "react";
import api from "../api/axios";
import { 
  UserPlus, 
  Mail, 
  Lock, 
  Phone, 
  MapPin, 
  ShieldCheck, 
  Send,
  UserCircle
} from "lucide-react";

const AdminRegister = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "CUSTOMER",
    contactNumber: "",
    location: "",
    otp: ""
  });

  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const roles = ["CUSTOMER", "AGENT", "ENGINEER", "MANAGER"];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const sendOtp = async () => {
    if (!formData.email) return setMessage({ type: "error", text: "Email is required to send OTP" });
    setLoading(true);
    try {
      await api.post("/auth/send-otp", { email: formData.email });
      setOtpSent(true);
      setMessage({ type: "success", text: "OTP sent to user's email!" });
    } catch (err) {
      setMessage({ type: "error", text: "Failed to send OTP. Try again." });
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/auth/register", formData);
      setMessage({ type: "success", text: `Successfully registered ${formData.name} as ${formData.role}!` });
      // Reset form
      setFormData({ name: "", email: "", password: "", role: "CUSTOMER", contactNumber: "", location: "", otp: "" });
      setOtpSent(false);
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data || "Registration failed" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-10 p-8 bg-white rounded-[2rem] shadow-xl border border-slate-100">
      <div className="flex items-center gap-4 mb-8">
        <div className="p-3 bg-indigo-600 rounded-2xl text-white shadow-lg shadow-indigo-200">
          <UserPlus size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Onboard New User</h1>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Admin Control Panel</p>
        </div>
      </div>

      {message.text && (
        <div className={`mb-6 p-4 rounded-xl text-sm font-bold ${message.type === "success" ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleRegister} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Name */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Full Name</label>
            <div className="relative">
              <UserCircle className="absolute left-4 top-3.5 text-slate-300" size={18} />
              <input name="name" value={formData.name} onChange={handleChange} required className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all text-sm" placeholder="John Doe" />
            </div>
          </div>

          {/* Role Selection */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Assign Role</label>
            <div className="relative">
              <ShieldCheck className="absolute left-4 top-3.5 text-slate-300" size={18} />
              <select name="role" value={formData.role} onChange={handleChange} className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 appearance-none text-sm font-bold text-slate-700">
                {roles.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Email & OTP Row */}
        <div className="space-y-2">
          <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Email Address</label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Mail className="absolute left-4 top-3.5 text-slate-300" size={18} />
              <input type="email" name="email" value={formData.email} onChange={handleChange} required className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all text-sm" placeholder="user@company.com" />
            </div>
            <button type="button" onClick={sendOtp} disabled={loading || otpSent} className="px-4 bg-indigo-50 text-indigo-600 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-100 disabled:opacity-50 transition-all">
              {otpSent ? "Sent" : "Send OTP"}
            </button>
          </div>
        </div>

        {/* OTP Input */}
        <div className="space-y-2">
          <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Verification Code</label>
          <div className="relative">
            <Lock className="absolute left-4 top-3.5 text-slate-300" size={18} />
            <input name="otp" value={formData.otp} onChange={handleChange} required className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all text-sm tracking-[0.5em] font-black" placeholder="000000" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Contact */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Contact Number</label>
            <div className="relative">
              <Phone className="absolute left-4 top-3.5 text-slate-300" size={18} />
              <input name="contactNumber" value={formData.contactNumber} onChange={handleChange} className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all text-sm" placeholder="+1 234..." />
            </div>
          </div>

          {/* Location */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Branch/Location</label>
            <div className="relative">
              <MapPin className="absolute left-4 top-3.5 text-slate-300" size={18} />
              <input name="location" value={formData.location} onChange={handleChange} className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all text-sm" placeholder="New York" />
            </div>
          </div>
        </div>

        {/* Password */}
        <div className="space-y-2 pb-4">
          <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Default Password</label>
          <div className="relative">
            <Lock className="absolute left-4 top-3.5 text-slate-300" size={18} />
            <input type="password" name="password" value={formData.password} onChange={handleChange} required className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all text-sm" placeholder="••••••••" />
          </div>
        </div>

        <button type="submit" disabled={loading} className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-slate-200 hover:bg-black hover:-translate-y-1 transition-all flex items-center justify-center gap-2">
          <Send size={16} /> Create User Account
        </button>
      </form>
    </div>
  );
};

export default AdminRegister;