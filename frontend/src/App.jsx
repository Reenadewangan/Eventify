
import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Events from "./pages/Events";
import EventDetails from "./pages/EventDetails";
import Booking from "./pages/Booking";
import MyBookings from "./pages/MyBookings";
import AdminDashboard from "./pages/AdminDashboard";

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/admin" element={<AdminDashboard />} />  
                    <Route path="/events" element={<Events />} />
                    <Route
                        path="/events/:eventId"
                        element={<EventDetails />}
                    />

                    <Route
                        path="/book/:eventId"
                        element={<Booking />}
                    />
                    <Route
                        path="/admin"
                        element={<AdminDashboard />}
                    />
                    <Route
                        path="/my-bookings"
                        element={<MyBookings />}
                    />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
