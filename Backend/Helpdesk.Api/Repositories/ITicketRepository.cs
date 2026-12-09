using Helpdesk.Api.Models;

namespace Helpdesk.Api.Repositories
{
    public interface ITicketRepository
    {
        IEnumerable<Ticket> GetAll();

        Ticket? GetById(string ticketId);

        IEnumerable<Ticket> GetByStatus(string status);

        Ticket Add(Ticket ticket);

        Ticket? Update(Ticket ticket);
    }
}
