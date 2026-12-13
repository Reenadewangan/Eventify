
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import Events from "../pages/Events";

const mockEvents = [
  {
    id: 1,
    title: "Tech Conference 2027",
    description: "Technology and innovation conference",
    category: "Technology",
    location: "Raipur",
    event_date: "2027-03-15T10:00:00",
    ticket_price: 499,
  },
  {
    id: 2,
    title: "Music Festival",
    description: "Live music and entertainment",
    category: "Music",
    location: "Mumbai",
    event_date: "2027-04-20T18:00:00",
    ticket_price: 799,
  },
  {
    id: 3,
    title: "Sports Championship",
    description: "Annual sports championship",
    category: "Sports",
    location: "Delhi",
    event_date: "2027-05-10T09:00:00",
    ticket_price: 299,
  },
];

describe("Events Component", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const renderEvents = () =>
    render(
      <MemoryRouter initialEntries={["/events"]}>
        <Routes>
          <Route path="/events" element={<Events />} />
          <Route path="/events/:eventId" element={<h1>Event Details Page</h1>} />
          <Route path="/" element={<h1>Home Page</h1>} />
          <Route path="/login" element={<h1>Login Page</h1>} />
          <Route path="/my-bookings" element={<h1>My Bookings Page</h1>} />
        </Routes>
      </MemoryRouter>
    );

  it("displays the loading state initially", () => {
    fetch.mockReturnValue(new Promise(() => {}));

    renderEvents();

    expect(screen.getByText("Loading events...")).toBeInTheDocument();
  });

  it("loads and displays events successfully", async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: async () => mockEvents,
    });

    renderEvents();

    expect(
      await screen.findByText("Tech Conference 2027")
    ).toBeInTheDocument();

    expect(screen.getByText("Music Festival")).toBeInTheDocument();
    expect(screen.getByText("Sports Championship")).toBeInTheDocument();
    expect(screen.getByText("Showing 3 events")).toBeInTheDocument();

    expect(fetch).toHaveBeenCalledWith("http://127.0.0.1:8000/events/");
  });

  it("handles an object response containing a value array", async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ value: mockEvents }),
    });

    renderEvents();

    expect(
      await screen.findByText("Tech Conference 2027")
    ).toBeInTheDocument();

    expect(screen.getByText("Showing 3 events")).toBeInTheDocument();
  });

  it("filters events by event name", async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: async () => mockEvents,
    });

    renderEvents();

    await screen.findByText("Tech Conference 2027");

    fireEvent.change(
      screen.getByPlaceholderText("Search by event name or location..."),
      { target: { value: "Music" } }
    );

    expect(screen.getByText("Music Festival")).toBeInTheDocument();
    expect(screen.queryByText("Tech Conference 2027")).not.toBeInTheDocument();
    expect(screen.getByText("Showing 1 events")).toBeInTheDocument();
  });

  it("filters events by location", async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: async () => mockEvents,
    });

    renderEvents();

    await screen.findByText("Tech Conference 2027");

    fireEvent.change(
      screen.getByPlaceholderText("Search by event name or location..."),
      { target: { value: "Raipur" } }
    );

    expect(screen.getByText("Tech Conference 2027")).toBeInTheDocument();
    expect(screen.queryByText("Music Festival")).not.toBeInTheDocument();
  });

  it("filters events by category", async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: async () => mockEvents,
    });

    renderEvents();

    await screen.findByText("Tech Conference 2027");

    fireEvent.click(screen.getByRole("button", { name: "Technology" }));

    expect(screen.getByText("Tech Conference 2027")).toBeInTheDocument();
    expect(screen.queryByText("Music Festival")).not.toBeInTheDocument();
    expect(screen.getByText("Showing 1 events")).toBeInTheDocument();
  });

  it("displays an empty state when no events match", async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: async () => [],
    });

    renderEvents();

    expect(await screen.findByText("No events found")).toBeInTheDocument();
    expect(screen.getByText("Try another search or category.")).toBeInTheDocument();
  });

  it("displays an error when the API request fails", async () => {
    fetch.mockResolvedValue({
      ok: false,
    });

    renderEvents();

    expect(
      await screen.findByText("Failed to load events.")
    ).toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });

  it("navigates to event details when View Details is clicked", async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: async () => mockEvents,
    });

    renderEvents();

    await screen.findByText("Tech Conference 2027");

    fireEvent.click(
      screen.getAllByRole("button", { name: /View Details/i })[0]
    );

    expect(screen.getByText("Event Details Page")).toBeInTheDocument();
  });
});
