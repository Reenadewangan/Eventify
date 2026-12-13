
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import Register from "../pages/Register";
import { useAuth } from "../context/AuthContext";

vi.mock("../context/AuthContext", () => ({
  useAuth: vi.fn(),
}));

describe("Register Component", () => {
  const mockRegister = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useAuth.mockReturnValue({ register: mockRegister });
  });

  const renderRegister = () =>
    render(
      <MemoryRouter initialEntries={["/register"]}>
        <Routes>
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<h1>Login Page</h1>} />
        </Routes>
      </MemoryRouter>
    );

  const fillForm = ({
    name = "Test User",
    email = "test@example.com",
    password = "password123",
    confirmPassword = "password123",
  } = {}) => {
    fireEvent.change(screen.getByPlaceholderText("Enter your name"), {
      target: { value: name },
    });

    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: email },
    });

    fireEvent.change(screen.getByPlaceholderText("Minimum 8 characters"), {
      target: { value: password },
    });

    fireEvent.change(screen.getByPlaceholderText("Confirm your password"), {
      target: { value: confirmPassword },
    });
  };

  it("renders the registration form correctly", () => {
    renderRegister();

    expect(screen.getByText("Create Account")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter your name")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter your email")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Register" })).toBeInTheDocument();
  });

  it("rejects names shorter than two characters", async () => {
    renderRegister();

    fillForm({ name: "A" });

    fireEvent.click(screen.getByRole("button", { name: "Register" }));

    expect(
      await screen.findByText("Name must contain at least 2 characters.")
    ).toBeInTheDocument();

    expect(mockRegister).not.toHaveBeenCalled();
  });

  it("rejects passwords shorter than eight characters", async () => {
    renderRegister();

    fillForm({ password: "1234567", confirmPassword: "1234567" });

    fireEvent.click(screen.getByRole("button", { name: "Register" }));

    expect(
      await screen.findByText("Password must contain at least 8 characters.")
    ).toBeInTheDocument();

    expect(mockRegister).not.toHaveBeenCalled();
  });

  it("rejects mismatched passwords", async () => {
    renderRegister();

    fillForm({ confirmPassword: "different123" });

    fireEvent.click(screen.getByRole("button", { name: "Register" }));

    expect(
      await screen.findByText("Passwords do not match.")
    ).toBeInTheDocument();

    expect(mockRegister).not.toHaveBeenCalled();
  });

  it("registers successfully and redirects to login", async () => {
    mockRegister.mockResolvedValue({ id: 1 });

    renderRegister();

    fillForm({ name: "  Test User  " });

    fireEvent.click(screen.getByRole("button", { name: "Register" }));

    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith(
        "Test User",
        "test@example.com",
        "password123"
      );
    });

    expect(await screen.findByText("Login Page")).toBeInTheDocument();
  });

  it("displays an error when registration fails", async () => {
    mockRegister.mockRejectedValue({
      response: {
        data: {
          detail: "Email already registered",
        },
      },
    });

    renderRegister();

    fillForm();

    fireEvent.click(screen.getByRole("button", { name: "Register" }));

    expect(
      await screen.findByText("Email already registered")
    ).toBeInTheDocument();
  });
});
