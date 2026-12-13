
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    Calendar,
    MapPin,
    Ticket,
    CreditCard,
    CheckCircle,
    AlertCircle
} from "lucide-react";

import MainLayout from "../layouts/MainLayout";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const API_URL = "http://127.0.0.1:8000";

function Booking() {
    const { eventId } = useParams();
    const navigate = useNavigate();

    const { isAuthenticated, loading: authLoading } = useAuth();
    const { darkMode } = useTheme();

    const [event, setEvent] = useState(null);
    const [tickets, setTickets] = useState(1);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [booking, setBooking] = useState(null);

    const pageBg = darkMode ? "bg-[#080d1b]" : "bg-slate-50";
    const cardBg = darkMode
        ? "bg-[#111b30] border-white/10"
        : "bg-white border-slate-200";
    const headingColor = darkMode ? "text-white" : "text-slate-900";
    const textColor = darkMode ? "text-slate-400" : "text-slate-500";
    const bodyColor = darkMode ? "text-slate-300" : "text-slate-600";
    const inputBg = darkMode
        ? "bg-[#0b1427] border-white/10 text-white"
        : "bg-white border-slate-300 text-slate-900";
    const summaryBg = darkMode ? "bg-[#0b1427]" : "bg-slate-50";
    const dividerColor = darkMode ? "border-white/10" : "border-slate-200";

    useEffect(() => {
        if (authLoading) return;

        if (!isAuthenticated) {
            navigate("/login");
            return;
        }

        const fetchEvent = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await fetch(
                    `${API_URL}/events/${eventId}`
                );

                if (!response.ok) {
                    throw new Error("Unable to fetch event details.");
                }

                const data = await response.json();
                setEvent(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchEvent();
    }, [eventId, isAuthenticated, authLoading, navigate]);

    const formatDate = (date) => {
        if (!date) return "Date not available";

        return new Date(date).toLocaleString("en-IN", {
            dateStyle: "long",
            timeStyle: "short"
        });
    };

    const isPastEvent = event
        ? new Date(event.event_date).getTime() <= Date.now()
        : false;

    const ticketPrice = Number(event?.ticket_price ?? 0);
    const availableTickets = Number(event?.available_tickets ?? 0);
    const totalAmount = ticketPrice * (Number(tickets) || 0);

    const handleBooking = async () => {
        const token = localStorage.getItem("access_token");

        if (!token) {
            navigate("/login");
            return;
        }

        if (!Number.isInteger(tickets) || tickets < 1) {
            setError("Please select at least one ticket.");
            return;
        }

        if (tickets > availableTickets) {
            setError(`Only ${availableTickets} tickets are available.`);
            return;
        }

        if (isPastEvent) {
            setError("Cannot book tickets for a past event.");
            return;
        }

        try {
            setSubmitting(true);
            setError("");

            const response = await fetch(`${API_URL}/bookings/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    event_id: Number(eventId),
                    tickets: tickets
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.detail || "Booking failed. Please try again."
                );
            }

            setBooking(data);

        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    if (authLoading || loading) {
        return (
            <MainLayout>
                <div className={`min-h-[60vh] ${pageBg} flex items-center justify-center px-6`}>
                    <p className={textColor}>
                        Loading booking details...
                    </p>
                </div>
            </MainLayout>
        );
    }

    if (error && !event) {
        return (
            <MainLayout>
                <div className={`min-h-[60vh] ${pageBg} px-6 py-16 text-center`}>
                    <p className="text-red-500 mb-5">{error}</p>

                    <button
                        onClick={() => navigate("/events")}
                        className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700"
                    >
                        Back to Events
                    </button>
                </div>
            </MainLayout>
        );
    }

    if (!event) return null;

    return (
        <MainLayout>
            <div className={`min-h-screen ${pageBg} transition-colors duration-300`}>
                <div className="max-w-4xl mx-auto px-6 py-10">

                    <button
                        onClick={() => navigate(`/events/${eventId}`)}
                        className="flex items-center gap-2 text-indigo-500 mb-8 hover:text-indigo-400 transition"
                    >
                        <ArrowLeft size={18} />
                        Back to Event
                    </button>

                    {booking ? (
                        <div className={`${cardBg} rounded-2xl border shadow-sm p-6 md:p-8 text-center`}>
                            <CheckCircle
                                size={64}
                                className="mx-auto text-green-500 mb-5"
                            />

                            <h1 className={`text-3xl font-bold ${headingColor}`}>
                                Booking Confirmed!
                            </h1>

                            <p className={`${textColor} mt-3`}>
                                Your tickets have been booked successfully.
                            </p>

                            <div className={`${summaryBg} rounded-xl p-5 md:p-6 mt-8 text-left space-y-5`}>
                                <div className="flex justify-between gap-4">
                                    <span className={textColor}>Booking ID</span>
                                    <strong className={headingColor}>#{booking.id}</strong>
                                </div>

                                <div className="flex justify-between gap-4">
                                    <span className={textColor}>Event</span>
                                    <strong className={`${headingColor} text-right`}>
                                        {event.title}
                                    </strong>
                                </div>

                                <div className="flex justify-between gap-4">
                                    <span className={textColor}>Tickets</span>
                                    <strong className={headingColor}>
                                        {booking.tickets}
                                    </strong>
                                </div>

                                <div className="flex justify-between gap-4">
                                    <span className={textColor}>Total Amount</span>
                                    <strong className="text-green-500">
                                        ₹{Number(booking.total_price).toFixed(2)}
                                    </strong>
                                </div>

                                <div className="flex justify-between gap-4">
                                    <span className={textColor}>Status</span>
                                    <strong className="text-green-500 capitalize">
                                        {booking.status}
                                    </strong>
                                </div>
                            </div>

                            <button
                                onClick={() => navigate("/my-bookings")}
                                className="w-full mt-7 bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition font-semibold"
                            >
                                View My Bookings
                            </button>

                            <button
                                onClick={() => navigate("/events")}
                                className="mt-4 text-indigo-500 hover:text-indigo-400 transition"
                            >
                                Explore More Events
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="mb-8">
                                <p className="text-indigo-500 font-semibold text-sm mb-2 tracking-wider">
                                    TICKET BOOKING
                                </p>

                                <h1 className={`text-3xl font-bold ${headingColor}`}>
                                    Book Your Tickets
                                </h1>

                                <p className={`${textColor} mt-2`}>
                                    Review your event details and confirm your booking.
                                </p>
                            </div>

                            <div className={`${cardBg} rounded-2xl border shadow-sm p-6 md:p-8`}>

                                <h2 className={`text-2xl font-bold ${headingColor} mb-6`}>
                                    {event.title}
                                </h2>

                                <div className={`space-y-5 ${bodyColor}`}>

                                    <div className="flex items-center gap-3">
                                        <Calendar className="text-indigo-500 shrink-0" size={21} />
                                        <span>{formatDate(event.event_date)}</span>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <MapPin className="text-indigo-500 shrink-0" size={21} />
                                        <span>{event.location}</span>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <Ticket className="text-indigo-500 shrink-0" size={21} />
                                        <span>{availableTickets} tickets available</span>
                                    </div>

                                </div>

                                <p className={`${textColor} mt-6 leading-relaxed`}>
                                    {event.description}
                                </p>

                                <div className={`border-t ${dividerColor} my-7`} />

                                {error && (
                                    <div className={`p-4 rounded-lg mb-5 flex gap-2 items-start ${
                                        darkMode
                                            ? "bg-red-500/10 text-red-400 border border-red-500/20"
                                            : "bg-red-50 text-red-700"
                                    }`}>
                                        <AlertCircle size={20} className="shrink-0" />
                                        <span>{error}</span>
                                    </div>
                                )}

                                {isPastEvent && (
                                    <div className={`p-4 rounded-lg mb-5 ${
                                        darkMode
                                            ? "bg-red-500/10 text-red-400 border border-red-500/20"
                                            : "bg-red-50 text-red-700"
                                    }`}>
                                        This event has already passed. Ticket booking is unavailable.
                                    </div>
                                )}

                                {availableTickets === 0 && !isPastEvent && (
                                    <div className={`p-4 rounded-lg mb-5 ${
                                        darkMode
                                            ? "bg-yellow-500/10 text-yellow-300 border border-yellow-500/20"
                                            : "bg-yellow-50 text-yellow-800"
                                    }`}>
                                        Sorry, this event is sold out.
                                    </div>
                                )}

                                <div className="mb-7">
                                    <label className={`block font-semibold ${headingColor} mb-3`}>
                                        Number of Tickets
                                    </label>

                                    <input
                                        type="number"
                                        min="1"
                                        max={availableTickets}
                                        value={tickets}
                                        onChange={(e) => {
                                            const value = e.target.value;

                                            setTickets(
                                                value === "" ? "" : Number(value)
                                            );

                                            setError("");
                                        }}
                                        className={`w-full rounded-lg px-4 py-3 border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${inputBg}`}
                                        disabled={isPastEvent || availableTickets === 0}
                                    />
                                </div>

                                <div className={`${summaryBg} rounded-xl p-5 space-y-4`}>
                                    <div className="flex justify-between gap-4">
                                        <span className={textColor}>
                                            Price per ticket
                                        </span>
                                        <strong className={headingColor}>
                                            ₹{ticketPrice.toFixed(2)}
                                        </strong>
                                    </div>

                                    <div className="flex justify-between gap-4">
                                        <span className={textColor}>
                                            Number of tickets
                                        </span>
                                        <strong className={headingColor}>
                                            {tickets || 0}
                                        </strong>
                                    </div>

                                    <div className={`border-t ${dividerColor} pt-4 flex justify-between items-center gap-4`}>
                                        <span className={`font-semibold ${headingColor}`}>
                                            Total Amount
                                        </span>

                                        <span className="text-2xl font-bold text-indigo-500">
                                            ₹{totalAmount.toFixed(2)}
                                        </span>
                                    </div>
                                </div>

                                <button
                                    onClick={handleBooking}
                                    disabled={
                                        submitting ||
                                        isPastEvent ||
                                        availableTickets === 0 ||
                                        !Number.isInteger(tickets) ||
                                        tickets < 1 ||
                                        tickets > availableTickets
                                    }
                                    className="w-full mt-7 bg-indigo-600 text-white py-3.5 rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-slate-400 disabled:cursor-not-allowed flex justify-center items-center gap-2 transition"
                                >
                                    <CreditCard size={19} />
                                    {submitting ? "Processing..." : "Confirm Booking"}
                                </button>

                                <p className={`${textColor} text-xs text-center mt-4`}>
                                    Your booking will be confirmed after successful submission.
                                </p>

                            </div>
                        </>
                    )}
                </div>
            </div>
        </MainLayout>
    );
}

export default Booking;