# shared-stuff-scheduler

A proof-of-concept application that allows employees to view availability and reserve shared company resources through a weekly calendar.

## Tech Stack

- **Frontend:** React, TypeScript, Vite, CSS
- **Backend:** C#, ASP.NET Core
- **Storage:** In-memory repositories
- **Testing:** xUnit

## How to Run

### Prerequisites

- .NET SDK
- Node.js and npm

### Backend

From the root directory:

```bash
dotnet run --project backend/Api
```

The API runs at `http://localhost:5000`.

### Frontend

In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Assumptions

To keep the proof of concept focused on the core booking experience, I made the following assumptions:

- Each resource represents a single bookable asset (e.g., one company vehicle).
- Resource types are predefined and cannot be added, modified, or removed through the application.
- The company operates from a single location, and all reservations are scheduled in Alberta Time.
- Reservations are restricted to company operating hours (Monday–Friday, 8:00 AM – 5:00 PM).
- Reservations have a minimum duration of 30 minutes and are scheduled in 30-minute increments.
- Reservations are confirmed immediately without an approval process.
- Back-to-back reservations are permitted.

## One Technical Decision I Like

I chose to use a lock in the backend to prevent double bookings when multiple employees attempt to reserve the same resource simultaneously. Without a lock, two requests could check availability at the same time, both find the resource available, and create overlapping reservations.

By placing the availability check and reservation creation within the same lock, only one request can perform these operations at a time. The next request checks availability against the updated reservations before a booking is created.

I like this approach because it establishes the backend as the source of truth for reservations. The frontend can provide immediate availability feedback, while the backend guarantees that conflicting reservations cannot be created.

## If I Had More Time

- Integrate a SQL database to persist reservations and use serializable transactions to prevent concurrent double bookings.
- Integrate Microsoft Entra ID for single sign-on (SSO) and implement authorization to ensure employees can only modify or cancel their own reservations.
- Extend the resource model to support multiple bookable assets of the same type, such as multiple company vehicles.
- Improve the booking experience by allowing employees to select and reserve time slots directly within the calendar.
- Extend support to multiple company locations and time zones.

## AI Usage

I used ChatGPT to generate UI mockups, explore different calendar layouts, and assist with frontend implementation and styling. I also used AI to explore technical approaches for concurrency handling, frontend state management, and automated testing.

I reviewed and refactored AI-generated code to improve readability and reduce unnecessary complexity. For example, AI initially suggested registering the repositories as scoped services, which I changed to singletons to maintain in-memory data across requests. I also removed the drag-to-select functionality to simplify the implementation within the assessment's time constraints and chose React hooks over a global state management library.

### Initial UI Mockup

![AI-generated UI mockup](docs/images/ui-mockup.png)