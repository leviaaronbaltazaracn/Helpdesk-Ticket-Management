using Helpdesk.Api.Models;

namespace Helpdesk.Api.Repositories
{
    public class TicketRepository: ITicketRepository
    {
        private readonly List<Ticket> _tickets = new();

        public IEnumerable<Ticket> GetAll()
        {
            return _tickets;
        }

        public Ticket? GetById(string ticketId)
        {
            return _tickets.FirstOrDefault(ticket =>
                ticket.TicketId.Equals(
                    ticketId,
                    StringComparison.OrdinalIgnoreCase));
        }

        public IEnumerable<Ticket> GetByStatus(string status)
        {
            return _tickets
                .Where(ticket =>
                    ticket.Status.Equals(
                        status,
                        StringComparison.OrdinalIgnoreCase))
                .ToList();
        }

        public Ticket Add(Ticket ticket)
        {
            _tickets.Add(ticket);

            return ticket;
        }

        public Ticket? Update(Ticket ticket)
        {
            var existingTicket =
                GetById(ticket.TicketId);

            if (existingTicket == null)
            {
                return null;
            }

            existingTicket.Title =
                ticket.Title;

            existingTicket.Description =
                ticket.Description;

            existingTicket.AffectedSystem =
                ticket.AffectedSystem;

            existingTicket.Priority =
                ticket.Priority;

            existingTicket.Status =
                ticket.Status;

            return existingTicket;
        }
    
}
}
