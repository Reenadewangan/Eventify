
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    CalendarDays,
    Ticket,
    Users,
    PlusCircle,
    Pencil,
    Trash2,
    RefreshCw,
    LogOut,
    Armchair,
    Home as HomeIcon
} from "lucide-react";

import MainLayout from "../layouts/MainLayout";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import api from "../services/api";

const emptyForm = {
    title: "",
    description: "",
    location: "",
    category: "",
    event_date: "",
    total_tickets: "",
    ticket_price: ""
};

const getLocalDateTime = (date) => {
    const localDate = new Date(date);
    const offset = localDate.getTimezoneOffset() * 60000;

    return new Date(localDate.getTime() - offset)
        .toISOString()
        .slice(0, 16);
};

function AdminDashboard() {
    const navigate = useNavigate();

    const { user, loading, isAuthenticated, isAdmin, logout } = useAuth();
    const { darkMode } = useTheme();

    const [events, setEvents] = useState([]);
    const [fetching, setFetching] = useState(true);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const token = localStorage.getItem("access_token");

    const authHeaders = {
        Authorization: `Bearer ${token}`
    };

    // Theme styles
    const pageBg = darkMode ? "bg-[#080d1b]" : "bg-slate-50";

    const cardBg = darkMode
        ? "bg-[#111b30] border-white/10"
        : "bg-white border-slate-200";

    const headingColor = darkMode ? "text-white" : "text-slate-900";
    const textColor = darkMode ? "text-slate-400" : "text-slate-500";
    const bodyColor = darkMode ? "text-slate-300" : "text-slate-600";

    const inputClass = `w-full rounded-lg px-4 py-3 border outline-none focus:ring-2 focus:ring-indigo-500 transition ${
        darkMode
            ? "bg-[#0b1427] border-white/10 text-white placeholder:text-slate-500"
            : "bg-white border-slate-300 text-slate-900 placeholder:text-slate-400"
    }`;

    const secondaryButton = darkMode
        ? "border border-white/10 text-slate-300 hover:bg-white/5"
        : "border border-slate-300 text-slate-700 hover:bg-slate-100";

    const dividerColor = darkMode ? "border-white/10" : "border-slate-200";

    useEffect(() => {
        if (loading) return;

        if (!isAuthenticated) {
            navigate("/login", { replace: true });
            return;
        }

        if (!isAdmin) {
            navigate("/events", { replace: true });
            return;
        }

        fetchEvents();
    }, [loading, isAuthenticated, isAdmin]);

    const fetchEvents = async () => {
        try {
            setFetching(true);
            setError("");

            const response = await api.get("/events/", {
                headers: authHeaders
            });

            setEvents(response.data);

        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to load events."
            );
        } finally {
            setFetching(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const resetForm = () => {
        setForm(emptyForm);
        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setActionLoading(true);
            setError("");
            setSuccess("");

            const payload = {
                ...form,
                event_date: new Date(form.event_date).toISOString(),
                total_tickets: Number(form.total_tickets),
                ticket_price: Number(form.ticket_price)
            };

            if (editingId) {
                await api.put(
                    `/events/${editingId}`,
                    payload,
                    { headers: authHeaders }
                );

                setSuccess("Event updated successfully!");
            } else {
                await api.post(
                    "/events/",
                    payload,
                    { headers: authHeaders }
                );

                setSuccess("Event created successfully!");
            }

            resetForm();
            await fetchEvents();

        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to save event."
            );
        } finally {
            setActionLoading(false);
        }
    };

    const handleEdit = (event) => {
        setEditingId(event.id);

        setForm({
            title: event.title,
            description: event.description || "",
            location: event.location,
            category: event.category,
            event_date: getLocalDateTime(event.event_date),
            total_tickets: event.total_tickets,
            ticket_price: event.ticket_price
        });

        setError("");
        setSuccess("");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const handleDelete = async (eventId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this event?"
        );

        if (!confirmed) return;

        try {
            setActionLoading(true);
            setError("");
            setSuccess("");

            await api.delete(
                `/events/${eventId}`,
                { headers: authHeaders }
            );

            setSuccess("Event deleted successfully!");

            if (editingId === eventId) {
                resetForm();
            }

            await fetchEvents();

        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to delete event."
            );
        } finally {
            setActionLoading(false);
        }
    };

    const totalEvents = events.length;

    const totalTickets = events.reduce(
        (sum, event) => sum + Number(event.total_tickets || 0),
        0
    );

    const availableTickets = events.reduce(
        (sum, event) => sum + Number(event.available_tickets || 0),
        0
    );

    const soldTickets = totalTickets - availableTickets;

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    if (loading || !isAuthenticated || !isAdmin) {
        return (
            <MainLayout>
                <div className={`min-h-[60vh] ${pageBg} flex items-center justify-center`}>
                    <div className="text-center">
                        <RefreshCw className="animate-spin mx-auto mb-3 text-indigo-500" />
                        <p className={textColor}>
                            Checking admin access...
                        </p>
                    </div>
                </div>
            </MainLayout>
        );
    }

    return (
        <MainLayout>
            <div className={`min-h-screen ${pageBg} transition-colors duration-300`}>
                <div className="max-w-7xl mx-auto px-6 py-10">

                    {/* Header */}
                    <div className="flex flex-col sm:flex-row justify-between gap-4 mb-8">
                        <div>
                            <p className="text-indigo-500 text-sm font-semibold mb-2 tracking-wider">
                                EVENTIFY ADMINISTRATION
                            </p>

                            <h1 className={`text-3xl font-bold ${headingColor}`}>
                                Admin Dashboard
                            </h1>

                            <p className={`${textColor} mt-2`}>
                                Welcome, {user?.name || "Admin"}.
                                Manage your events and ticket inventory.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-3 h-fit">
                            <button
                                onClick={() => navigate("/")}
                                className={`flex items-center justify-center gap-2 px-4 py-2 rounded-lg transition ${secondaryButton}`}
                            >
                                <HomeIcon size={18} />
                                Back to Home
                            </button>

                            <button
                                onClick={handleLogout}
                                className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
                            >
                                <LogOut size={18} />
                                Logout
                            </button>
                        </div>
                    </div>

                    {/* Messages */}
                    {error && (
                        <div className={`rounded-lg p-4 mb-5 border ${
                            darkMode
                                ? "bg-red-500/10 border-red-500/20 text-red-400"
                                : "bg-red-50 border-red-200 text-red-700"
                        }`}>
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className={`rounded-lg p-4 mb-5 border ${
                            darkMode
                                ? "bg-green-500/10 border-green-500/20 text-green-400"
                                : "bg-green-50 border-green-200 text-green-700"
                        }`}>
                            {success}
                        </div>
                    )}

                    {/* Statistics */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
                        <StatCard
                            title="Total Events"
                            value={totalEvents}
                            icon={<CalendarDays size={25} />}
                            darkMode={darkMode}
                        />

                        <StatCard
                            title="Total Tickets"
                            value={totalTickets}
                            icon={<Ticket size={25} />}
                            darkMode={darkMode}
                        />

                        <StatCard
                            title="Available Tickets"
                            value={availableTickets}
                            icon={<Armchair size={25} />}
                            darkMode={darkMode}
                        />

                        <StatCard
                            title="Sold Tickets"
                            value={soldTickets}
                            icon={<Users size={25} />}
                            darkMode={darkMode}
                        />
                    </div>

                    {/* Create / Edit Event */}
                    <div className={`${cardBg} rounded-xl border shadow-sm p-6 mb-10`}>

                        <div className="flex items-center gap-3 mb-6">
                            <PlusCircle className="text-indigo-500" size={24} />

                            <h2 className={`text-xl font-bold ${headingColor}`}>
                                {editingId ? "Edit Event" : "Create New Event"}
                            </h2>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                                <FormField
                                    id="event-title"
                                    label="Event Title"
                                    labelClass={headingColor}
                                >
                                    <input
                                        id="event-title"
                                        name="title"
                                        value={form.title}
                                        onChange={handleChange}
                                        required
                                        minLength={3}
                                        maxLength={200}
                                        placeholder="Enter event title"
                                        className={inputClass}
                                    />
                                </FormField>

                                <FormField
                                    id="event-category"
                                    label="Category"
                                    labelClass={headingColor}
                                >
                                    <input
                                        id="event-category"
                                        name="category"
                                        value={form.category}
                                        onChange={handleChange}
                                        required
                                        minLength={2}
                                        maxLength={100}
                                        placeholder="Technology, Music, Sports..."
                                        className={inputClass}
                                    />
                                </FormField>

                                <FormField
                                    id="event-location"
                                    label="Location / Venue"
                                    labelClass={headingColor}
                                >
                                    <input
                                        id="event-location"
                                        name="location"
                                        value={form.location}
                                        onChange={handleChange}
                                        required
                                        minLength={2}
                                        maxLength={255}
                                        placeholder="Enter venue"
                                        className={inputClass}
                                    />
                                </FormField>

                                <FormField
                                    id="event-date"
                                    label="Event Date and Time"
                                    labelClass={headingColor}
                                >
                                    <input
                                        id="event-date"
                                        type="datetime-local"
                                        name="event_date"
                                        value={form.event_date}
                                        onChange={handleChange}
                                        required
                                        min={getLocalDateTime(new Date())}
                                        className={inputClass}
                                    />
                                </FormField>

                                <FormField
                                    id="total-tickets"
                                    label="Total Tickets"
                                    labelClass={headingColor}
                                >
                                    <input
                                        id="total-tickets"
                                        type="number"
                                        name="total_tickets"
                                        value={form.total_tickets}
                                        onChange={handleChange}
                                        required
                                        min="1"
                                        placeholder="100"
                                        className={inputClass}
                                    />
                                </FormField>

                                <FormField
                                    id="ticket-price"
                                    label="Ticket Price (₹)"
                                    labelClass={headingColor}
                                >
                                    <input
                                        id="ticket-price"
                                        type="number"
                                        name="ticket_price"
                                        value={form.ticket_price}
                                        onChange={handleChange}
                                        required
                                        min="0"
                                        step="0.01"
                                        placeholder="499"
                                        className={inputClass}
                                    />
                                </FormField>

                                <div className="md:col-span-2">
                                    <FormField
                                        id="event-description"
                                        label="Event Description"
                                        labelClass={headingColor}
                                    >
                                        <textarea
                                            id="event-description"
                                            name="description"
                                            value={form.description}
                                            onChange={handleChange}
                                            rows="4"
                                            placeholder="Describe your event..."
                                            className={`${inputClass} resize-y`}
                                        />
                                    </FormField>
                                </div>

                            </div>

                            <div className="flex flex-wrap gap-3 mt-6">
                                <button
                                    type="submit"
                                    disabled={actionLoading}
                                    className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition"
                                >
                                    {actionLoading
                                        ? "Please wait..."
                                        : editingId
                                        ? "Update Event"
                                        : "Create Event"}
                                </button>

                                {editingId && (
                                    <button
                                        type="button"
                                        onClick={resetForm}
                                        className={`px-6 py-2.5 rounded-lg transition ${secondaryButton}`}
                                    >
                                        Cancel Edit
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>

                    {/* Manage Events */}
                    <div className={`${cardBg} rounded-xl border shadow-sm p-6`}>

                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                            <div>
                                <h2 className={`text-xl font-bold ${headingColor}`}>
                                    Manage Events
                                </h2>

                                <p className={`text-sm ${textColor} mt-1`}>
                                    View, edit and delete events.
                                </p>
                            </div>

                            <button
                                onClick={fetchEvents}
                                disabled={fetching}
                                className="flex items-center gap-2 text-indigo-500 border border-indigo-500/30 px-4 py-2 rounded-lg hover:bg-indigo-500/10 disabled:opacity-50 transition"
                            >
                                <RefreshCw
                                    size={17}
                                    className={fetching ? "animate-spin" : ""}
                                />
                                Refresh
                            </button>
                        </div>

                        {fetching ? (
                            <div className={`py-12 text-center ${textColor}`}>
                                Loading events...
                            </div>
                        ) : events.length === 0 ? (
                            <div className={`py-12 text-center ${textColor}`}>
                                No events available. Create your first event above.
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left">
                                    <thead className={
                                        darkMode
                                            ? "bg-[#0b1427] text-slate-300"
                                            : "bg-slate-50 text-slate-600"
                                    }>
                                        <tr>
                                            <th className="p-4">Event</th>
                                            <th className="p-4">Date</th>
                                            <th className="p-4">Price</th>
                                            <th className="p-4">Tickets</th>
                                            <th className="p-4">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {events.map((event) => (
                                            <tr
                                                key={event.id}
                                                className={`border-t ${dividerColor} ${
                                                    darkMode
                                                        ? "hover:bg-white/[0.02]"
                                                        : "hover:bg-slate-50"
                                                } transition`}
                                            >
                                                <td className="p-4">
                                                    <p className={`font-semibold ${headingColor}`}>
                                                        {event.title}
                                                    </p>

                                                    <p className={`text-xs ${textColor} mt-1`}>
                                                        {event.category} · {event.location}
                                                    </p>
                                                </td>

                                                <td className={`p-4 whitespace-nowrap ${bodyColor}`}>
                                                    {new Date(
                                                        event.event_date
                                                    ).toLocaleDateString("en-IN")}
                                                </td>

                                                <td className={`p-4 whitespace-nowrap ${bodyColor}`}>
                                                    ₹{event.ticket_price}
                                                </td>

                                                <td className="p-4 whitespace-nowrap">
                                                    <p className={headingColor}>
                                                        {event.available_tickets} / {event.total_tickets}
                                                    </p>

                                                    <p className={`text-xs ${textColor}`}>
                                                        Available
                                                    </p>
                                                </td>

                                                <td className="p-4">
                                                    <div className="flex flex-wrap gap-2">
                                                        <button
                                                            onClick={() => handleEdit(event)}
                                                            disabled={actionLoading}
                                                            title="Edit Event"
                                                            aria-label="Edit Event"
                                                            className={`p-2 rounded-lg transition disabled:opacity-50 ${
                                                                darkMode
                                                                    ? "text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20"
                                                                    : "text-indigo-600 bg-indigo-50 hover:bg-indigo-100"
                                                            }`}
                                                        >
                                                            <Pencil size={17} />
                                                        </button>

                                                        <button
                                                            onClick={() => handleDelete(event.id)}
                                                            disabled={actionLoading}
                                                            title="Delete Event"
                                                            aria-label="Delete Event"
                                                            className={`p-2 rounded-lg transition disabled:opacity-50 ${
                                                                darkMode
                                                                    ? "text-red-400 bg-red-500/10 hover:bg-red-500/20"
                                                                    : "text-red-600 bg-red-50 hover:bg-red-100"
                                                            }`}
                                                        >
                                                            <Trash2 size={17} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                </div>
            </div>
        </MainLayout>
    );
}

function StatCard({ title, value, icon, darkMode }) {
    return (
        <div className={`border rounded-xl p-5 shadow-sm ${
            darkMode
                ? "bg-[#111b30] border-white/10"
                : "bg-white border-slate-200"
        }`}>
            <div className="flex justify-between items-center">
                <div>
                    <p className={`text-sm ${
                        darkMode ? "text-slate-400" : "text-slate-500"
                    }`}>
                        {title}
                    </p>

                    <h3 className={`text-3xl font-bold mt-2 ${
                        darkMode ? "text-white" : "text-slate-900"
                    }`}>
                        {value}
                    </h3>
                </div>

                <div className={`p-3 rounded-xl ${
                    darkMode
                        ? "bg-indigo-500/10 text-indigo-400"
                        : "bg-indigo-50 text-indigo-600"
                }`}>
                    {icon}
                </div>
            </div>
        </div>
    );
}

function FormField({ id, label, labelClass, children }) {
    return (
        <div>
            <label
                htmlFor={id}
                className={`block text-sm font-medium mb-2 ${labelClass}`}
            >
                {label}
            </label>

            {children}
        </div>
    );
}

export default AdminDashboard;
