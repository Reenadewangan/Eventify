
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

const API_URL = "http://127.0.0.1:8000";

function Booking() {
    const { eventId } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated, loading: authLoading } = useAuth();

    const [event, setEvent] = useState(null);
    const [tickets, setTickets] = useState(1);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [booking, setBooking] = useState(null);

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
    const totalAmount = ticketPrice * tickets;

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
                <div className="max-w-4xl mx-auto px-6 py-16 text-center">
                    <p className="text-slate-500">Loading booking details...</p>
                </div>
            </MainLayout>
        );
    }

    if (error && !event) {
        return (
            <MainLayout>
                <div className="max-w-4xl mx-auto px-6 py-16 text-center">
                    <p className="text-red-600 mb-5">{error}</p>
                    <button
                        onClick={() => navigate("/events")}
                        className="bg-indigo-600 text-white px-5 py-2 rounded-lg"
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
            <div className="max-w-4xl mx-auto px-6 py-10">

                <button
                    onClick={() => navigate(`/events/${eventId}`)}
                    className="flex items-center gap-2 text-indigo-600 mb-8 hover:text-indigo-800"
                >
                    <ArrowLeft size={18} />
                    Back to Event
                </button>

                {booking ? (
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center">
                        <CheckCircle
                            size={64}
                            className="mx-auto text-green-500 mb-5"
                        />

                        <h1 className="text-3xl font-bold text-slate-900">
                            Booking Confirmed!
                        </h1>

                        <p className="text-slate-500 mt-3">
                            Your tickets have been booked successfully.
                        </p>

                        <div className="bg-slate-50 rounded-xl p-6 mt-8 text-left space-y-4">
                            <div className="flex justify-between">
                                <span className="text-slate-500">Booking ID</span>
                                <strong>#{booking.id}</strong>
                            </div>

                            <div className="flex justify-between">
                                <span className="text-slate-500">Event</span>
                                <strong>{event.title}</strong>
                            </div>

                            <div className="flex justify-between">
                                <span className="text-slate-500">Tickets</span>
                                <strong>{booking.tickets}</strong>
                            </div>

                            <div className="flex justify-between">
                                <span className="text-slate-500">Total Amount</span>
                                <strong className="text-green-700">
                                    ₹{Number(booking.total_price).toFixed(2)}
                                </strong>
                            </div>

                            <div className="flex justify-between">
                                <span className="text-slate-500">Status</span>
                                <strong className="text-green-700 capitalize">
                                    {booking.status}
                                </strong>
                            </div>
                        </div>

                        <button
                            onClick={() => navigate("/my-bookings")}
                            className="w-full mt-7 bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700"
                        >
                            View My Bookings
                        </button>

                        <button
                            onClick={() => navigate("/events")}
                            className="mt-4 text-indigo-600 hover:text-indigo-800"
                        >
                            Explore More Events
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="mb-8">
                            <p className="text-indigo-600 font-semibold text-sm mb-2">
                                TICKET BOOKING
                            </p>

                            <h1 className="text-3xl font-bold text-slate-900">
                                Book Your Tickets
                            </h1>

                            <p className="text-slate-500 mt-2">
                                Review your event details and confirm your booking.
                            </p>
                        </div>

                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8">

                            <h2 className="text-2xl font-bold text-slate-900 mb-6">
                                {event.title}
                            </h2>

                            <div className="space-y-5 text-slate-600">

                                <div className="flex items-center gap-3">
                                    <Calendar className="text-indigo-500" size={21} />
                                    <span>{formatDate(event.event_date)}</span>
                                </div>

                                <div className="flex items-center gap-3">
                                    <MapPin className="text-indigo-500" size={21} />
                                    <span>{event.location}</span>
                                </div>

                                <div className="flex items-center gap-3">
                                    <Ticket className="text-indigo-500" size={21} />
                                    <span>{availableTickets} tickets available</span>
                                </div>

                            </div>

                            <p className="text-slate-500 mt-6">
                                {event.description}
                            </p>

                            <div className="border-t border-slate-200 my-7" />

                            {error && (
                                <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-5 flex gap-2 items-start">
                                    <AlertCircle size={20} />
                                    <span>{error}</span>
                                </div>
                            )}

                            {isPastEvent && (
                                <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-5">
                                    This event has already passed. Ticket booking is unavailable.
                                </div>
                            )}

                            {availableTickets === 0 && !isPastEvent && (
                                <div className="bg-yellow-50 text-yellow-800 p-4 rounded-lg mb-5">
                                    Sorry, this event is sold out.
                                </div>
                            )}

                            <div className="mb-7">
                                <label className="block font-semibold text-slate-800 mb-3">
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
                                    className="w-full border border-slate-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    disabled={isPastEvent || availableTickets === 0}
                                />
                            </div>

                            <div className="bg-slate-50 rounded-xl p-5 space-y-4">
                                <div className="flex justify-between">
                                    <span className="text-slate-500">
                                        Price per ticket
                                    </span>
                                    <strong>₹{ticketPrice.toFixed(2)}</strong>
                                </div>

                                <div className="flex justify-between">
                                    <span className="text-slate-500">
                                        Number of tickets
                                    </span>
                                    <strong>{tickets || 0}</strong>
                                </div>

                                <div className="border-t border-slate-200 pt-4 flex justify-between items-center">
                                    <span className="font-semibold text-slate-900">
                                        Total Amount
                                    </span>
                                    <span className="text-2xl font-bold text-indigo-600">
                                        ₹{(ticketPrice * (Number(tickets) || 0)).toFixed(2)}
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
                                className="w-full mt-7 bg-indigo-600 text-white py-3.5 rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-slate-400 disabled:cursor-not-allowed flex justify-center items-center gap-2"
                            >
                                <CreditCard size={19} />
                                {submitting ? "Processing..." : "Confirm Booking"}
                            </button>

                            <p className="text-xs text-slate-400 text-center mt-4">
                                Your booking will be confirmed after successful submission.
                            </p>

                        </div>
                    </>
                )}
            </div>
        </MainLayout>
    );
}

export default Booking;
