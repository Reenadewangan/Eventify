
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    CalendarDays,
    Ticket,
    CreditCard,
    Clock,
    ArrowLeft,
    RefreshCw,
    XCircle
} from "lucide-react";

import MainLayout from "../layouts/MainLayout";
import { useAuth } from "../context/AuthContext";

const API_URL = "http://127.0.0.1:8000";

function MyBookings() {
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [cancelError, setCancelError] = useState("");
    const [cancellingId, setCancellingId] = useState(null);

    const fetchBookings = async () => {
        const token = localStorage.getItem("access_token");

        if (!token) {
            setError("Please log in to view your bookings.");
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                `${API_URL}/bookings/my-bookings`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (response.status === 401) {
                throw new Error(
                    "Your session has expired. Please log in again."
                );
            }

            if (!response.ok) {
                throw new Error("Unable to retrieve your bookings.");
            }

            const data = await response.json();
            setBookings(Array.isArray(data) ? data : []);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!isAuthenticated) {
            navigate("/login");
            return;
        }

        fetchBookings();
    }, [isAuthenticated]);

    const handleCancelBooking = async (bookingId) => {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this booking? This action cannot be undone."
        );

        if (!confirmed) return;

        const token = localStorage.getItem("access_token");

        if (!token) {
            navigate("/login");
            return;
        }

        try {
            setCancellingId(bookingId);
            setCancelError("");

            const response = await fetch(
                `${API_URL}/bookings/${bookingId}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json().catch(() => ({}));

            if (response.status === 401) {
                throw new Error(
                    "Your session has expired. Please log in again."
                );
            }

            if (!response.ok) {
                throw new Error(
                    data.detail ||
                    data.message ||
                    "Unable to cancel this booking."
                );
            }

            // Update booking status without refreshing the page.
            setBookings((previousBookings) =>
                previousBookings.map((booking) =>
                    booking.id === bookingId
                        ? { ...booking, status: "cancelled" }
                        : booking
                )
            );

            alert("Booking cancelled successfully!");

        } catch (err) {
            setCancelError(err.message);
        } finally {
            setCancellingId(null);
        }
    };

    const formatDate = (date) => {
        if (!date) return "Not available";

        return new Date(date).toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    return (
        <MainLayout>
            <div className="max-w-7xl mx-auto px-6 py-10">

                <button
                    onClick={() => navigate("/events")}
                    className="flex items-center gap-2 text-indigo-600 mb-8 hover:text-indigo-800"
                >
                    <ArrowLeft size={18} />
                    Explore Events
                </button>

                <div className="mb-8">
                    <p className="text-indigo-600 font-semibold text-sm mb-2">
                        YOUR ACTIVITY
                    </p>

                    <h1 className="text-3xl font-bold text-slate-900">
                        My Bookings
                    </h1>

                    <p className="text-slate-500 mt-2">
                        View and manage your event ticket bookings.
                    </p>
                </div>

                {cancelError && (
                    <div className="mb-6 bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg flex justify-between items-center">
                        <p>{cancelError}</p>

                        <button
                            onClick={() => setCancelError("")}
                            className="text-red-700 font-semibold"
                        >
                            Dismiss
                        </button>
                    </div>
                )}

                {loading ? (
                    <div className="bg-white rounded-xl p-12 text-center">
                        <div className="animate-spin mx-auto mb-4 h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full" />

                        <p className="text-slate-500">
                            Loading your bookings...
                        </p>
                    </div>
                ) : error ? (
                    <div className="bg-white rounded-xl p-10 text-center">
                        <p className="text-red-600 mb-5">{error}</p>

                        <button
                            onClick={() => {
                                if (
                                    error.includes("Please log in") ||
                                    error.includes("session has expired")
                                ) {
                                    navigate("/login");
                                } else {
                                    fetchBookings();
                                }
                            }}
                            className="bg-indigo-600 text-white px-5 py-2 rounded-lg inline-flex items-center gap-2"
                        >
                            <RefreshCw size={17} />
                            Try Again
                        </button>
                    </div>
                ) : bookings.length === 0 ? (
                    <div className="bg-white rounded-xl p-12 text-center border border-slate-200">
                        <Ticket
                            size={48}
                            className="mx-auto text-slate-300 mb-4"
                        />

                        <h2 className="text-xl font-semibold text-slate-800">
                            No bookings yet
                        </h2>

                        <p className="text-slate-500 mt-2 mb-6">
                            You haven't booked any events yet.
                        </p>

                        <button
                            onClick={() => navigate("/events")}
                            className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700"
                        >
                            Explore Events
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="mb-6">
                            <p className="text-slate-600">
                                You have <strong>{bookings.length}</strong>{" "}
                                booking(s).
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {bookings.map((booking) => (
                                <div
                                    key={booking.id}
                                    className="bg-white rounded-xl border border-slate-200 shadow-sm p-6"
                                >
                                    <div className="flex justify-between items-center mb-5">
                                        <div>
                                            <p className="text-xs text-slate-400 uppercase tracking-wide">
                                                Booking ID
                                            </p>

                                            <h3 className="text-xl font-bold text-slate-900">
                                                #{booking.id}
                                            </h3>
                                        </div>

                                        <span
                                            className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                                                booking.status === "confirmed"
                                                    ? "bg-green-100 text-green-700"
                                                    : booking.status === "cancelled"
                                                    ? "bg-red-100 text-red-700"
                                                    : "bg-yellow-100 text-yellow-700"
                                            }`}
                                        >
                                            {booking.status}
                                        </span>
                                    </div>

                                    <div className="space-y-4 text-sm">

                                        <div className="flex items-center gap-3">
                                            <Ticket className="text-indigo-500" size={20} />

                                            <div>
                                                <p className="text-slate-400">
                                                    Event ID
                                                </p>

                                                <p className="font-medium text-slate-800">
                                                    #{booking.event_id}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <CalendarDays className="text-indigo-500" size={20} />

                                            <div>
                                                <p className="text-slate-400">
                                                    Tickets
                                                </p>

                                                <p className="font-medium text-slate-800">
                                                    {booking.tickets}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <CreditCard className="text-indigo-500" size={20} />

                                            <div>
                                                <p className="text-slate-400">
                                                    Total Amount
                                                </p>

                                                <p className="font-semibold text-slate-900">
                                                    ₹{booking.total_price}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <Clock className="text-indigo-500" size={20} />

                                            <div>
                                                <p className="text-slate-400">
                                                    Booked At
                                                </p>

                                                <p className="font-medium text-slate-800">
                                                    {formatDate(booking.booked_at)}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-3 mt-6">

                                        <button
                                            onClick={() =>
                                                navigate(`/events/${booking.event_id}`)
                                            }
                                            className="w-full border border-indigo-600 text-indigo-600 py-2.5 rounded-lg hover:bg-indigo-50"
                                        >
                                            View Event
                                        </button>

                                        {booking.status === "confirmed" && (
                                            <button
                                                onClick={() =>
                                                    handleCancelBooking(booking.id)
                                                }
                                                disabled={cancellingId === booking.id}
                                                className="w-full bg-red-50 text-red-600 border border-red-200 py-2.5 rounded-lg hover:bg-red-100 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                <XCircle size={18} />

                                                {cancellingId === booking.id
                                                    ? "Cancelling..."
                                                    : "Cancel Booking"}
                                            </button>
                                        )}

                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>
        </MainLayout>
    );
}

export default MyBookings;
