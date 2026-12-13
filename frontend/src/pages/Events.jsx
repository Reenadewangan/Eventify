
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, MapPin, Calendar, Ticket, ArrowRight } from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

function Events() {
    const navigate = useNavigate();

    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");

    const categories = [
        "All", "Technology", "Music", "Sports",
        "Business", "Arts", "Other"
    ];

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const response = await fetch(`${API_URL}/events/`);

                if (!response.ok) {
                    throw new Error("Failed to load events.");
                }

                const data = await response.json();

                // Handle the actual backend response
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
        const matchesSearch =
            event.title?.toLowerCase().includes(search.toLowerCase()) ||
            event.location?.toLowerCase().includes(search.toLowerCase());

        const matchesCategory =
            category === "All" || event.category === category;

        return matchesSearch && matchesCategory;
    });

    return (
        <div className="min-h-screen bg-slate-50">

            <header className="bg-white border-b border-slate-200 px-6 py-5">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    <h1
                        className="text-2xl font-bold text-indigo-600 cursor-pointer"
                        onClick={() => navigate("/")}
                    >
                        Eventify
                    </h1>

                    <nav className="flex gap-5 items-center">
                        <button onClick={() => navigate("/")}>
                            Home
                        </button>

                        <button onClick={() => navigate("/my-bookings")}>
                            My Bookings
                        </button>

                        <button
                            onClick={() => navigate("/login")}
                            className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700"
                        >
                            Login
                        </button>
                    </nav>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-6 py-10">

                <div className="mb-8">
                    <p className="text-indigo-600 font-semibold mb-2">
                        DISCOVER EXPERIENCES
                    </p>

                    <h2 className="text-4xl font-bold text-slate-900">
                        Explore Events
                    </h2>

                    <p className="text-slate-500 mt-3">
                        Find events, discover new experiences and book your tickets.
                    </p>
                </div>

                <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-8">
                    <div className="relative">
                        <Search
                            className="absolute left-4 top-3.5 text-slate-400"
                            size={20}
                        />

                        <input
                            type="text"
                            placeholder="Search by event name or location..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full border border-slate-200 rounded-lg py-3 pl-12 pr-4 outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                </div>

                <div className="flex flex-wrap gap-3 mb-8">
                    {categories.map((item) => (
                        <button
                            key={item}
                            onClick={() => setCategory(item)}
                            className={`px-5 py-2 rounded-full text-sm font-medium transition ${
                                category === item
                                    ? "bg-indigo-600 text-white"
                                    : "bg-white text-slate-600 border border-slate-200 hover:border-indigo-500"
                            }`}
                        >
                            {item}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <div className="text-center py-20 text-slate-500">
                        Loading events...
                    </div>
                ) : error ? (
                    <div className="text-center py-20">
                        <p className="text-red-600">{error}</p>

                        <button
                            onClick={() => window.location.reload()}
                            className="mt-4 text-indigo-600 underline"
                        >
                            Try again
                        </button>
                    </div>
                ) : filteredEvents.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-xl">
                        <Ticket size={40} className="mx-auto text-slate-400" />

                        <h3 className="text-xl font-semibold mt-4">
                            No events found
                        </h3>

                        <p className="text-slate-500 mt-2">
                            Try another search or category.
                        </p>
                    </div>
                ) : (
                    <>
                        <p className="text-slate-500 mb-5">
                            Showing {filteredEvents.length} events
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredEvents.map((event) => (
                                <div
                                    key={event.id}
                                    className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-lg transition"
                                >
                                    <div className="h-36 bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                                        <Ticket
                                            size={48}
                                            className="text-white opacity-80"
                                        />
                                    </div>

                                    <div className="p-6">
                                        <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                                            {event.category || "Other"}
                                        </span>

                                        <h3 className="text-xl font-bold text-slate-900 mt-4">
                                            {event.title}
                                        </h3>

                                        <p className="text-slate-500 text-sm mt-2 line-clamp-2">
                                            {event.description || "Discover this exciting event."}
                                        </p>

                                        <div className="mt-5 space-y-3 text-sm text-slate-600">
                                            <p className="flex items-center gap-2">
                                                <MapPin size={17} />
                                                {event.location || "Location unavailable"}
                                            </p>

                                            <p className="flex items-center gap-2">
                                                <Calendar size={17} />
                                                {event.event_date
                                                    ? new Date(event.event_date).toLocaleDateString("en-IN")
                                                    : "Date unavailable"}
                                            </p>

                                            <p className="flex items-center gap-2">
                                                <Ticket size={17} />
                                                ₹{event.ticket_price ?? "N/A"}
                                            </p>
                                        </div>

                                        <button
                                            onClick={() => navigate(`/events/${event.id}`)}
                                            className="w-full mt-6 bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 flex justify-center items-center gap-2"
                                        >
                                            View Details
                                            <ArrowRight size={18} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </main>
        </div>
    );
}

export default Events;
