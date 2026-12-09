using Helpdesk.Api.Models;
using Helpdesk.Api.Repositories;

namespace Helpdesk.Api.Services
{
    public class TicketService : ITicketService
    {
        private readonly ITicketRepository _ticketRepository;

        private int _ticketNumber = 1000;

        public TicketService(
            ITicketRepository ticketRepository)
        {
            _ticketRepository = ticketRepository;
        }

        public IEnumerable<Ticket> GetAllTickets()
        {
            return _ticketRepository.GetAll();
        }

        public Ticket? GetTicketById(string id)
        {
            return _ticketRepository.GetById(id);
        }

        public IEnumerable<Ticket> GetTicketsByStatus(
            string status)
        {
            return _ticketRepository.GetByStatus(status);
        }

        public Ticket CreateTicket(
            CreateTicketRequest request)
        {
            var ticketNumber =
                Interlocked.Increment(
                    ref _ticketNumber);

            var ticket = new Ticket
            {
                TicketId = $"HD-{ticketNumber}",
                Title = request.Title,
                Description = request.Description,
                AffectedSystem =
                    request.AffectedSystem,
                Priority = request.Priority,
                Status = "Open",
                CreatedAt = DateTime.UtcNow
            };

            return _ticketRepository.Add(ticket);
        }

        public Ticket? UpdateTicketStatus(
            string id,
            UpdateTicketStatusRequest request)
        {
            var ticket =
                _ticketRepository.GetById(id);

            if (ticket == null)
            {
                return null;
            }

            ticket.Status = request.Status;

            return _ticketRepository.Update(ticket);
        }
    }
}