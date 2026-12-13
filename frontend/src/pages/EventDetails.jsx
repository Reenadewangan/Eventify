
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, MapPin, Ticket } from "lucide-react";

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

        return new Date(date).toLocaleString("en-IN", {
            dateStyle: "long",
            timeStyle: "short",
        });
    };

    if (loading) {
        return <div className="event-details-container">Loading event...</div>;
    }

    if (error) {
        return (
            <div className="event-details-container">
                <p>{error}</p>
                <button onClick={() => navigate(-1)}>Go Back</button>
            </div>
        );
    }

    if (!event) return null;

    return (
        <div className="event-details-container">
            <button onClick={() => navigate(-1)}>
                <ArrowLeft size={18} /> Back
            </button>

            <h1>{event.title}</h1>

            <p>
                <Calendar size={18} />
                {formatDate(event.event_date)}
            </p>

            <p>
                <MapPin size={18} />
                {event.location || "Location not available"}
            </p>

            <p>
                <Ticket size={18} />
                ₹{Number(event.ticket_price ?? 0).toFixed(2)}
            </p>

            <p>{event.description || "No description available."}</p>

            <p>
                Available Tickets: {event.available_tickets ?? "N/A"}
            </p>

            <button onClick={() => navigate(`/book/${event.id}`)}>
                Book Tickets
            </button>
        </div>
    );
}

export default EventDetails;
