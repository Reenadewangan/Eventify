
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

import { AuthProvider, useAuth } from "../context/AuthContext";
import api from "../services/api";

vi.mock("../services/api", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

function TestConsumer() {
  const {
    user,
    loading,
    isAuthenticated,
    isAdmin,
    login,
    register,
    logout,
  } = useAuth();

  return (
    <div>
      <p>Loading: {String(loading)}</p>
      <p>Authenticated: {String(isAuthenticated)}</p>
      <p>Admin: {String(isAdmin)}</p>
      <p>User: {user?.email || "No user"}</p>

      <button onClick={() => login("test@example.com", "password123")}>
        Login
      </button>

      <button onClick={() => register("Test User", "test@example.com", "password123")}>
        Register
      </button>

      <button onClick={logout}>Logout</button>
    </div>
  );
}

const renderAuth = () =>
  render(
    <AuthProvider>
      <TestConsumer />
    </AuthProvider>
  );

describe("AuthContext", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it("starts unauthenticated when no token exists", async () => {
    renderAuth();

    expect(screen.getByText("Authenticated: false")).toBeInTheDocument();
    expect(screen.getByText("Admin: false")).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("Loading: false")).toBeInTheDocument();
    });
  });

  it("logs in and stores the access token", async () => {
    api.post.mockResolvedValue({
      data: { access_token: "test-token" },
    });

    api.get.mockResolvedValue({
      data: {
        id: 1,
        email: "test@example.com",
        role: "user",
      },
    });

    renderAuth();

    fireEvent.click(screen.getByRole("button", { name: "Login" }));

    await waitFor(() => {
      expect(screen.getByText("Authenticated: true")).toBeInTheDocument();
    });

    expect(localStorage.getItem("access_token")).toBe("test-token");

    expect(api.post).toHaveBeenCalledWith(
      "/api/auth/login",
      expect.any(URLSearchParams),
      expect.objectContaining({
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      })
    );

    const submittedData = api.post.mock.calls[0][1];

    expect(submittedData.get("username")).toBe("test@example.com");
    expect(submittedData.get("password")).toBe("password123");

    expect(api.get).toHaveBeenCalledWith(
      "/api/auth/me",
      expect.objectContaining({
        headers: {
          Authorization: "Bearer test-token",
        },
      })
    );

    expect(screen.getByText("User: test@example.com")).toBeInTheDocument();
  });

  it("identifies an admin user correctly", async () => {
    api.post.mockResolvedValue({
      data: { access_token: "admin-token" },
    });

    api.get.mockResolvedValue({
      data: {
        id: 2,
        email: "admin@example.com",
        role: "admin",
      },
    });

    renderAuth();

    fireEvent.click(screen.getByRole("button", { name: "Login" }));

    await waitFor(() => {
      expect(screen.getByText("Admin: true")).toBeInTheDocument();
    });
  });

  it("restores authentication using an existing token", async () => {
    localStorage.setItem("access_token", "existing-token");

    api.get.mockResolvedValue({
      data: {
        id: 1,
        email: "test@example.com",
        role: "user",
      },
    });

    renderAuth();

    await waitFor(() => {
      expect(screen.getByText("Authenticated: true")).toBeInTheDocument();
    });

    expect(api.get).toHaveBeenCalledWith(
      "/api/auth/me",
      expect.objectContaining({
        headers: {
          Authorization: "Bearer existing-token",
        },
      })
    );

    expect(screen.getByText("Loading: false")).toBeInTheDocument();
  });

  it("removes an invalid token when authentication restoration fails", async () => {
    localStorage.setItem("access_token", "invalid-token");

    api.get.mockRejectedValue(new Error("Unauthorized"));

    renderAuth();

    await waitFor(() => {
      expect(screen.getByText("Loading: false")).toBeInTheDocument();
    });

    expect(localStorage.getItem("access_token")).toBeNull();
    expect(screen.getByText("Authenticated: false")).toBeInTheDocument();
  });

  it("registers a user through the API", async () => {
    api.post.mockResolvedValue({
      data: { id: 1, email: "test@example.com" },
    });

    renderAuth();

    fireEvent.click(screen.getByRole("button", { name: "Register" }));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith(
        "/api/auth/register",
        {
          name: "Test User",
          email: "test@example.com",
          password: "password123",
        }
      );
    });
  });

  it("logs out and removes the access token", async () => {
    localStorage.setItem("access_token", "existing-token");

    api.get.mockResolvedValue({
      data: {
        id: 1,
        email: "test@example.com",
        role: "user",
      },
    });

    renderAuth();

    await screen.findByText("User: test@example.com");

    fireEvent.click(screen.getByRole("button", { name: "Logout" }));

    expect(screen.getByText("Authenticated: false")).toBeInTheDocument();
    expect(screen.getByText("User: No user")).toBeInTheDocument();
    expect(localStorage.getItem("access_token")).toBeNull();
  });
});
