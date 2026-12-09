using Helpdesk.Api.Models;
using Helpdesk.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace Helpdesk.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TicketsController : ControllerBase
    {
        private readonly ITicketService _ticketService;

        public TicketsController(ITicketService ticketService)
        {
            _ticketService = ticketService;
        }

        // POST: api/Tickets
        [HttpPost]
        public ActionResult<Ticket> CreateTicket(
            [FromBody] CreateTicketRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Title))
            {
                return BadRequest("Title is required.");
            }

            if (string.IsNullOrWhiteSpace(request.Description))
            {
                return BadRequest("Description is required.");
            }

            var ticket = _ticketService.CreateTicket(request);

            return CreatedAtAction(
                nameof(GetTicket),
                new { id = ticket.TicketId },
                ticket);
        }

        // GET: api/Tickets
        [HttpGet]
        public ActionResult<IEnumerable<Ticket>> GetAllTickets()
        {
            var tickets = _ticketService.GetAllTickets();

            return Ok(tickets);
        }

        // GET: api/Tickets/HD-1001
        [HttpGet("{id}")]
        public ActionResult<Ticket> GetTicket(string id)
        {
            var ticket = _ticketService.GetTicketById(id);

            if (ticket == null)
            {
                return NotFound($"Ticket {id} not found.");
            }

            return Ok(ticket);
        }

        // GET: api/Tickets/status/Open
        // GET: api/Tickets/status/In%20Progress
        // GET: api/Tickets/status/Closed
        [HttpGet("status/{status}")]
        public ActionResult<IEnumerable<Ticket>> GetTicketsByStatus(
            string status)
        {
            var allowedStatuses = new[]
            {
                "Open",
                "In Progress",
                "Closed"
            };

            var normalizedStatus = allowedStatuses.FirstOrDefault(s =>
                s.Equals(
                    status,
                    StringComparison.OrdinalIgnoreCase));

            if (normalizedStatus == null)
            {
                return BadRequest(
                    "Invalid status. Allowed values: Open, In Progress, Closed.");
            }

            var tickets =
                _ticketService.GetTicketsByStatus(normalizedStatus);

            return Ok(tickets);
        }

        // PUT: api/Tickets/HD-1001/status
        [HttpPut("{id}/status")]
        public ActionResult<Ticket> UpdateTicketStatus(
            string id,
            [FromBody] UpdateTicketStatusRequest request)
        {
            var allowedStatuses = new[]
            {
                "Open",
                "In Progress",
                "Closed"
            };

            var normalizedStatus = allowedStatuses.FirstOrDefault(s =>
                s.Equals(
                    request.Status,
                    StringComparison.OrdinalIgnoreCase));

            if (normalizedStatus == null)
            {
                return BadRequest(
                    "Invalid status. Allowed values: Open, In Progress, Closed.");
            }

            request.Status = normalizedStatus;

            var ticket =
                _ticketService.UpdateTicketStatus(id, request);

            if (ticket == null)
            {
                return NotFound($"Ticket {id} not found.");
            }

            return Ok(ticket);
        }
    }
}