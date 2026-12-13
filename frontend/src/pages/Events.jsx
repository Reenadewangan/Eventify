
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Search,
    MapPin,
    Calendar,
    Ticket,
    ArrowRight,
    Sparkles
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const API_URL = "http://127.0.0.1:8000";

function Events() {
    const navigate = useNavigate();

    const { isAuthenticated, logout } = useAuth();
    const { darkMode } = useTheme();

    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");

    const categories = [
        "All",
        "Technology",
        "Music",
        "Sports",
        "Business",
        "Arts",
        "Other"
    ];

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const response = await fetch(`${API_URL}/events/`);

                if (!response.ok) {
                    throw new Error("Failed to load events.");
                }

                const data = await response.json();

                const eventList = Array.isArray(data)
                    ? data
                    : Array.isArray(data.value)
                    ? data.value
                    : [];

                setEvents(eventList);

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchEvents();
    }, []);

    const filteredEvents = events.filter((event) => {
        const searchTerm = search.toLowerCase();

        const matchesSearch =
            event.title?.toLowerCase().includes(searchTerm) ||
            event.location?.toLowerCase().includes(searchTerm);

        const matchesCategory =
            category === "All" || event.category === category;

        return matchesSearch && matchesCategory;
    });

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <div className={`min-h-screen transition-colors duration-300 ${
            darkMode
                ? "bg-[#080d1b] text-slate-100"
                : "bg-slate-50 text-slate-900"
        }`}>

            {/* Navbar */}
            <header className={`sticky top-0 z-50 backdrop-blur-xl border-b px-6 py-5 transition-colors ${
                darkMode
                    ? "bg-[#0d1426]/95 border-white/10"
                    : "bg-white/95 border-slate-200"
            }`}>
                <div className="max-w-7xl mx-auto flex justify-between items-center">

                    <h1
                        className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 cursor-pointer tracking-tight"
                        onClick={() => navigate("/")}
                    >
                        Eventify<span className={darkMode ? "text-white" : "text-slate-900"}>.</span>
                    </h1>

                    <nav className="flex gap-3 md:gap-6 items-center text-sm font-medium">

                        <button
                            onClick={() => navigate("/")}
                            className={`transition ${
                                darkMode
                                    ? "text-slate-300 hover:text-white"
                                    : "text-slate-600 hover:text-indigo-600"
                            }`}
                        >
                            Home
                        </button>

                        {isAuthenticated && (
                            <>
                                <button
                                    onClick={() => navigate("/profile")}
                                    className={`hidden sm:block transition ${
                                        darkMode
                                            ? "text-slate-300 hover:text-white"
                                            : "text-slate-600 hover:text-indigo-600"
                                    }`}
                                >
                                    Profile
                                </button>

                                <button
                                    onClick={() => navigate("/my-bookings")}
                                    className={`hidden sm:block transition ${
                                        darkMode
                                            ? "text-slate-300 hover:text-white"
                                            : "text-slate-600 hover:text-indigo-600"
                                    }`}
                                >
                                    My Bookings
                                </button>
                            </>
                        )}

                        {isAuthenticated ? (
                            <button
                                onClick={handleLogout}
                                className={`px-4 py-2 rounded-lg transition ${
                                    darkMode
                                        ? "bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500 hover:text-white"
                                        : "bg-red-50 text-red-600 border border-red-200 hover:bg-red-600 hover:text-white"
                                }`}
                            >
                                Logout
                            </button>
                        ) : (
                            <button
                                onClick={() => navigate("/login")}
                                className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-500 transition"
                            >
                                Login
                            </button>
                        )}

                    </nav>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-6 py-12">

                {/* Page Heading */}
                <div className="mb-10">

                    <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-semibold text-sm mb-3">
                        <Sparkles size={16} />
                        DISCOVER EXPERIENCES
                    </div>

                    <h2 className={`text-4xl md:text-5xl font-bold tracking-tight ${
                        darkMode ? "text-white" : "text-slate-900"
                    }`}>
                        Explore Events
                    </h2>

                    <p className={`mt-4 text-base md:text-lg max-w-2xl ${
                        darkMode ? "text-slate-400" : "text-slate-500"
                    }`}>
                        Discover amazing experiences, connect with people
                        and find your next unforgettable event.
                    </p>

                </div>

                {/* Search */}
                <div className={`p-3 rounded-2xl border mb-8 shadow-sm transition-colors ${
                    darkMode
                        ? "bg-[#111b30] border-white/10"
                        : "bg-white border-slate-200"
                }`}>

                    <div className="relative">

                        <Search
                            className={`absolute left-4 top-1/2 -translate-y-1/2 ${
                                darkMode ? "text-slate-500" : "text-slate-400"
                            }`}
                            size={20}
                        />

                        <input
                            type="text"
                            placeholder="Search by event name or location..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className={`w-full border rounded-xl py-4 pl-12 pr-4 outline-none transition ${
                                darkMode
                                    ? "bg-[#0b1324] border-white/10 text-white placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                                    : "bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10"
                            }`}
                        />

                    </div>
                </div>

                {/* Category Filters */}
                <div className="flex flex-wrap gap-3 mb-9">

                    {categories.map((item) => (
                        <button
                            key={item}
                            onClick={() => setCategory(item)}
                            className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-200 ${
                                category === item
                                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                                    : darkMode
                                    ? "bg-[#111b30] text-slate-400 border border-white/10 hover:border-indigo-500/50 hover:text-white"
                                    : "bg-white text-slate-600 border border-slate-200 hover:border-indigo-500 hover:text-indigo-600"
                            }`}
                        >
                            {item}
                        </button>
                    ))}

                </div>

                {/* Loading */}
                {loading ? (

                    <div className="text-center py-24">

                        <div className="w-10 h-10 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mx-auto mb-5"></div>

                        <p className={darkMode ? "text-slate-400" : "text-slate-500"}>
                            Loading amazing events...
                        </p>

                    </div>

                ) : error ? (

                    /* Error */
                    <div className={`text-center py-20 rounded-2xl border ${
                        darkMode
                            ? "bg-[#111b30] border-red-500/20"
                            : "bg-white border-red-200"
                    }`}>

                        <p className="text-red-500">{error}</p>

                        <button
                            onClick={() => window.location.reload()}
                            className="mt-5 bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-500 transition"
                        >
                            Try Again
                        </button>

                    </div>

                ) : filteredEvents.length === 0 ? (

                    /* Empty State */
                    <div className={`text-center py-24 rounded-2xl border ${
                        darkMode
                            ? "bg-[#111b30] border-white/10"
                            : "bg-white border-slate-200"
                    }`}>

                        <Ticket
                            size={44}
                            className={`mx-auto ${
                                darkMode ? "text-slate-500" : "text-slate-400"
                            }`}
                        />

                        <h3 className={`text-xl font-semibold mt-5 ${
                            darkMode ? "text-white" : "text-slate-900"
                        }`}>
                            No events found
                        </h3>

                        <p className={`mt-2 ${
                            darkMode ? "text-slate-400" : "text-slate-500"
                        }`}>
                            Try another search or select a different category.
                        </p>

                        <button
                            onClick={() => {
                                setSearch("");
                                setCategory("All");
                            }}
                            className="mt-5 text-indigo-500 hover:text-indigo-400 font-medium"
                        >
                            Clear Filters
                        </button>

                    </div>

                ) : (

                    /* Events */
                    <>

                        <div className="flex justify-between items-center mb-6">

                            <p className={`text-sm ${
                                darkMode ? "text-slate-400" : "text-slate-500"
                            }`}>
                                Showing{" "}
                                <span className={`font-semibold ${
                                    darkMode ? "text-white" : "text-slate-900"
                                }`}>
                                    {filteredEvents.length}
                                </span>{" "}
                                events
                            </p>

                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">

                            {filteredEvents.map((event) => (

                                <div
                                    key={event.id}
                                    className={`group rounded-2xl border overflow-hidden hover:-translate-y-1 hover:shadow-xl transition-all duration-300 ${
                                        darkMode
                                            ? "bg-[#111b30] border-white/10 hover:border-indigo-500/40 hover:shadow-indigo-950/30"
                                            : "bg-white border-slate-200 hover:border-indigo-300 hover:shadow-indigo-100"
                                    }`}
                                >

                                    {/* Event Banner */}
                                    <div className="h-44 bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 flex items-center justify-center relative overflow-hidden">

                                        <div className="absolute w-48 h-48 bg-white/10 rounded-full -top-20 -right-10"></div>

                                        <div className="absolute w-36 h-36 bg-purple-400/10 rounded-full -bottom-16 -left-8"></div>

                                        <Ticket
                                            size={54}
                                            className="text-white/80 group-hover:scale-110 transition duration-300 relative z-10"
                                        />

                                        <span className="absolute bottom-4 left-5 text-white/70 text-xs font-semibold tracking-widest">
                                            EVENTIFY EXPERIENCE
                                        </span>

                                    </div>

                                    {/* Event Details */}
                                    <div className="p-6">

                                        <span className={`inline-block text-xs font-semibold px-3 py-1.5 rounded-full ${
                                            darkMode
                                                ? "text-indigo-300 bg-indigo-500/10 border border-indigo-500/20"
                                                : "text-indigo-700 bg-indigo-50 border border-indigo-100"
                                        }`}>
                                            {event.category || "Other"}
                                        </span>

                                        <h3 className={`text-xl font-bold mt-4 group-hover:text-indigo-500 transition line-clamp-1 ${
                                            darkMode ? "text-white" : "text-slate-900"
                                        }`}>
                                            {event.title}
                                        </h3>

                                        <p className={`text-sm mt-3 leading-relaxed line-clamp-2 min-h-[40px] ${
                                            darkMode ? "text-slate-400" : "text-slate-500"
                                        }`}>
                                            {event.description || "Discover this exciting event."}
                                        </p>

                                        <div className={`mt-6 space-y-4 text-sm ${
                                            darkMode ? "text-slate-400" : "text-slate-600"
                                        }`}>

                                            <p className="flex items-center gap-3">
                                                <MapPin
                                                    size={17}
                                                    className="text-indigo-500 shrink-0"
                                                />

                                                <span className="truncate">
                                                    {event.location || "Location unavailable"}
                                                </span>
                                            </p>

                                            <p className="flex items-center gap-3">
                                                <Calendar
                                                    size={17}
                                                    className="text-indigo-500 shrink-0"
                                                />

                                                {event.event_date
                                                    ? new Date(event.event_date).toLocaleDateString("en-IN")
                                                    : "Date unavailable"}
                                            </p>

                                            <p className="flex items-center gap-3">
                                                <Ticket
                                                    size={17}
                                                    className="text-indigo-500 shrink-0"
                                                />

                                                <span className={`font-semibold ${
                                                    darkMode ? "text-white" : "text-slate-900"
                                                }`}>
                                                    ₹{event.ticket_price ?? "N/A"}
                                                </span>

                                                <span className={darkMode ? "text-slate-500" : "text-slate-400"}>
                                                    / ticket
                                                </span>
                                            </p>

                                        </div>

                                        <button
                                            onClick={() => navigate(`/events/${event.id}`)}
                                            className="w-full mt-7 bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-500 transition flex justify-center items-center gap-2 group/button"
                                        >
                                            View Details

                                            <ArrowRight
                                                size={18}
                                                className="group-hover/button:translate-x-1 transition"
                                            />
                                        </button>

                                    </div>

                                </div>

                            ))}

                        </div>

                    </>
                )}

            </main>

            {/* Footer */}
            <footer className={`border-t mt-20 py-7 ${
                darkMode ? "border-white/10" : "border-slate-200"
            }`}>

                <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-3">

                    <p className={`text-sm ${
                        darkMode ? "text-slate-500" : "text-slate-500"
                    }`}>
                        © 2026 Eventify. All rights reserved.
                    </p>

                    <p className={`text-sm ${
                        darkMode ? "text-slate-600" : "text-slate-400"
                    }`}>
                        Discover. Connect. Experience.
                    </p>

                </div>

            </footer>

        </div>
    );
}

export default Events;
