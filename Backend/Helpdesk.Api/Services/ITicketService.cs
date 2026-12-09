using Helpdesk.Api.Models;

namespace Helpdesk.Api.Services
{
    public interface ITicketService
    {
        IEnumerable<Ticket> GetAllTickets();

        Ticket? GetTicketById(string id);

        IEnumerable<Ticket> GetTicketsByStatus(string status);

        Ticket CreateTicket(CreateTicketRequest request);

        Ticket? UpdateTicketStatus(
            string id,
            UpdateTicketStatusRequest request);
    }
}
