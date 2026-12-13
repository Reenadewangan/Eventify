
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  MapPin,
  CalendarDays,
  ArrowRight,
  LayoutDashboard,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function Home() {
  const navigate = useNavigate();

  const {
    isAuthenticated,
    isAdmin,
    loading: authLoading,
  } = useAuth();

  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);

  const categories = [
    "All",
    "Technology",
    "Music",
    "Sports",
    "Business",
    "Arts",
    "Other",
  ];

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await api.get("/events/");
      setEvents(response.data);
    } catch (error) {
      console.error("Error fetching events:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredEvents = events.filter((event) => {
    const matchesSearch =
      (event.title || "").toLowerCase().includes(search.toLowerCase()) ||
      (event.location || "").toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || event.category === category;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-5 flex justify-between items-center">

          <h1
            onClick={() => navigate("/")}
            className="text-2xl font-bold text-indigo-600 cursor-pointer"
          >
            Eventify.
          </h1>

          <div className="hidden md:flex gap-8 text-slate-600">
            <button
              onClick={() => navigate("/")}
              className="hover:text-indigo-600"
            >
              Home
            </button>

            <a href="#events" className="hover:text-indigo-600">
              Explore Events
            </a>
          </div>

          <div className="flex gap-3 items-center">

            {!authLoading && isAuthenticated && isAdmin && (
              <button
                onClick={() => navigate("/admin")}
                className="flex items-center gap-2 px-5 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
              >
                <LayoutDashboard size={18} />
                Admin Dashboard
              </button>
            )}

            {!authLoading && !isAuthenticated && (
              <>
                <button
                  onClick={() => navigate("/login")}
                  className="px-5 py-2 text-slate-700 hover:text-indigo-600"
                >
                  Login
                </button>

                <button
                  onClick={() => navigate("/register")}
                  className="px-5 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  Sign Up
                </button>
              </>
            )}

          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-indigo-700 text-white">
        <div className="max-w-7xl mx-auto px-6 py-24">

          <p className="text-indigo-200 font-medium mb-4">
            DISCOVER EXPERIENCES THAT MATTER
          </p>

          <h2 className="text-4xl md:text-6xl font-bold max-w-3xl leading-tight">
            Find your next unforgettable experience.
          </h2>

          <p className="mt-6 text-indigo-100 text-lg max-w-xl">
            Discover exciting events, connect with people
            and create memories that last forever.
          </p>

          {/* Search */}
          <div className="mt-10 bg-white rounded-xl p-3 flex flex-col md:flex-row gap-3 max-w-3xl">

            <div className="flex items-center gap-3 flex-1 px-3">
              <Search className="text-slate-400" size={20} />

              <input
                type="text"
                placeholder="Search events or locations..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full text-slate-800 outline-none py-3"
              />
            </div>

            <button
              onClick={() =>
                document.getElementById("events")?.scrollIntoView({
                  behavior: "smooth",
                })
              }
              className="bg-indigo-600 text-white px-8 py-3 rounded-lg hover:bg-indigo-700"
            >
              Find Events
            </button>

          </div>
        </div>
      </section>

      {/* Events Section */}
      <section id="events" className="max-w-7xl mx-auto px-6 py-16">

        <div className="flex flex-col md:flex-row justify-between gap-5 mb-8">
          <div>
            <p className="text-indigo-600 font-semibold text-sm">
              EXPLORE
            </p>

            <h2 className="text-3xl font-bold text-slate-900 mt-2">
              Upcoming Events
            </h2>

            <p className="text-slate-500 mt-2">
              Find events that match your interests.
            </p>
          </div>
        </div>

        {/* Categories */}
        <div className="flex gap-3 overflow-x-auto pb-5 mb-6">
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className={`px-5 py-2 rounded-full whitespace-nowrap ${
                category === item
                  ? "bg-indigo-600 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:border-indigo-500"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {/* Event Cards */}
        {loading ? (
          <p className="text-slate-500">Loading events...</p>
        ) : filteredEvents.length === 0 ? (
          <div className="bg-white rounded-xl p-10 text-center">
            <h3 className="text-xl font-semibold text-slate-800">
              No events found
            </h3>

            <p className="text-slate-500 mt-2">
              Try another search or category.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">

            {filteredEvents.map((event) => (
              <div
                key={event.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-lg transition"
              >

                <div className="h-44 bg-indigo-100 flex items-center justify-center">
                  <CalendarDays size={48} className="text-indigo-400" />
                </div>

                <div className="p-6">

                  <span className="text-xs font-semibold bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full">
                    {event.category}
                  </span>

                  <h3 className="text-xl font-bold text-slate-900 mt-4">
                    {event.title}
                  </h3>

                  <p className="text-slate-500 text-sm mt-2 line-clamp-2">
                    {event.description}
                  </p>

                  <div className="flex items-center gap-2 text-slate-500 mt-4 text-sm">
                    <MapPin size={16} />
                    {event.location}
                  </div>

                  <div className="flex justify-between items-center mt-6 pt-5 border-t border-slate-100">

                    <div>
                      <p className="text-xs text-slate-400">
                        Ticket price
                      </p>

                      <p className="text-xl font-bold text-indigo-600">
                        ₹{event.ticket_price}
                      </p>
                    </div>

                    <button
                      onClick={() => navigate(`/events/${event.id}`)}
                      className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
                    >
                      View Details
                      <ArrowRight size={16} />
                    </button>

                  </div>
                </div>
              </div>
            ))}

          </div>
        )}

      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-8 text-center">
        <h2 className="text-xl font-bold text-white">Eventify.</h2>

        <p className="mt-2 text-sm">
          Discover Events. Book Experiences.
        </p>

        <p className="mt-4 text-xs text-slate-500">
          © 2026 Eventify. All rights reserved.
        </p>
      </footer>

    </div>
  );
}

export default Home;
