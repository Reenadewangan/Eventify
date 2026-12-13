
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
import { useTheme } from "../context/ThemeContext";

const API_URL = "http://127.0.0.1:8000";

function MyBookings() {
    const navigate = useNavigate();

    const { isAuthenticated } = useAuth();
    const { darkMode } = useTheme();

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [cancelError, setCancelError] = useState("");
    const [cancellingId, setCancellingId] = useState(null);

    const pageBg = darkMode ? "bg-[#080d1b]" : "bg-slate-50";

    const cardBg = darkMode
        ? "bg-[#111b30] border-white/10"
        : "bg-white border-slate-200";

    const headingColor = darkMode ? "text-white" : "text-slate-900";
    const textColor = darkMode ? "text-slate-400" : "text-slate-500";
    const bodyColor = darkMode ? "text-slate-300" : "text-slate-600";

    const dividerColor = darkMode ? "border-white/10" : "border-slate-200";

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

    const getStatusStyle = (status) => {
        if (status === "confirmed") {
            return darkMode
                ? "bg-green-500/10 text-green-400 border border-green-500/20"
                : "bg-green-100 text-green-700";
        }

        if (status === "cancelled") {
            return darkMode
                ? "bg-red-500/10 text-red-400 border border-red-500/20"
                : "bg-red-100 text-red-700";
        }

        return darkMode
            ? "bg-yellow-500/10 text-yellow-300 border border-yellow-500/20"
            : "bg-yellow-100 text-yellow-700";
    };

    const infoItems = (booking) => [
        {
            icon: <Ticket className="text-indigo-500" size={20} />,
            label: "Event ID",
            value: `#${booking.event_id}`
        },
        {
            icon: <CalendarDays className="text-indigo-500" size={20} />,
            label: "Tickets",
            value: booking.tickets
        },
        {
            icon: <CreditCard className="text-indigo-500" size={20} />,
            label: "Total Amount",
            value: `₹${booking.total_price}`
        },
        {
            icon: <Clock className="text-indigo-500" size={20} />,
            label: "Booked At",
            value: formatDate(booking.booked_at)
        }
    ];

    return (
        <MainLayout>
            <div className={`min-h-screen ${pageBg} transition-colors duration-300`}>
                <div className="max-w-7xl mx-auto px-6 py-10">

                    {/* Back Navigation */}
                    <button
                        onClick={() => navigate("/events")}
                        className="flex items-center gap-2 text-indigo-500 mb-8 hover:text-indigo-400 transition"
                    >
                        <ArrowLeft size={18} />
                        Explore Events
                    </button>

                    {/* Page Header */}
                    <div className="mb-8">
                        <p className="text-indigo-500 font-semibold text-sm mb-2 tracking-wider">
                            YOUR ACTIVITY
                        </p>

                        <h1 className={`text-3xl font-bold ${headingColor}`}>
                            My Bookings
                        </h1>

                        <p className={`${textColor} mt-2`}>
                            View and manage your event ticket bookings.
                        </p>
                    </div>

                    {/* Cancellation Error */}
                    {cancelError && (
                        <div className={`mb-6 p-4 rounded-lg border flex justify-between items-center gap-4 ${
                            darkMode
                                ? "bg-red-500/10 border-red-500/20 text-red-400"
                                : "bg-red-50 border-red-200 text-red-700"
                        }`}>
                            <p>{cancelError}</p>

                            <button
                                onClick={() => setCancelError("")}
                                className="font-semibold shrink-0 hover:opacity-70"
                            >
                                Dismiss
                            </button>
                        </div>
                    )}

                    {/* Loading */}
                    {loading ? (
                        <div className={`${cardBg} border rounded-xl p-12 text-center`}>
                            <div className="animate-spin mx-auto mb-4 h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full" />

                            <p className={textColor}>
                                Loading your bookings...
                            </p>
                        </div>
                    ) : error ? (
                        /* Error State */
                        <div className={`${cardBg} border rounded-xl p-10 text-center`}>
                            <p className="text-red-500 mb-5">{error}</p>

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
                                className="bg-indigo-600 text-white px-5 py-2 rounded-lg inline-flex items-center gap-2 hover:bg-indigo-700 transition"
                            >
                                <RefreshCw size={17} />
                                Try Again
                            </button>
                        </div>
                    ) : bookings.length === 0 ? (
                        /* Empty State */
                        <div className={`${cardBg} border rounded-xl p-12 text-center`}>
                            <Ticket
                                size={48}
                                className={`mx-auto mb-4 ${
                                    darkMode ? "text-slate-600" : "text-slate-300"
                                }`}
                            />

                            <h2 className={`text-xl font-semibold ${headingColor}`}>
                                No bookings yet
                            </h2>

                            <p className={`${textColor} mt-2 mb-6`}>
                                You haven't booked any events yet.
                            </p>

                            <button
                                onClick={() => navigate("/events")}
                                className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition"
                            >
                                Explore Events
                            </button>
                        </div>
                    ) : (
                        /* Booking List */
                        <>
                            <div className="mb-6">
                                <p className={bodyColor}>
                                    You have{" "}
                                    <strong className={headingColor}>
                                        {bookings.length}
                                    </strong>{" "}
                                    booking(s).
                                </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {bookings.map((booking) => (
                                    <div
                                        key={booking.id}
                                        className={`${cardBg} border rounded-xl shadow-sm p-6 transition-colors duration-300`}
                                    >
                                        {/* Booking Header */}
                                        <div className="flex justify-between items-center mb-5 gap-3">
                                            <div>
                                                <p className={`text-xs uppercase tracking-wide ${textColor}`}>
                                                    Booking ID
                                                </p>

                                                <h3 className={`text-xl font-bold ${headingColor}`}>
                                                    #{booking.id}
                                                </h3>
                                            </div>

                                            <span
                                                className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${getStatusStyle(
                                                    booking.status
                                                )}`}
                                            >
                                                {booking.status}
                                            </span>
                                        </div>

                                        {/* Booking Details */}
                                        <div className="space-y-4 text-sm">
                                            {infoItems(booking).map((item, index) => (
                                                <div
                                                    key={index}
                                                    className="flex items-center gap-3"
                                                >
                                                    {item.icon}

                                                    <div>
                                                        <p className={textColor}>
                                                            {item.label}
                                                        </p>

                                                        <p className={`font-medium ${headingColor}`}>
                                                            {item.value}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Actions */}
                                        <div className={`flex flex-col gap-3 mt-6 pt-5 border-t ${dividerColor}`}>
                                            <button
                                                onClick={() =>
                                                    navigate(`/events/${booking.event_id}`)
                                                }
                                                className={`w-full border border-indigo-500 text-indigo-500 py-2.5 rounded-lg transition ${
                                                    darkMode
                                                        ? "hover:bg-indigo-500/10"
                                                        : "hover:bg-indigo-50"
                                                }`}
                                            >
                                                View Event
                                            </button>

                                            {booking.status === "confirmed" && (
                                                <button
                                                    onClick={() =>
                                                        handleCancelBooking(booking.id)
                                                    }
                                                    disabled={cancellingId === booking.id}
                                                    className={`w-full py-2.5 rounded-lg border flex items-center justify-center gap-2 transition disabled:opacity-50 disabled:cursor-not-allowed ${
                                                        darkMode
                                                            ? "bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20"
                                                            : "bg-red-50 text-red-600 border-red-200 hover:bg-red-100"
                                                    }`}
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
            </div>
        </MainLayout>
    );
}

export default MyBookings;
