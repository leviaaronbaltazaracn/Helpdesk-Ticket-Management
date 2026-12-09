import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import "./App.css";
import AddTicket from "./AddTicket";

const GRAPHQL_URL =
  "https://localhost:7283/graphql";

function App() {
  const [tickets, setTickets] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState("All");

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] =
    useState(false);

  const [
    updatingTicketId,
    setUpdatingTicketId,
  ] = useState("");

  const [showAddTicket, setShowAddTicket] =
    useState(false);

  const [error, setError] = useState("");

  const [
    successMessage,
    setSuccessMessage,
  ] = useState("");

  const executeGraphQL = useCallback(
    async (query, variables = {}) => {
      const response = await fetch(
        GRAPHQL_URL,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            query,
            variables,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          `HTTP error: ${response.status}`
        );
      }

      const result = await response.json();

      if (result.errors?.length) {
        const graphQLError = result.errors
          .map((item) => item.message)
          .join(", ");

        throw new Error(graphQLError);
      }

      return result.data;
    },
    []
  );

  const fetchTickets = useCallback(
    async () => {
      const query = `
        query GetTickets {
          tickets {
            ticketId
            title
            description
            affectedSystem
            priority
            status
            createdAt
          }
        }
      `;

      try {
        setLoading(true);
        setError("");

        const data = await executeGraphQL(query);

        setTickets(data?.tickets ?? []);
      } catch (err) {
        console.error(
          "Failed to fetch tickets:",
          err
        );

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load tickets."
        );
      } finally {
        setLoading(false);
      }
    },
    [executeGraphQL]
  );

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  async function handleCreateTicket(
    ticketForm
  ) {
    setError("");
    setSuccessMessage("");

    const request = {
      title: ticketForm.title.trim(),
      description:
        ticketForm.description.trim(),
      affectedSystem:
        ticketForm.affectedSystem.trim(),
      priority: ticketForm.priority,
    };

    if (!request.title) {
      setError("Ticket title is required.");
      return false;
    }

    if (!request.description) {
      setError(
        "Ticket description is required."
      );

      return false;
    }

    if (!request.affectedSystem) {
      setError(
        "Affected system is required."
      );

      return false;
    }

    const mutation = `
      mutation CreateTicket(
        $request: CreateTicketRequestInput!
      ) {
        createTicket(request: $request) {
          ticketId
          title
          description
          affectedSystem
          priority
          status
          createdAt
        }
      }
    `;

    try {
      setCreating(true);

      const data = await executeGraphQL(
        mutation,
        {
          request,
        }
      );

      const createdTicket =
        data?.createTicket;

      if (!createdTicket) {
        throw new Error(
          "The API did not return the created ticket."
        );
      }

      setTickets((currentTickets) => [
        createdTicket,
        ...currentTickets,
      ]);

      setSuccessMessage(
        `Ticket ${createdTicket.ticketId} was created successfully.`
      );

      return true;
    } catch (err) {
      console.error(
        "Failed to create ticket:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Unable to create ticket."
      );

      return false;
    } finally {
      setCreating(false);
    }
  }

  async function handleStatusChange(
    ticketId,
    newStatus
  ) {
    setError("");
    setSuccessMessage("");

    const mutation = `
      mutation UpdateTicketStatus(
        $ticketId: String!
        $status: String!
      ) {
        updateTicketStatus(
          ticketId: $ticketId
          status: $status
        ) {
          ticketId
          title
          description
          affectedSystem
          priority
          status
          createdAt
        }
      }
    `;

    try {
      setUpdatingTicketId(ticketId);

      const data = await executeGraphQL(
        mutation,
        {
          ticketId,
          status: newStatus,
        }
      );

      const updatedTicket =
        data?.updateTicketStatus;

      if (!updatedTicket) {
        throw new Error(
          "The API did not return the updated ticket."
        );
      }

      setTickets((currentTickets) =>
        currentTickets.map((ticket) =>
          ticket.ticketId ===
          updatedTicket.ticketId
            ? updatedTicket
            : ticket
        )
      );

      setSuccessMessage(
        `Ticket ${ticketId} was updated to ${newStatus}.`
      );
    } catch (err) {
      console.error(
        "Failed to update status:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Unable to update ticket status."
      );
    } finally {
      setUpdatingTicketId("");
    }
  }

  function openCreateTicketModal() {
    setError("");
    setSuccessMessage("");
    setShowAddTicket(true);
  }

  function closeCreateTicketModal() {
    if (!creating) {
      setShowAddTicket(false);
    }
  }

  const filteredTickets = useMemo(() => {
    const keyword =
      search.trim().toLowerCase();

    return tickets.filter((ticket) => {
      const matchesSearch =
        !keyword ||
        ticket.ticketId
          ?.toLowerCase()
          .includes(keyword) ||
        ticket.title
          ?.toLowerCase()
          .includes(keyword) ||
        ticket.affectedSystem
          ?.toLowerCase()
          .includes(keyword);

      const matchesStatus =
        statusFilter === "All" ||
        ticket.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [tickets, search, statusFilter]);

  const ticketStats = useMemo(
    () => ({
      total: tickets.length,

      open: tickets.filter(
        (ticket) =>
          ticket.status === "Open"
      ).length,

      inProgress: tickets.filter(
        (ticket) =>
          ticket.status === "In Progress"
      ).length,

      closed: tickets.filter(
        (ticket) =>
          ticket.status === "Closed"
      ).length,

      complete: tickets.filter(
        (ticket) =>
          ticket.status === "Complete"
      ).length,
    }),
    [tickets]
  );

  const getPriorityClass = (priority) =>
    `badge priority-${
      priority?.toLowerCase() ?? "unknown"
    }`;

  const getStatusClass = (status) =>
    `badge status-${
      status
        ?.toLowerCase()
        .replaceAll(" ", "-") ??
      "unknown"
    }`;

  return (
    <div className="app">
      <aside className="sidebar">
        <div>
          <div className="brand">
            <div className="brand-icon">
              H
            </div>

            <div>
              <h2>Helpdesk</h2>
              <span>Support Portal</span>
            </div>
          </div>

          <nav>
            <button
              type="button"
              className="nav-item active"
            >
              Dashboard
            </button>

            <button
              type="button"
              className="nav-item"
            >
              Tickets
            </button>

            <button
              type="button"
              className="nav-item"
            >
              Knowledge Base
            </button>

            <button
              type="button"
              className="nav-item"
            >
              Reports
            </button>
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="avatar">
            LA
          </div>

          <div>
            <strong>
              Support Agent
            </strong>

            <span>
              Helpdesk Team
            </span>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="header">
          <div>
            <h1>
              Helpdesk Dashboard
            </h1>

            <p>
              Monitor and manage support tickets.
            </p>
          </div>

          <div className="header-actions">
            <button
              type="button"
              className="primary-button"
              onClick={openCreateTicketModal}
            >
              + Create New Ticket
            </button>

            <button
              type="button"
              className="secondary-button"
              onClick={fetchTickets}
              disabled={loading}
            >
              {loading
                ? "Refreshing..."
                : "Refresh"}
            </button>
          </div>
        </header>

        <section className="stats">
          <StatCard
            label="Total Tickets"
            value={ticketStats.total}
            type="total"
          />

          <StatCard
            label="Open"
            value={ticketStats.open}
            type="open"
          />

          <StatCard
            label="In Progress"
            value={ticketStats.inProgress}
            type="progress"
          />

          <StatCard
            label="Closed"
            value={ticketStats.closed}
            type="closed"
          />

          <StatCard
            label="Complete"
            value={ticketStats.complete}
            type="complete"
          />
        </section>

        {error && (
          <div
            className="alert alert-error"
            role="alert"
          >
            <span>{error}</span>

            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Close error message"
            >
              ×
            </button>
          </div>
        )}

        {successMessage && (
          <div
            className="alert alert-success"
            role="status"
          >
            <span>{successMessage}</span>

            <button
              type="button"
              onClick={() =>
                setSuccessMessage("")
              }
              aria-label="Close success message"
            >
              ×
            </button>
          </div>
        )}

        <section className="ticket-panel">
          <div className="panel-header">
            <div>
              <h2>Tickets</h2>

              <p>
                Tickets loaded from the Helpdesk
                GraphQL API.
              </p>
            </div>

            <div className="ticket-count">
              {filteredTickets.length}
              {filteredTickets.length === 1
                ? " ticket"
                : " tickets"}
            </div>
          </div>

          <div className="toolbar">
            <input
              type="search"
              placeholder="Search ticket ID, title, or system..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value
                )
              }
              aria-label="Filter tickets by status"
            >
              <option value="All">
                All statuses
              </option>

              <option value="Open">
                Open
              </option>

              <option value="In Progress">
                In Progress
              </option>

              <option value="Closed">
                Closed
              </option>

              <option value="Complete">
                Complete
              </option>
            </select>
          </div>

          {loading && (
            <div className="empty-state">
              <div className="loading-spinner" />

              <p>Loading tickets...</p>
            </div>
          )}

          {!loading && (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Ticket</th>
                    <th>Title</th>
                    <th>System</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Update Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredTickets.map(
                    (ticket) => (
                      <tr
                        key={ticket.ticketId}
                      >
                        <td className="ticket-id">
                          {ticket.ticketId}
                        </td>

                        <td>
                          <strong>
                            {ticket.title}
                          </strong>

                          {ticket.description && (
                            <div className="ticket-description">
                              {ticket.description}
                            </div>
                          )}
                        </td>

                        <td>
                          {ticket.affectedSystem ||
                            "-"}
                        </td>

                        <td>
                          <span
                            className={getPriorityClass(
                              ticket.priority
                            )}
                          >
                            {ticket.priority}
                          </span>
                        </td>

                        <td>
                          <span
                            className={getStatusClass(
                              ticket.status
                            )}
                          >
                            {ticket.status}
                          </span>
                        </td>

                        <td>
                          {ticket.createdAt
                            ? new Date(
                                ticket.createdAt
                              ).toLocaleDateString()
                            : "-"}
                        </td>

                        <td>
                          <div className="status-update-container">
                            <select
                              className="status-select"
                              value={ticket.status}
                              disabled={
                                updatingTicketId ===
                                ticket.ticketId
                              }
                              onChange={(event) =>
                                handleStatusChange(
                                  ticket.ticketId,
                                  event.target.value
                                )
                              }
                            >
                              <option value="Open">
                                Open
                              </option>

                              <option value="In Progress">
                                In Progress
                              </option>

                              <option value="Closed">
                                Closed
                              </option>

                              <option value="Complete">
                                Complete
                              </option>
                            </select>

                            {updatingTicketId ===
                              ticket.ticketId && (
                              <span className="updating-text">
                                Updating...
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>

              {filteredTickets.length === 0 && (
                <div className="empty-state">
                  <div className="empty-state-icon">
                    🎫
                  </div>

                  <h3>No tickets found</h3>

                  <p>
                    Create a new ticket or change
                    the current search filters.
                  </p>

                  <button
                    type="button"
                    className="primary-button"
                    onClick={openCreateTicketModal}
                  >
                    + Create New Ticket
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      {showAddTicket && (
        <AddTicket
          onCreateTicket={handleCreateTicket}
          onCancel={closeCreateTicketModal}
          creating={creating}
        />
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  type,
}) {
  return (
    <div
      className={`stat-card ${type}`}
    >
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export default App;