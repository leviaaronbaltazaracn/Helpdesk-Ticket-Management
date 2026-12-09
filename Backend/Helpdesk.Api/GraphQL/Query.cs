using Helpdesk.Api.Models;
using Helpdesk.Api.Services;

namespace Helpdesk.Api.GraphQL
{
    public class Query
    {
        public IEnumerable<Ticket> GetTickets(
            [Service] ITicketService ticketService)
        {
            return ticketService.GetAllTickets();
        }

        public Ticket? GetTicket(
            string id,
            [Service] ITicketService ticketService)
        {
            return ticketService.GetTicketById(id);
        }

        public IEnumerable<Ticket> GetTicketsByStatus(
            string status,
            [Service] ITicketService ticketService)
        {
            return ticketService.GetTicketsByStatus(status);
        }
    }
}