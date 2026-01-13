import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { 
  FaTicketAlt, FaPlusCircle, FaRobot, FaChartLine, 
  FaClipboardList, FaSignOutAlt, FaShieldAlt,
  FaUserPlus // Added icon for registration
} from "react-icons/fa";

const Sidebar = () => {
  const { user, logout } = useAuth();
  const role = user?.role;

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
      isActive
        ? "bg-blue-600 text-white shadow-lg shadow-blue-900/50 scale-105"
        : "hover:bg-gray-800 text-gray-400 hover:text-white"
    }`;

  return (
    <div className="w-72 bg-[#0f172a] text-white flex flex-col h-screen border-r border-gray-800">
      {/* Brand Logo */}
      <div className="p-6 mb-4">
        <div className="flex items-center gap-3 bg-gradient-to-br from-blue-500 to-indigo-600 p-3 rounded-2xl shadow-xl">
          <FaShieldAlt className="text-2xl" />
          <h2 className="text-xl font-black tracking-tighter uppercase">Nexus Support</h2>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 space-y-2 overflow-y-auto custom-scrollbar">
        <p className="text-[10px] uppercase font-bold text-gray-500 px-4 mb-2 tracking-widest">Main Menu</p>
        
        {/* CUSTOMER / AGENT */}
        {(role === "CUSTOMER" || role === "AGENT") && (
          <>
            <NavLink to="/dashboard/tickets" className={linkClass}>
              <FaTicketAlt /> <span>My Tickets</span>
            </NavLink>
            <NavLink to="/dashboard/tickets/create" className={linkClass}>
              <FaPlusCircle /> <span>Create Ticket</span>
            </NavLink>
          </>
        )}

        {/* AI CHAT */}
        {role === "CUSTOMER" && (
          <NavLink to="/dashboard/chat" className={linkClass}>
            <FaRobot /> <span>AI Support Chat</span>
          </NavLink>
        )}

        {/* ENGINEER */}
        {role === "ENGINEER" && (
          <NavLink to="/dashboard/tickets" className={linkClass}>
            <FaClipboardList /> <span>Assigned Tasks</span>
          </NavLink>
        )}

        {/* MANAGER / ADMIN */}
        {(role === "MANAGER" || role === "ADMIN") && (
          <>
            <p className="text-[10px] uppercase font-bold text-gray-500 px-4 mt-6 mb-2 tracking-widest">Management</p>
            <NavLink to="/dashboard/manager" className={linkClass}>
              <FaChartLine /> <span>Insights</span>
            </NavLink>
            <NavLink to="/dashboard/manager/tickets" className={linkClass}>
              <FaTicketAlt /> <span>Global Queue</span>
            </NavLink>
          </>
        )}

        {/* ADMIN ONLY - Registration Section */}
        {role === "ADMIN" && (
          <>
            <p className="text-[10px] uppercase font-bold text-gray-500 px-4 mt-6 mb-2 tracking-widest">Administration</p>
            <NavLink to="/dashboard/register" className={linkClass}>
              <FaUserPlus /> <span>Onboard User</span>
            </NavLink>
          </>
        )}
      </nav>

      {/* Logout & User Info */}
      <div className="p-4 bg-gray-900/50 mt-auto border-t border-gray-800">
        <div className="px-4 mb-4">
          <p className="text-xs font-bold text-gray-400">Logged in as:</p>
          <p className="text-sm font-black text-blue-400 uppercase tracking-tighter">{role}</p>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all font-bold text-sm"
        >
          <FaSignOutAlt /> Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;