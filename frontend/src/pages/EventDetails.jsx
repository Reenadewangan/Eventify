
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

const API_URL = "http://127.0.0.1:8000";

function EventDetails() {
  const { eventId } = useParams();
  const navigate = useNavigate();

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

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto"></div>
          <p className="text-slate-500 mt-4 font-medium">
            Loading event details...
          </p>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-10 text-center max-w-md w-full">
          <CalendarDays size={45} className="text-indigo-400 mx-auto" />

          <h2 className="text-2xl font-bold text-slate-900 mt-5">
            Event Not Found
          </h2>

          <p className="text-slate-500 mt-3">
            {error || "This event may no longer be available."}
          </p>

          <button
            onClick={() => navigate("/")}
            className="mt-7 bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition"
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
    <div className="min-h-screen bg-slate-50">

      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-5">
          <div className="flex justify-between items-center">
            <h1
              onClick={() => navigate("/")}
              className="text-2xl font-bold text-indigo-600 cursor-pointer"
            >
              Eventify.
            </h1>

            <button
              onClick={() => navigate("/")}
              className="text-slate-600 hover:text-indigo-600 font-medium"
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
          className="flex items-center gap-2 text-slate-600 hover:text-indigo-600 font-medium mb-8 transition"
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
            <div className="bg-white rounded-2xl border border-slate-200 p-7 md:p-9">
              <p className="text-indigo-600 font-semibold text-sm">
                ABOUT THIS EVENT
              </p>

              <h2 className="text-2xl font-bold text-slate-900 mt-2">
                Event Overview
              </h2>

              <p className="text-slate-600 leading-8 mt-5">
                {event.description || "No description available for this event."}
              </p>
            </div>

            {/* Event Information Cards */}
            <div className="bg-white rounded-2xl border border-slate-200 p-7 md:p-9">
              <h2 className="text-2xl font-bold text-slate-900 mb-7">
                Event Information
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-7">

                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
                    <CalendarDays className="text-indigo-600" size={23} />
                  </div>

                  <div>
                    <p className="text-sm text-slate-400 font-medium">
                      Event Date
                    </p>
                    <p className="text-slate-900 font-semibold mt-1">
                      {formatDate(event.event_date)}
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
                    <Clock className="text-indigo-600" size={23} />
                  </div>

                  <div>
                    <p className="text-sm text-slate-400 font-medium">
                      Event Time
                    </p>
                    <p className="text-slate-900 font-semibold mt-1">
                      {formatTime(event.event_date)}
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
                    <MapPin className="text-indigo-600" size={23} />
                  </div>

                  <div>
                    <p className="text-sm text-slate-400 font-medium">
                      Event Location
                    </p>
                    <p className="text-slate-900 font-semibold mt-1">
                      {event.location || "Location not available"}
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
                    <Ticket className="text-indigo-600" size={23} />
                  </div>

                  <div>
                    <p className="text-sm text-slate-400 font-medium">
                      Available Tickets
                    </p>
                    <p className="text-slate-900 font-semibold mt-1">
                      {event.available_tickets ?? "N/A"}
                    </p>
                  </div>
                </div>

              </div>
            </div>

          </div>

          {/* Right Booking Card */}
          <div>
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-7 sticky top-8">

              <p className="text-slate-500 font-medium text-sm">
                TICKET PRICE
              </p>

              <div className="flex items-baseline gap-1 mt-2">
                <span className="text-4xl font-bold text-indigo-600">
                  ₹{ticketPrice.toFixed(2)}
                </span>
                <span className="text-slate-400 text-sm">
                  / person
                </span>
              </div>

              <div className="border-t border-slate-100 my-7"></div>

              <div className="flex justify-between items-center">
                <span className="text-slate-500 text-sm">
                  Available Tickets
                </span>

                <span className="font-semibold text-slate-900">
                  {event.available_tickets ?? "N/A"}
                </span>
              </div>

              <div className="flex justify-between items-center mt-5">
                <span className="text-slate-500 text-sm">
                  Category
                </span>

                <span className="font-semibold text-slate-900">
                  {event.category || "Other"}
                </span>
              </div>

              <button
                onClick={() => navigate(`/book/${event.id}`)}
                disabled={isSoldOut}
                className={`w-full mt-8 flex items-center justify-center gap-2 py-4 rounded-xl font-semibold transition ${
                  isSoldOut
                    ? "bg-slate-300 text-slate-500 cursor-not-allowed"
                    : "bg-indigo-600 text-white hover:bg-indigo-700"
                }`}
              >
                {isSoldOut ? "Sold Out" : "Book Tickets"}
                {!isSoldOut && <ArrowRight size={19} />}
              </button>

              <div className="flex items-center justify-center gap-2 mt-5 text-slate-400 text-xs">
                <ShieldCheck size={16} />
                Secure ticket booking
              </div>

            </div>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-8 text-center mt-16">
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

export default EventDetails;