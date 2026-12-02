# Shared Stuff Scheduler

A proof-of-concept application that lets employees view availability and reserve shared company resources through a weekly calendar.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, CSS
- **Backend:** ASP.NET Core Web API (C#, .NET 10) with Swagger/OpenAPI
- **Storage:** In-memory repositories
- **Testing:** xUnit

## How to Run

### Prerequisites

- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- Node.js 20.19+ or 22.12+ (required by Vite) and npm

### Backend

From the root directory:

```bash
dotnet run --project backend/Api
```

- The API runs at `http://localhost:5000`.
- Swagger UI is available at `http://localhost:5000/swagger`.
- The app starts with sample resources and reservations for the current and next week. All data resets when the backend restarts.

### Frontend

In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### Running Tests

```bash
dotnet test backend/SharedStuffScheduler.slnx
```

The tests try concurrent booking requests to verify that double bookings cannot occur.

## Assumptions

To keep the proof of concept focused on the core booking experience, I made the following assumptions:

- Each resource represents a single bookable asset (e.g., one company vehicle).
- Resource types are predefined and cannot be added, modified, or removed through the application.
- The company operates from a single location, and all reservations are scheduled in Mountain Time (America/Edmonton).
- Reservations are restricted to company operating hours (Monday–Friday, 8:00 AM–5:00 PM).
- Reservations have a minimum duration of 30 minutes and are scheduled in 30-minute increments.
- Reservations are confirmed immediately without an approval process.
- Back-to-back reservations are permitted.

## One Technical Decision I Like

I chose to use a lock in the backend to prevent double bookings when multiple employees reserve the same resource simultaneously. Without it, two requests could check availability at the same time, both find the resource free, and create overlapping reservations.

In [`ReservationRepository.TryAdd`](backend/Api/Repositories/ReservationRepository.cs), the overlap check and the insert happen inside the same `lock`, so only one request can perform them at a time. The next request checks availability against the updated reservations before anything is booked.

[`ReservationConcurrencyTests`](backend/Tests/ReservationConcurrencyTests.cs) demonstrates this: 50 overlapping requests are fired at once, and exactly one succeeds.

I like this approach because it makes the backend the source of truth for reservations. The frontend can give immediate availability feedback, while the backend guarantees that conflicting reservations cannot be created.

## If I Had More Time

- Integrate a SQL database to persist reservations and use serializable transactions to prevent concurrent double bookings.
- Integrate Microsoft Entra ID for single sign-on (SSO) and add authorization so employees can only modify or cancel their own reservations.
- Extend the resource model to support multiple bookable assets of the same type, such as several company vehicles.
- Improve the booking experience by letting employees select and reserve time slots directly within the calendar.
- Support multiple company locations and time zones.

## AI Usage

I used ChatGPT to generate UI mockups and explore calendar layouts. I then wrote a technical plan covering the API endpoints, a layered backend, and a frontend that uses custom hooks to separate business logic from presentation. AI generated the initial implementation from that plan and helped with styling, concurrency handling, and automated testing.

I reviewed and refactored the generated code to improve readability and reduce unnecessary complexity. For example:

- I changed the repository registrations from scoped to singleton so in-memory data persists across requests.
- I removed the drag-to-select feature to fit the assessment's time constraints.
- I chose React hooks over a global state management library to avoid unnecessary complexity for a single-page application.

### Initial UI Mockup

This AI-generated mockup was the starting point for the UI.

![AI-generated UI mockup](docs/images/ui-mockup.png)
