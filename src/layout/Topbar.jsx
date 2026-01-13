import { useAuth } from "../context/AuthContext";
import { FaBell, FaUserCircle, FaSearch } from "react-icons/fa";

const Topbar = () => {
  const { user } = useAuth();

  return (
    <div className="h-20 bg-white/80 backdrop-blur-md border-b border-gray-100 px-8 flex justify-between items-center sticky top-0 z-10">
      {/* Search Bar - Aesthetic only */}
      <div className="relative w-96 hidden md:block">
        <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
        <input 
          type="text" 
          placeholder="Search tickets, docs..." 
          className="w-full bg-gray-100 border-none rounded-xl py-2 pl-10 text-sm focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      <div className="flex items-center gap-6">
        <button className="relative p-2 text-gray-400 hover:text-blue-600 transition-colors">
          <FaBell size={20} />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
        </button>

        <div className="h-8 w-[1px] bg-gray-200"></div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-xs font-bold text-gray-900 leading-none">Logged in as</p>
            <p className="text-[10px] font-medium text-blue-600 uppercase tracking-tighter mt-1">
              {user?.role}
            </p>
          </div>
          <div className="p-1 border-2 border-blue-100 rounded-full">
            <FaUserCircle className="text-3xl text-gray-300" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Topbar;