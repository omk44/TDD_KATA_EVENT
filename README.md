# EventPulse — Event Ticket Booking System (MERN Stack + TDD)

A full-stack **Event Ticket Booking System** built with the **MERN stack** (**MongoDB**, **Express.js**, **React + Tailwind CSS**, **Node.js**) following strict **Test-Driven Development (TDD Red → Green → Refactor)**, SOLID architecture, and modern web accessibility practices.

**Live Application (Vercel):** https://tdd-kata-event.vercel.app

---

## Table of Contents

- [Project Overview](#project-overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Business Rules Implemented](#business-rules-implemented)
- [API Endpoints](#api-endpoints)
- [Local Setup & Running Instructions](#local-setup--running-instructions)
- [Demo Credentials](#demo-credentials)
- [Screenshots](#screenshots)
- [Test Report](#test-report)
- [My AI Usage](#my-ai-usage)

---

## Project Overview

EventPulse lets users register, sign in with JWT authentication, browse upcoming events, filter by name/venue/category/date range/price range, book tickets with real-time atomic seat validation, and cancel upcoming bookings. Administrators get a dedicated **Admin Event Studio** to create, edit, and delete events as well as allocate additional seats.

The codebase is intentionally organized into clear, easy-to-follow layers (`routes → controllers → services → models`) so every business rule lives in a single testable place.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Database** | MongoDB (Mongoose ODM) |
| **Backend** | Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs` |
| **Frontend** | React 18, Vite, Tailwind CSS v4, React Router v7, Lucide Icons |
| **Backend Testing** | Jest, Supertest (against real MongoDB test database) |
| **Frontend Testing** | Vitest, React Testing Library, `@testing-library/user-event`, jsdom |

---

## Project Structure

```text
TDDkata_event_booking/
├── backend/
│   ├── src/
│   │   ├── config/          # Environment variables & MongoDB connection
│   │   ├── controllers/     # Thin HTTP request/response adapters
│   │   ├── middleware/      # JWT auth, requireAdmin guard, global error handler
│   │   ├── models/          # Mongoose schemas (User, Event, Booking)
│   │   ├── routes/          # Express route definitions
│   │   ├── scripts/         # Database seed script (npm run seed)
│   │   ├── services/        # Business logic (authService, eventService, bookingService)
│   │   ├── utils/           # AppError, asyncHandler, JWT helpers
│   │   ├── app.js           # Express app setup
│   │   └── server.js        # Server entrypoint
│   └── tests/
│       ├── unit/            # Model, JWT, and middleware unit tests
│       └── integration/     # Full HTTP + MongoDB integration tests
├── frontend/
│   └── src/
│       ├── api/             # Centralized Fetch API client with JWT header injection
│       ├── components/      # Navbar, EventCard, EventFilters, BookingModal
│       ├── context/         # AuthContext for session persistence
│       ├── pages/           # Login, Register, EventsDashboard, MyBookings, AdminEvents
│       └── __tests__/       # Vitest + React Testing Library component & page tests
├── docs/
│   └── screenshots/         # Verified E2E screenshots of the running application
├── prompts/                 # Complete unedited AI session transcript
└── README.md
```

---

## Business Rules Implemented

- **Unique Event Code**: Event codes are normalized to uppercase (`EVT-101`). Creating or updating an event with a code already belonging to another event is rejected with HTTP `409` (`Event code already exists`).
- **Whole Positive Ticket Count**: Booking requests require `tickets` to be a whole integer $\ge 1$ and $\le \text{seatsAvailable}$. Invalid requests (e.g., `0`, `-2`, `1.5`, strings, or overbooking) are rejected with HTTP `400`, leaving `seatsAvailable` unchanged.
- **Atomic Seat Decrement**: Seat reservations use conditional atomic updates (`seatsAvailable: { $gte: tickets }`) to prevent race-condition overselling.
- **No Past Event Bookings**: Events whose `dateTime` has already passed cannot be booked (`400`).
- **Complete Booking Records**: Each booking stores `user`, `event`, `tickets`, `totalPrice` (`ticketPrice * tickets` at booking time), `bookedAt`, and `status` (`confirmed` or `cancelled`).
- **Safe Cancellation**: Only the booking owner can cancel (`403` for other users), only before the event starts (`400` after start), and never twice (`400` on duplicate cancel). Cancelling sets status to `cancelled` and restores `tickets` back to `seatsAvailable`.

---

## API Endpoints

### Authentication
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register user (`adminCode` optional for admin) and return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate credentials and return JWT |
| `GET` | `/api/auth/me` | Protected | Return current authenticated user profile |

### Events (JWT Protected)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/events` | User / Admin | List all upcoming events sorted chronologically |
| `GET` | `/api/events/search` | User / Admin | Filter by `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice` |
| `POST` | `/api/events` | Admin only | Create a new event |
| `PUT` | `/api/events/:id` | Admin only | Update event details (enforces unique `eventCode`) |
| `DELETE` | `/api/events/:id` | Admin only | Delete an event |
| `POST` | `/api/events/:id/add-seats` | Admin only | Add seats to an event (`{ "seats": 50 }`) |

### Bookings (JWT Protected)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/events/:id/book` | User / Admin | Book `{ "tickets": 2 }` for an upcoming event |
| `GET` | `/api/bookings/me` | User / Admin | List logged-in user's bookings with event details |
| `POST` | `/api/bookings/:id/cancel` | Owner only | Cancel a confirmed booking before event start |

---

## Local Setup & Running Instructions

### Prerequisites
- **Node.js** v18+ (tested with v22.18.0) and **npm**
- **MongoDB** running locally on `mongodb://127.0.0.1:27017` (or a MongoDB connection URI)

### 1. Clone and Configure Environment

```bash
git clone git@github.com:omk44/TDD_KATA_EVENT.git
cd TDD_KATA_EVENT
```

Create `backend/.env` from the example:

```bash
cp backend/.env.example backend/.env
```

Default `backend/.env`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/event_booking_db
MONGO_TEST_URI=mongodb://127.0.0.1:27017/event_booking_test
JWT_SECRET=event-booking-dev-secret-key-2026
JWT_EXPIRES_IN=7d
ADMIN_SECRET=EVENTBOOK_ADMIN_2026
CLIENT_URL=http://localhost:5173
```

### 2. Install & Run Backend

```bash
cd backend
npm install
npm run seed   # Seeds Demo Admin, Demo User, and 6 sample events
npm run dev    # Starts API at http://localhost:5000
```

### 3. Install & Run Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev    # Starts React app at http://localhost:5173
```

Vite proxies `/api` requests automatically to `http://localhost:5000`.

### 4. Run Tests

```bash
# Backend unit + integration tests (requires running MongoDB)
cd backend
npm test
npm run test:coverage

# Frontend component & page tests
cd frontend
npm test
```

---

## Demo Credentials

After running `npm run seed`, you can sign in manually or use the one-click **Quick Demo Accounts** buttons on the Sign In screen:

- **Regular User**: `user@eventbook.com` / `User@123`
- **Admin User**: `admin@eventbook.com` / `Admin@123`
- **Admin Invite Code** (for registering a new admin): `EVENTBOOK_ADMIN_2026`

---

## Screenshots

### Sign In Page (with Demo Quick-Fill & Accessible Autofill)
![Sign In Page](docs/screenshots/01-login.png)

### Upcoming Events Dashboard & Search Filters
![Upcoming Events Dashboard](docs/screenshots/02-events-dashboard.png)

### Ticket Booking Modal (`<dialog>`)
![Ticket Booking Modal](docs/screenshots/03-booking-modal.png)

### My Bookings & Cancellation
![My Bookings Page](docs/screenshots/04-my-bookings.png)

### Admin Event Studio
![Admin Event Studio](docs/screenshots/05-admin-studio.png)

---

## Test Report

### Backend Suite (`npm run test:coverage`)
- **Test Suites**: `9 passed, 9 total`
- **Tests**: `55 passed, 55 total` (Unit: User model, Event model, Booking model, JWT utility, Auth middleware; Integration: Health, Auth API, Events API, Bookings API against real MongoDB)
- **Coverage Summary**:
  - Statements: **93.89%**
  - Branches: **74.07%**
  - Functions: **97.43%**
  - Lines: **94.53%**

### Frontend Suite (`npm test`)
- **Test Files**: `7 passed, 7 total`
- **Tests**: `13 passed, 13 total` (`LoginPage`, `RegisterPage`, `EventCard`, `EventFilters`, `BookingModal`, `MyBookingsPage`, `AdminEventsPage`)

### End-to-End Verification
Verified in headless Google Chrome against live MongoDB, Express API (`:5000`), and Vite React frontend (`:5173`) covering Demo User login, event filtering, ticket booking with seat decrement, booking cancellation with seat restoration, and Demo Admin studio access with **0 console errors and 0 HTTP errors**.

---

## My AI Usage

### AI Tools Used
- **Antigravity (powered by Gemini)**: Used throughout the project lifecycle as an interactive pair-programming assistant in the IDE/CLI workspace.

### How I Used AI
1. **Architecture & TDD Planning**: Structured the MERN stack into clean layers (`models`, `services`, `controllers`, `routes`) and broke the kata into small, incremental **Red → Green → Refactor** cycles across 90+ commits.
2. **Test-First Backend Implementation**: Used AI to draft failing unit and Supertest integration tests for each requirement (authentication, unique event codes, search filters, atomic seat booking, and owner-only/pre-event/single-use cancellations) before implementing the services and routes.
3. **Frontend & Modern Web Accessibility**: Used the Modern Web Guidance workflow with AI to build accessible React + Tailwind CSS components—including semantic form `autocomplete` attributes, password visibility toggles (`aria-pressed`), `role="search"` filter landmarks, and native HTML `<dialog>` modals with scroll containment.
4. **Verification & Documentation**: Used AI to run headless Chrome E2E verification, capture screenshots, verify test coverage, and compile setup documentation. Every commit generated with AI assistance includes the `Co-authored-by` trailer, and the raw session transcript is archived in `prompts/`.

### Reflection on Workflow Impact
Using AI in strict **Red → Green → Refactor** steps kept changes focused and verifiable: writing failing tests first caught subtle contract details (such as HTTP `409` vs `400` messages, casing normalization for `eventCode`, and atomic `$inc` guards against concurrent overbooking) early. At the same time, running every test suite and headless browser flow locally ensured that generated code worked end-to-end against a real MongoDB database rather than relying on assumptions.
