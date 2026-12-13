
import { useNavigate } from "react-router-dom";
import {
    User,
    Mail,
    ShieldCheck,
    CalendarDays,
    ArrowLeft,
    Ticket,
    LogOut,
    Sun,
    Moon
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

function Profile() {
    const navigate = useNavigate();

    const { user, loading, isAuthenticated, logout } = useAuth();
    const { darkMode, toggleTheme } = useTheme();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#080d1b]">
                <p className="text-slate-500 dark:text-slate-400">
                    Loading profile...
                </p>
            </div>
        );
    }

    if (!isAuthenticated) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-[#080d1b]">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                    Please Login
                </h2>

                <p className="text-slate-500 dark:text-slate-400 mt-2">
                    Login to view your profile.
                </p>

                <button
                    onClick={() => navigate("/login")}
                    className="mt-5 bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition"
                >
                    Go to Login
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#080d1b] dark:text-slate-100 transition-colors duration-300">

            {/* Navbar */}
            <header className="bg-white dark:bg-[#111b30] border-b border-slate-200 dark:border-slate-800 px-6 py-5 transition-colors duration-300">
                <div className="max-w-6xl mx-auto flex flex-wrap justify-between items-center gap-4">

                    <h1
                        onClick={() => navigate("/")}
                        className="text-2xl font-bold text-indigo-600 cursor-pointer"
                    >
                        Eventify
                    </h1>

                    <nav className="flex flex-wrap items-center gap-4">

                        <button
                            onClick={() => navigate("/")}
                            className="text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
                        >
                            Home
                        </button>

                        <button
                            onClick={() => navigate("/events")}
                            className="text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
                        >
                            Explore Events
                        </button>

                        <button
                            onClick={() => navigate("/my-bookings")}
                            className="text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
                        >
                            My Bookings
                        </button>

                        {/* Theme Toggle */}
                        <button
                            onClick={toggleTheme}
                            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
                            title={darkMode ? "Light Mode" : "Dark Mode"}
                            className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-yellow-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                        >
                            {darkMode ? (
                                <Sun size={19} />
                            ) : (
                                <Moon size={19} />
                            )}
                        </button>

                        <button
                            onClick={handleLogout}
                            className="bg-red-600 text-white px-5 py-2 rounded-lg hover:bg-red-700 flex items-center gap-2 transition"
                        >
                            <LogOut size={17} />
                            Logout
                        </button>

                    </nav>
                </div>
            </header>

            {/* Profile Content */}
            <main className="max-w-4xl mx-auto px-6 py-12">

                <button
                    onClick={() => navigate("/events")}
                    className="flex items-center gap-2 text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 mb-8 transition"
                >
                    <ArrowLeft size={18} />
                    Back to Events
                </button>

                {/* Page Heading */}
                <div className="mb-8">
                    <p className="text-indigo-600 dark:text-indigo-400 font-semibold mb-2">
                        MY ACCOUNT
                    </p>

                    <h2 className="text-4xl font-bold text-slate-900 dark:text-white">
                        My Profile
                    </h2>

                    <p className="text-slate-500 dark:text-slate-400 mt-2">
                        View your personal account information.
                    </p>
                </div>

                {/* Profile Card */}
                <div className="bg-white dark:bg-[#111b30] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-colors duration-300">

                    {/* Profile Header */}
                    <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-8 flex flex-wrap items-center gap-5">

                        <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center text-indigo-600 shadow-lg">
                            <User size={42} />
                        </div>

                        <div>
                            <h3 className="text-2xl font-bold text-white">
                                {user?.name || "Eventify User"}
                            </h3>

                            <p className="text-indigo-100 mt-1">
                                {user?.email}
                            </p>

                            <span className="inline-block mt-3 bg-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full capitalize">
                                {user?.role || "User"} Account
                            </span>
                        </div>

                    </div>

                    {/* Account Information */}
                    <div className="p-8">

                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">
                            Account Information
                        </h3>

                        <div className="space-y-6">

                            {/* Name */}
                            <div className="flex items-center gap-4">
                                <div className="bg-indigo-50 dark:bg-indigo-500/10 p-3 rounded-lg">
                                    <User className="text-indigo-600 dark:text-indigo-400" size={22} />
                                </div>

                                <div>
                                    <p className="text-sm text-slate-500 dark:text-slate-400">
                                        Full Name
                                    </p>

                                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                                        {user?.name || "Not available"}
                                    </p>
                                </div>
                            </div>

                            {/* Email */}
                            <div className="flex items-center gap-4">
                                <div className="bg-indigo-50 dark:bg-indigo-500/10 p-3 rounded-lg">
                                    <Mail className="text-indigo-600 dark:text-indigo-400" size={22} />
                                </div>

                                <div>
                                    <p className="text-sm text-slate-500 dark:text-slate-400">
                                        Email Address
                                    </p>

                                    <p className="font-semibold text-slate-900 dark:text-slate-100 break-all">
                                        {user?.email || "Not available"}
                                    </p>
                                </div>
                            </div>

                            {/* Role */}
                            <div className="flex items-center gap-4">
                                <div className="bg-indigo-50 dark:bg-indigo-500/10 p-3 rounded-lg">
                                    <ShieldCheck className="text-indigo-600 dark:text-indigo-400" size={22} />
                                </div>

                                <div>
                                    <p className="text-sm text-slate-500 dark:text-slate-400">
                                        Account Role
                                    </p>

                                    <p className="font-semibold text-slate-900 dark:text-slate-100 capitalize">
                                        {user?.role || "User"}
                                    </p>
                                </div>
                            </div>

                        </div>

                        {/* Quick Actions */}
                        <div className="border-t border-slate-200 dark:border-slate-800 mt-8 pt-6 flex flex-wrap gap-4">

                            <button
                                onClick={() => navigate("/events")}
                                className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 flex items-center gap-2 transition shadow-sm"
                            >
                                <CalendarDays size={18} />
                                Explore Events
                            </button>

                            <button
                                onClick={() => navigate("/my-bookings")}
                                className="border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 px-6 py-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 transition"
                            >
                                <Ticket size={18} />
                                My Bookings
                            </button>

                        </div>

                    </div>
                </div>

                {/* Footer Note */}
                <p className="text-center text-sm text-slate-400 dark:text-slate-500 mt-8">
                    Manage your Eventify account and enjoy discovering events.
                </p>

            </main>
        </div>
    );
}

export default Profile;
