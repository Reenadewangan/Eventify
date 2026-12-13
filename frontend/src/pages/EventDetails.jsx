
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    CalendarDays,
    MapPin,
    Ticket,
    Clock,
    ShieldCheck,
    ArrowRight,
} from "lucide-react";

import { useTheme } from "../context/ThemeContext";

const API_URL = "http://127.0.0.1:8000";

function EventDetails() {
    const { eventId } = useParams();
    const navigate = useNavigate();

    const { darkMode } = useTheme();

    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchEvent = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await fetch(`${API_URL}/events/${eventId}`);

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
    }, [eventId]);

    const formatDate = (date) => {
        if (!date) return "Date not available";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
    };

    const formatTime = (date) => {
        if (!date) return "Time not available";

        return new Date(date).toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    // Theme styles
    const pageBg = darkMode
        ? "bg-[#080d1b] text-slate-100"
        : "bg-slate-50 text-slate-900";

    const cardBg = darkMode
        ? "bg-[#111b30] border-white/10"
        : "bg-white border-slate-200";

    const headingColor = darkMode
        ? "text-white"
        : "text-slate-900";

    const textColor = darkMode
        ? "text-slate-400"
        : "text-slate-500";

    const navbarBg = darkMode
        ? "bg-[#0d1426]/95 border-white/10"
        : "bg-white border-slate-200";

    const iconBg = darkMode
        ? "bg-indigo-500/10"
        : "bg-indigo-50";

    // Loading State
    if (loading) {
        return (
            <div className={`min-h-screen flex items-center justify-center transition-colors duration-300 ${pageBg}`}>
                <div className="text-center">

                    <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-600 rounded-full animate-spin mx-auto"></div>

                    <p className={`${textColor} mt-4 font-medium`}>
                        Loading event details...
                    </p>

                </div>
            </div>
        );
    }

    // Error State
    if (error || !event) {
        return (
            <div className={`min-h-screen flex items-center justify-center px-6 transition-colors duration-300 ${pageBg}`}>

                <div className={`rounded-2xl shadow-sm border p-10 text-center max-w-md w-full ${cardBg}`}>

                    <CalendarDays
                        size={45}
                        className="text-indigo-500 mx-auto"
                    />

                    <h2 className={`text-2xl font-bold mt-5 ${headingColor}`}>
                        Event Not Found
                    </h2>

                    <p className={`${textColor} mt-3`}>
                        {error || "This event may no longer be available."}
                    </p>

                    <button
                        onClick={() => navigate("/events")}
                        className="mt-7 bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-500 transition"
                    >
                        Back to Events
                    </button>

                </div>
            </div>
        );
    }

    const availableTickets = Number(event.available_tickets ?? 0);
    const ticketPrice = Number(event.ticket_price ?? 0);
    const isSoldOut = availableTickets <= 0;

    return (
        <div className={`min-h-screen transition-colors duration-300 ${pageBg}`}>

            {/* Navbar */}
            <nav className={`sticky top-0 z-50 backdrop-blur-xl border-b transition-colors ${navbarBg}`}>

                <div className="max-w-7xl mx-auto px-6 py-5">

                    <div className="flex justify-between items-center">

                        <h1
                            onClick={() => navigate("/")}
                            className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 cursor-pointer tracking-tight"
                        >
                            Eventify<span className={darkMode ? "text-white" : "text-slate-900"}>.</span>
                        </h1>

                        <button
                            onClick={() => navigate("/events")}
                            className={`font-medium transition ${
                                darkMode
                                    ? "text-slate-300 hover:text-indigo-400"
                                    : "text-slate-600 hover:text-indigo-600"
                            }`}
                        >
                            Explore Events
                        </button>

                    </div>

                </div>

            </nav>

            <main className="max-w-6xl mx-auto px-6 py-10">

                {/* Back Button */}
                <button
                    onClick={() => navigate(-1)}
                    className={`flex items-center gap-2 font-medium mb-8 transition ${
                        darkMode
                            ? "text-slate-400 hover:text-indigo-400"
                            : "text-slate-600 hover:text-indigo-600"
                    }`}
                >
                    <ArrowLeft size={19} />
                    Back to Events
                </button>

                {/* Event Banner */}
                <div className="relative bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-600 rounded-3xl overflow-hidden min-h-[280px] flex items-center">

                    <div className="absolute top-0 right-0 w-80 h-80 bg-white opacity-5 rounded-full -translate-y-1/3 translate-x-1/4"></div>

                    <div className="absolute bottom-0 right-24 w-56 h-56 bg-white opacity-5 rounded-full translate-y-1/2"></div>

                    <div className="relative z-10 p-8 md:p-14 max-w-3xl">

                        <span className="inline-block bg-white/15 text-white text-sm font-semibold px-4 py-2 rounded-full">
                            {event.category || "Event"}
                        </span>

                        <h1 className="text-3xl md:text-5xl font-bold text-white mt-6 leading-tight">
                            {event.title}
                        </h1>

                        <p className="text-indigo-100 mt-5 text-lg">
                            Discover experiences that matter.
                        </p>

                    </div>

                    <CalendarDays
                        size={170}
                        className="absolute right-12 bottom-8 text-white/10 hidden md:block"
                    />

                </div>

                {/* Event Information */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-10">

                    {/* Left Section */}
                    <div className="lg:col-span-2 space-y-8">

                        {/* About Event */}
                        <div className={`rounded-2xl border p-7 md:p-9 transition-colors ${cardBg}`}>

                            <p className="text-indigo-500 font-semibold text-sm">
                                ABOUT THIS EVENT
                            </p>

                            <h2 className={`text-2xl font-bold mt-2 ${headingColor}`}>
                                Event Overview
                            </h2>

                            <p className={`${textColor} leading-8 mt-5`}>
                                {event.description || "No description available for this event."}
                            </p>

                        </div>

                        {/* Event Information */}
                        <div className={`rounded-2xl border p-7 md:p-9 transition-colors ${cardBg}`}>

                            <h2 className={`text-2xl font-bold mb-7 ${headingColor}`}>
                                Event Information
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-7">

                                {/* Date */}
                                <div className="flex gap-4">

                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
                                        <CalendarDays className="text-indigo-500" size={23} />
                                    </div>

                                    <div>
                                        <p className={`text-sm font-medium ${textColor}`}>
                                            Event Date
                                        </p>

                                        <p className={`font-semibold mt-1 ${headingColor}`}>
                                            {formatDate(event.event_date)}
                                        </p>
                                    </div>

                                </div>

                                {/* Time */}
                                <div className="flex gap-4">

                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
                                        <Clock className="text-indigo-500" size={23} />
                                    </div>

                                    <div>
                                        <p className={`text-sm font-medium ${textColor}`}>
                                            Event Time
                                        </p>

                                        <p className={`font-semibold mt-1 ${headingColor}`}>
                                            {formatTime(event.event_date)}
                                        </p>
                                    </div>

                                </div>

                                {/* Location */}
                                <div className="flex gap-4">

                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
                                        <MapPin className="text-indigo-500" size={23} />
                                    </div>

                                    <div>
                                        <p className={`text-sm font-medium ${textColor}`}>
                                            Event Location
                                        </p>

                                        <p className={`font-semibold mt-1 ${headingColor}`}>
                                            {event.location || "Location not available"}
                                        </p>
                                    </div>

                                </div>

                                {/* Tickets */}
                                <div className="flex gap-4">

                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
                                        <Ticket className="text-indigo-500" size={23} />
                                    </div>

                                    <div>
                                        <p className={`text-sm font-medium ${textColor}`}>
                                            Available Tickets
                                        </p>

                                        <p className={`font-semibold mt-1 ${headingColor}`}>
                                            {event.available_tickets ?? "N/A"}
                                        </p>
                                    </div>

                                </div>

                            </div>

                        </div>

                    </div>

                    {/* Right Booking Card */}
                    <div>

                        <div className={`rounded-2xl border shadow-sm p-7 sticky top-28 transition-colors ${cardBg}`}>

                            <p className={`font-medium text-sm ${textColor}`}>
                                TICKET PRICE
                            </p>

                            <div className="flex items-baseline gap-1 mt-2">

                                <span className="text-4xl font-bold text-indigo-600 dark:text-indigo-400">
                                    ₹{ticketPrice.toFixed(2)}
                                </span>

                                <span className={`text-sm ${textColor}`}>
                                    / person
                                </span>

                            </div>

                            <div className={`border-t my-7 ${
                                darkMode ? "border-white/10" : "border-slate-100"
                            }`}></div>

                            <div className="flex justify-between items-center">

                                <span className={`text-sm ${textColor}`}>
                                    Available Tickets
                                </span>

                                <span className={`font-semibold ${headingColor}`}>
                                    {event.available_tickets ?? "N/A"}
                                </span>

                            </div>

                            <div className="flex justify-between items-center mt-5">

                                <span className={`text-sm ${textColor}`}>
                                    Category
                                </span>

                                <span className={`font-semibold ${headingColor}`}>
                                    {event.category || "Other"}
                                </span>

                            </div>

                            <button
                                onClick={() => navigate(`/book/${event.id}`)}
                                disabled={isSoldOut}
                                className={`w-full mt-8 flex items-center justify-center gap-2 py-4 rounded-xl font-semibold transition ${
                                    isSoldOut
                                        ? darkMode
                                            ? "bg-slate-700 text-slate-400 cursor-not-allowed"
                                            : "bg-slate-200 text-slate-500 cursor-not-allowed"
                                        : "bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-600/20"
                                }`}
                            >
                                {isSoldOut ? "Sold Out" : "Book Tickets"}

                                {!isSoldOut && <ArrowRight size={19} />}
                            </button>

                            <div className={`flex items-center justify-center gap-2 mt-5 text-xs ${textColor}`}>
                                <ShieldCheck size={16} />
                                Secure ticket booking
                            </div>

                        </div>

                    </div>

                </div>

            </main>

            {/* Footer */}
            <footer className={`border-t py-8 text-center mt-16 transition-colors ${
                darkMode
                    ? "bg-[#0d1426] border-white/10"
                    : "bg-white border-slate-200"
            }`}>

                <h2 className={`text-xl font-bold ${
                    darkMode ? "text-white" : "text-slate-900"
                }`}>
                    Eventify.
                </h2>

                <p className={`mt-2 text-sm ${textColor}`}>
                    Discover Events. Book Experiences.
                </p>

                <p className={`mt-4 text-xs ${textColor}`}>
                    © 2026 Eventify. All rights reserved.
                </p>

            </footer>

        </div>
    );
}

export default EventDetails;
