# Ticket Processing Utility

A JavaScript utility script for processing, validating, and evaluating support tickets. This tool helps manage ticket workflows by categorizing tickets, checking for overdue items, and validating ticket data.

## Features

- **Ticket Parsing**: Converts raw ticket data into structured ticket objects
- **Ticket Validation**: Validates tickets for required fields (id, createdAt, status, subject, requester)
- **Overdue Detection**: Identifies tickets that are past their due date
- **Ticket Categorization**: Automatically categorizes tickets based on type and priority:
  - `critical_bug`: High-priority bugs
  - `customer_question`: Questions from customers
  - `change_request`: Feature or change requests
  - `general`: All other tickets
- **Batch Processing**: Processes multiple tickets and provides summary statistics

## Usage

### Running the Script

```bash
node utilityScript.js
```

### Using in Your Code

```javascript
const { processTickets } = require('./utilityScript.js');

const rawTickets = [
  {
    id: "T-1001",
    created_at: "2024-01-01T00:00:00.000Z",
    due_at: "2024-01-05T00:00:00.000Z",
    status: "open",
    type: "bug",
    priority: "high",
    subject: "Payment page crash",
    requester: "user@example.com"
  },
  // ... more tickets
];

const result = processTickets(rawTickets);
console.log(result);
```

## Ticket Status

The script supports the following ticket statuses:
- `open`
- `in progress`
- `closed`
- `invalid`

## Ticket Object Structure

### Input Format

```javascript
{
  id: string,
  created_at: string,      // ISO date string
  due_at: string | null,   // ISO date string (optional)
  status: string,          // One of the ticket statuses
  type: string,            // e.g., "bug", "question", "request"
  priority: string,        // "low", "medium", "high"
  subject: string,
  requester: string
}
```

### Output Format

```javascript
{
  generatedAt: string,     // ISO timestamp
  summary: {
    total: number,
    overdue: number,
    invalid: number
  },
  tickets: [
    {
      id: string,
      isOverdue: boolean,
      category: string,
      validation: {
        isValid: boolean,
        missingFields: string[]
      }
    }
  ]
}
```

## Functions

### `ticketFromObject(rawData)`
Converts raw ticket data into a normalized ticket object.

### `validateTicket(ticket)`
Validates a ticket and returns validation results including missing fields.

### `isTicketOverdue(ticket, now)`
Checks if a ticket is overdue based on its due date and status.

### `categoriseTicket(ticket)`
Categorizes a ticket based on its type and priority.

### `evaluateTicket(ticket, now)`
Evaluates a single ticket, returning validation, overdue status, and category.

### `processTickets(rawTickets, now)`
Processes an array of raw tickets and returns a comprehensive evaluation report.

## Example Output

```json
{
  "generatedAt": "2024-01-15T12:00:00.000Z",
  "summary": {
    "total": 3,
    "overdue": 1,
    "invalid": 1
  },
  "tickets": [
    {
      "id": "T-1001",
      "isOverdue": true,
      "category": "critical_bug",
      "validation": {
        "isValid": true,
        "missingFields": []
      }
    },
    {
      "id": "T-1002",
      "isOverdue": false,
      "category": "customer_question",
      "validation": {
        "isValid": true,
        "missingFields": []
      }
    },
    {
      "id": "T-1003",
      "isOverdue": false,
      "category": "change_request",
      "validation": {
        "isValid": false,
        "missingFields": ["subject", "requester"]
      }
    }
  ]
}
```

## Requirements

- Node.js (any recent version)

## Notes

- Tickets with status "closed" or "resolved" are never considered overdue
- Tickets without a due date are never considered overdue
- Default values are used for missing optional fields:
  - `type`: defaults to `"unknown"`
  - `priority`: defaults to `"medium"`
