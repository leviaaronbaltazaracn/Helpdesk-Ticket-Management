import { useEffect, useState } from "react";

const initialTicketForm = {
  title: "",
  description: "",
  affectedSystem: "",
  priority: "Medium",
};

function AddTicket({
  onCreateTicket,
  onCancel,
  creating,
}) {
  const [ticketForm, setTicketForm] =
    useState(initialTicketForm);

  function handleTicketFormChange(event) {
    const { name, value } = event.target;

    setTicketForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const success = await onCreateTicket(ticketForm);

    if (success) {
      setTicketForm(initialTicketForm);
      onCancel();
    }
  }

  function handleOverlayClick(event) {
    if (
      event.target === event.currentTarget &&
      !creating
    ) {
      onCancel();
    }
  }

  useEffect(() => {
    function handleEscape(event) {
      if (event.key === "Escape" && !creating) {
        onCancel();
      }
    }

    document.addEventListener(
      "keydown",
      handleEscape
    );

    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener(
        "keydown",
        handleEscape
      );

      document.body.style.overflow = "";
    };
  }, [creating, onCancel]);

  return (
    <div
      className="modal-overlay"
      onMouseDown={handleOverlayClick}
      role="presentation"
    >
      <div
        className="ticket-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-ticket-title"
      >
        <div className="modal-header">
          <div>
            <h2 id="create-ticket-title">
              Create New Ticket
            </h2>

            <p>
              Enter the issue details below to create
              a new helpdesk ticket.
            </p>
          </div>

          <button
            type="button"
            className="modal-close-button"
            onClick={onCancel}
            disabled={creating}
            aria-label="Close create ticket modal"
          >
            ×
          </button>
        </div>

        <form
          className="ticket-form"
          onSubmit={handleSubmit}
        >
          <div className="form-group">
            <label htmlFor="title">
              Ticket title
              <span className="required-mark">
                *
              </span>
            </label>

            <input
              id="title"
              name="title"
              type="text"
              placeholder="Example: Cannot log in to the portal"
              value={ticketForm.title}
              onChange={handleTicketFormChange}
              disabled={creating}
              autoFocus
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">
              Description
              <span className="required-mark">
                *
              </span>
            </label>

            <textarea
              id="description"
              name="description"
              rows="5"
              placeholder="Describe the issue and include any error messages."
              value={ticketForm.description}
              onChange={handleTicketFormChange}
              disabled={creating}
              required
            />
          </div>

          <div className="modal-form-grid">
            <div className="form-group">
              <label htmlFor="affectedSystem">
                Affected system
                <span className="required-mark">
                  *
                </span>
              </label>

              <input
                id="affectedSystem"
                name="affectedSystem"
                type="text"
                placeholder="Example: Helpdesk Portal"
                value={ticketForm.affectedSystem}
                onChange={handleTicketFormChange}
                disabled={creating}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="priority">
                Priority
              </label>

              <select
                id="priority"
                name="priority"
                value={ticketForm.priority}
                onChange={handleTicketFormChange}
                disabled={creating}
              >
                <option value="Low">
                  Low
                </option>

                <option value="Medium">
                  Medium
                </option>

                <option value="High">
                  High
                </option>

                <option value="Critical">
                  Critical
                </option>
              </select>
            </div>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={onCancel}
              disabled={creating}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="primary-button"
              disabled={creating}
            >
              {creating
                ? "Adding ticket..."
                : "Add Ticket"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddTicket;