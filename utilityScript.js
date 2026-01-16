// ticket status enum
const TicketStatus = {
	OPEN: "open",
	IN_PROGRESS: "in progress",
	CLOSED: "closed",
	INVALID: "invalid",
};

// -----------------------------
// Parsing and helpers
// -----------------------------

// parse date
const parseDate = (value) => {
	return new Date(value);
};

// convert raw data to ticket object
function ticketFromObject(rawData) {
	return {
		id: String(rawData.id),
		createdAt: parseDate(rawData.created_at),
		dueAt: rawData.due_at ? parseDate(rawData.due_at) : null,
		status: rawData.status,
		type: rawData.type ?? "unknown",
		priority: rawData.priority ?? "medium",
		subject: (rawData.subject ?? "").trim(),
		requester: (rawData.requester ?? "").trim(),
	};
}

// validate ticket
function validateTicket(ticket) {
	const missingFields = [];

	if (!ticket.id) missingFields.push("id");
	if (!ticket.createdAt) missingFields.push("createdAt");
	if (!ticket.status) missingFields.push("status");
	if (!ticket.subject) missingFields.push("subject");
	if (!ticket.requester) missingFields.push("requester");

	return {
		isValid: missingFields.length === 0,
		missingFields,
	};
}

// check if ticket is overdue
function isTicketOverdue(ticket, now) {
	if (!ticket.dueAt) return false;

	const closedStatuses = new Set([TicketStatus.RESOLVED, TicketStatus.CLOSED]);
	if (closedStatuses.has(ticket.status)) return false;

	return now > ticket.dueAt;
}

// categorise ticket
function categoriseTicket(ticket) {
	if (ticket.type === "bug" && ticket.priority === "high") {
		return "critical_bug";
	}

	if (ticket.type === "question") {
		return "customer_question";
	}

	if (ticket.type === "request") {
		return "change_request";
	}

	return "general";
}

// evaluate ticket
function evaluateTicket(ticket, now) {
	const validation = validateTicket(ticket);
	const isOverdue = isTicketOverdue(ticket, now);
	const category = categoriseTicket(ticket);

	return {
		ticketId: ticket.id,
		isOverdue,
		category,
		validation,
	};
}

// process tickets
function processTickets(rawTickets, now = new Date()) {
	const tickets = rawTickets.map(ticketFromObject);
	const evaluations = tickets.map((ticket) => evaluateTicket(ticket, now));

	return {
		generatedAt: now.toISOString(),
		summary: {
			total: evaluations.length,
			overdue: evaluations.filter((e) => e.isOverdue).length,
			invalid: evaluations.filter((e) => !e.validation.isValid).length,
		},
		tickets: evaluations.map((e) => ({
			id: e.ticketId,
			isOverdue: e.isOverdue,
			category: e.category,
			validation: {
				isValid: e.validation.isValid,
				missingFields: e.validation.missingFields,
			},
		})),
	};
}

function main() {
	const now = new Date();

	// example data
	const rawTickets = [
		{
			id: "T-1001",
			created_at: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
			due_at: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(), // Overdue
			status: TicketStatus.OPEN,
			type: "bug",
			priority: "high",
			subject: "Payment page crash on submit",
			requester: "alice@example.com",
		},
		{
			id: "T-1002",
			created_at: new Date(now.getTime() - 5 * 60 * 60 * 1000).toISOString(),
			due_at: new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000).toISOString(), // Not overdue
			status: TicketStatus.IN_PROGRESS,
			type: "question",
			priority: "medium",
			subject: "How to reset password?",
			requester: "bob@example.com",
		},
		{
			// Invalid ticket: Missing subject and requester
			id: "T-1003",
			created_at: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
			due_at: null,
			status: TicketStatus.OPEN,
			type: "request",
			priority: "low",
			subject: "",
			requester: "",
		},
	];

	const result = processTickets(rawTickets, now);

	// output the result
	console.log(JSON.stringify(result, null, 2));
}

main();
