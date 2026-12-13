
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import AdminDashboard from "../pages/AdminDashboard";

const mocks = vi.hoisted(() => ({
  useAuth: vi.fn(),
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  delete: vi.fn(),
}));

vi.mock("../context/AuthContext", () => ({
  useAuth: mocks.useAuth,
}));

vi.mock("../services/api", () => ({
  default: {
    get: mocks.get,
    post: mocks.post,
    put: mocks.put,
    delete: mocks.delete,
  },
}));

vi.mock("../layouts/MainLayout", () => ({
  default: ({ children }) => <div>{children}</div>,
}));

const mockEvents = [
  {
    id: 1,
    title: "Tech Conference 2027",
    category: "Technology",
    location: "Raipur",
    event_date: "2027-03-15T10:00:00",
    total_tickets: 100,
    available_tickets: 75,
    ticket_price: 499,
    description: "Technology and innovation conference",
  },
];

const adminAuth = {
  user: { id: 1, name: "Admin User", role: "admin" },
  loading: false,
  isAuthenticated: true,
  isAdmin: true,
  logout: vi.fn(),
};

describe("AdminDashboard Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.useAuth.mockReturnValue(adminAuth);
    mocks.get.mockResolvedValue({ data: mockEvents });
    mocks.post.mockResolvedValue({ data: { id: 2 } });
    mocks.put.mockResolvedValue({ data: mockEvents[0] });
    mocks.delete.mockResolvedValue({ data: { message: "Deleted" } });

    vi.stubGlobal("confirm", vi.fn(() => true));
    vi.stubGlobal("scrollTo", vi.fn());
  });

  const renderDashboard = () =>
    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <Routes>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/login" element={<h1>Login Page</h1>} />
          <Route path="/events" element={<h1>Events Page</h1>} />
        </Routes>
      </MemoryRouter>
    );

  it("redirects unauthenticated users to login", async () => {
    mocks.useAuth.mockReturnValue({
      ...adminAuth,
      isAuthenticated: false,
    });

    renderDashboard();

    expect(await screen.findByText("Login Page")).toBeInTheDocument();
  });

  it("redirects non-admin users to the events page", async () => {
    mocks.useAuth.mockReturnValue({
      ...adminAuth,
      isAdmin: false,
      user: { id: 2, name: "Regular User", role: "user" },
    });

    renderDashboard();

    expect(await screen.findByText("Events Page")).toBeInTheDocument();
  });

  it("loads and displays the admin dashboard and events", async () => {
    renderDashboard();

    expect(
      await screen.findByText("Tech Conference 2027")
    ).toBeInTheDocument();

    expect(mocks.get).toHaveBeenCalledWith(
      "/events/",
      expect.objectContaining({
        headers: expect.any(Object),
      })
    );

    expect(screen.getByText("Total Events")).toBeInTheDocument();
    expect(screen.getAllByText("Total Tickets").length).toBeGreaterThan(0);
    expect(screen.getByText("Available Tickets")).toBeInTheDocument();
    expect(screen.getByText("Sold Tickets")).toBeInTheDocument();
  });

  it("displays the event statistics correctly", async () => {
    renderDashboard();

    await screen.findByText("Tech Conference 2027");

    expect(screen.getByText("100")).toBeInTheDocument();
    expect(screen.getByText("75")).toBeInTheDocument();
    expect(screen.getByText("25")).toBeInTheDocument();
  });

  it("creates a new event successfully", async () => {
    renderDashboard();

    await screen.findByText("Tech Conference 2027");

    fireEvent.change(screen.getByLabelText("Event Title"), {
      target: { value: "New Developer Meetup" },
    });

    fireEvent.change(screen.getByLabelText("Category"), {
      target: { value: "Technology" },
    });

    fireEvent.change(screen.getByLabelText("Location / Venue"), {
      target: { value: "Raipur" },
    });

    fireEvent.change(screen.getByLabelText("Event Date and Time"), {
      target: { value: "2027-06-15T10:00" },
    });

    fireEvent.change(screen.getByLabelText("Total Tickets"), {
      target: { value: "200" },
    });

    fireEvent.change(screen.getByLabelText("Ticket Price (₹)"), {
      target: { value: "299" },
    });

    fireEvent.change(screen.getByLabelText("Event Description"), {
      target: { value: "A developer networking event" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Create Event" }));

    await waitFor(() => {
      expect(mocks.post).toHaveBeenCalledWith(
        "/events/",
        expect.objectContaining({
          title: "New Developer Meetup",
          category: "Technology",
          location: "Raipur",
          total_tickets: 200,
          ticket_price: 299,
          description: "A developer networking event",
        }),
        expect.objectContaining({
          headers: expect.any(Object),
        })
      );
    });
  });

  it("loads an event into the form when Edit Event is clicked", async () => {
    renderDashboard();

    await screen.findByText("Tech Conference 2027");

    fireEvent.click(screen.getByTitle("Edit Event"));

    expect(screen.getByLabelText("Event Title")).toHaveValue(
      "Tech Conference 2027"
    );

    expect(screen.getByLabelText("Location / Venue")).toHaveValue("Raipur");

    expect(
      screen.getByRole("button", { name: "Update Event" })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Cancel Edit" })
    ).toBeInTheDocument();
  });

  it("updates an existing event successfully", async () => {
    renderDashboard();

    await screen.findByText("Tech Conference 2027");

    fireEvent.click(screen.getByTitle("Edit Event"));

    fireEvent.change(screen.getByLabelText("Event Title"), {
      target: { value: "Updated Tech Conference" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Update Event" }));

    await waitFor(() => {
      expect(mocks.put).toHaveBeenCalledWith(
        "/events/1",
        expect.objectContaining({
          title: "Updated Tech Conference",
        }),
        expect.objectContaining({
          headers: expect.any(Object),
        })
      );
    });
  });

  it("cancels editing and resets the form", async () => {
    renderDashboard();

    await screen.findByText("Tech Conference 2027");

    fireEvent.click(screen.getByTitle("Edit Event"));
    fireEvent.click(screen.getByRole("button", { name: "Cancel Edit" }));

    expect(screen.getByLabelText("Event Title")).toHaveValue("");
    expect(
      screen.getByRole("button", { name: "Create Event" })
    ).toBeInTheDocument();
  });

  it("deletes an event after confirmation", async () => {
    renderDashboard();

    await screen.findByText("Tech Conference 2027");

    fireEvent.click(screen.getByTitle("Delete Event"));

    expect(confirm).toHaveBeenCalled();

    await waitFor(() => {
      expect(mocks.delete).toHaveBeenCalledWith(
        "/events/1",
        expect.objectContaining({
          headers: expect.any(Object),
        })
      );
    });
  });

  it("does not delete an event when deletion is cancelled", async () => {
    confirm.mockReturnValue(false);

    renderDashboard();

    await screen.findByText("Tech Conference 2027");

    fireEvent.click(screen.getByTitle("Delete Event"));

    expect(mocks.delete).not.toHaveBeenCalled();
  });

  it("refreshes the event list when Refresh is clicked", async () => {
    renderDashboard();

    await screen.findByText("Tech Conference 2027");

    const initialCallCount = mocks.get.mock.calls.length;

    fireEvent.click(screen.getByRole("button", { name: /Refresh/i }));

    await waitFor(() => {
      expect(mocks.get).toHaveBeenCalledTimes(initialCallCount + 1);
    });
  });

  it("logs out and redirects to login", async () => {
    renderDashboard();

    await screen.findByText("Tech Conference 2027");

    fireEvent.click(screen.getByRole("button", { name: /Logout/i }));

    expect(adminAuth.logout).toHaveBeenCalled();
    expect(await screen.findByText("Login Page")).toBeInTheDocument();
  });
});
