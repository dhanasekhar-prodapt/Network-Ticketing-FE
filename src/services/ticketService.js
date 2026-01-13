import api from "../api/axios";


export const getMyTickets = (user) => {
  if (user.role === "CUSTOMER") {
    return api.get(`/tickets/creator/${user.userId}`);
  }
  return api.get("/tickets?page=0&size=20");
};

export const reopenTicket = (ticketId, reason) => {
  return api.put(`/tickets/${ticketId}/reopen`, { reason });
};

export const submitFeedback = (ticketId, rating, comment) => {
  return api.post(`/feedback`, {
    ticketId,
    rating,
    comment
  });
};

