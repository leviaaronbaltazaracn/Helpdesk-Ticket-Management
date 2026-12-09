using Helpdesk.Api.Models;
using Helpdesk.Api.Services;

namespace Helpdesk.Api.GraphQL
{
    public class Mutation
    {
        public Ticket CreateTicket(
            CreateTicketRequest request,
            [Service] ITicketService ticketService)
        {
            if (string.IsNullOrWhiteSpace(request.Title))
            {
                throw new GraphQLException("Title is required.");
            }

            if (string.IsNullOrWhiteSpace(request.Description))
            {
                throw new GraphQLException("Description is required.");
            }

            return ticketService.CreateTicket(request);
        }
        public Ticket UpdateTicketStatus(
        string ticketId,
        string status,
        [Service] ITicketService ticketService)
        {
            var allowedStatuses = new[]
            {
            "Open",
            "In Progress",
            "Closed",
            "Complete"
        };

            if (!allowedStatuses.Contains(status))
            {
                throw new GraphQLException(
                    $"Invalid ticket status: {status}."
                );
            }

            var request = new UpdateTicketStatusRequest
            {
                Status = status
            };

            var updatedTicket = ticketService.UpdateTicketStatus(
                ticketId,
                request
            );

            if (updatedTicket is null)
            {
                throw new GraphQLException(
                    $"Ticket {ticketId} was not found."
                );
            }

            return updatedTicket;
        }
    }
}
