import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const TicketStatusActions = ({ ticket, onUpdated }) => {
  const { user } = useAuth();
  const role = user?.role;

  const updateStatus = async (nextStatus) => {
    await api.put("/tickets/status/status", {
      ticketId: ticket.ticketId,
      newStatus: nextStatus
    });
    onUpdated();
  };

  // CUSTOMER → no actions
  if (role === "CUSTOMER") return null;

  // ENGINEER → only IN_PROGRESS → RESOLVED
  if (role === "ENGINEER") {
    if (ticket.status === "IN_PROGRESS") {
      return (
        <button
          onClick={() => updateStatus("RESOLVED")}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          Mark as Resolved
        </button>
      );
    }
    return null;
  }

  // MANAGER / ADMIN
  if (role === "MANAGER" || role === "ADMIN") {
    return (
      <div className="flex gap-2 flex-wrap">
        {ticket.status !== "IN_PROGRESS" && (
          <button
            onClick={() => updateStatus("IN_PROGRESS")}
            className="bg-yellow-500 text-white px-3 py-1 rounded"
          >
            Move to In Progress
          </button>
        )}

        {ticket.status !== "RESOLVED" && (
          <button
            onClick={() => updateStatus("RESOLVED")}
            className="bg-green-600 text-white px-3 py-1 rounded"
          >
            Resolve
          </button>
        )}

        {ticket.status !== "CLOSED" && (
          <button
            onClick={() => updateStatus("CLOSED")}
            className="bg-gray-700 text-white px-3 py-1 rounded"
          >
            Close
          </button>
        )}
      </div>
    );
  }

  return null;
};

export default TicketStatusActions;
