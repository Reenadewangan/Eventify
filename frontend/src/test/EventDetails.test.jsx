
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import EventDetails from "../pages/EventDetails";

const mockEvent = {
  id: 1,
  title: "Tech Conference 2027",
  description: "A conference about technology and innovation.",
  category: "Technology",
  location: "Raipur",
  event_date: "2027-03-15T10:00:00",
  total_tickets: 100,
  available_tickets: 75,
  ticket_price: 499,
};

describe("EventDetails Component", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const renderDetails = (eventId = "1") =>
    render(
      <MemoryRouter initialEntries={[`/events/${eventId}`]}>
        <Routes>
          <Route path="/events/:eventId" element={<EventDetails />} />
          <Route path="/book/:eventId" element={<h1>Booking Page</h1>} />
          <Route path="/" element={<h1>Home Page</h1>} />
        </Routes>
      </MemoryRouter>
    );

  it("displays loading state initially", () => {
    fetch.mockReturnValue(new Promise(() => {}));

    renderDetails();

    expect(screen.getByText("Loading event details...")).toBeInTheDocument();
  });

  it("loads and displays event information", async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: async () => mockEvent,
    });

    renderDetails();

    expect(
      await screen.findByRole("heading", { name: "Tech Conference 2027" })
    ).toBeInTheDocument();

    expect(screen.getByText(mockEvent.description)).toBeInTheDocument();
    expect(screen.getByText("Raipur")).toBeInTheDocument();
    expect(screen.getAllByText("75")).toHaveLength(2);
    expect(screen.getByText("₹499.00")).toBeInTheDocument();

    expect(fetch).toHaveBeenCalledWith(
      "http://127.0.0.1:8000/events/1"
    );
  });

  it("displays an error when the event cannot be loaded", async () => {
    fetch.mockResolvedValue({
      ok: false,
    });

    renderDetails();

    expect(await screen.findByText("Event Not Found")).toBeInTheDocument();

    expect(
      screen.getByText("Unable to fetch event details.")
    ).toBeInTheDocument();
  });

  it("displays unavailable information when optional fields are missing", async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        id: 1,
        title: "Community Event",
        available_tickets: 10,
        ticket_price: 0,
      }),
    });

    renderDetails();

    expect(
      await screen.findByRole("heading", { name: "Community Event" })
    ).toBeInTheDocument();

    expect(screen.getByText("Location not available")).toBeInTheDocument();
    expect(screen.getByText("Date not available")).toBeInTheDocument();
    expect(screen.getByText("No description available for this event.")).toBeInTheDocument();
  });

  it("navigates to the booking page when Book Tickets is clicked", async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: async () => mockEvent,
    });

    renderDetails();

    fireEvent.click(await screen.findByRole("button", { name: /Book Tickets/i }));

    expect(screen.getByText("Booking Page")).toBeInTheDocument();
  });

  it("disables booking when the event is sold out", async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        ...mockEvent,
        available_tickets: 0,
      }),
    });

    renderDetails();

    const soldOutButton = await screen.findByRole("button", {
      name: "Sold Out",
    });

    expect(soldOutButton).toBeDisabled();
  });

  it("navigates to the home page using Back to Events", async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: async () => mockEvent,
    });

    renderDetails();

    fireEvent.click(
      await screen.findByRole("button", { name: "Explore Events" })
    );

    expect(screen.getByText("Home Page")).toBeInTheDocument();
  });
});
