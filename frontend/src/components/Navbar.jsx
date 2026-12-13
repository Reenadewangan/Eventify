
import { Link, useNavigate } from "react-router-dom";
import { CalendarDays, LogOut, UserCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Navbar() {
    const { user, isAuthenticated, logout, isAdmin } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                <Link to="/" className="text-2xl font-bold text-indigo-600">
                    Eventify
                </Link>

                <div className="flex items-center gap-6">
                    <Link
                        to="/"
                        className="text-slate-600 hover:text-indigo-600"
                    >
                        Home
                    </Link>

                    <Link
                        to="/events"
                        className="text-slate-600 hover:text-indigo-600"
                    >
                        Events
                    </Link>

                    {isAuthenticated && (
                        <Link
                            to="/my-bookings"
                            className="text-slate-600 hover:text-indigo-600 flex items-center gap-2"
                        >
                            <CalendarDays size={18} />
                            My Bookings
                        </Link>
                    )}

                    {isAuthenticated ? (
                        <div className="flex items-center gap-4">
                            <span className="hidden md:flex items-center gap-2 text-slate-600">
                                <UserCircle size={19} />
                                {user?.name || "User"}
                            </span>

                            {isAdmin && (
                                <span className="text-xs bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full">
                                    Admin
                                </span>
                            )}

                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2 bg-red-50 text-red-600 px-4 py-2 rounded-lg hover:bg-red-100"
                            >
                                <LogOut size={17} />
                                Logout
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-3">
                            <Link
                                to="/login"
                                className="text-indigo-600 font-medium"
                            >
                                Login
                            </Link>

                            <Link
                                to="/register"
                                className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700"
                            >
                                Register
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
}

export default Navbar;
