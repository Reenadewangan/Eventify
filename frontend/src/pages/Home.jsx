
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  CalendarDays,
  LayoutDashboard,
  User,
  Ticket,
  LogOut,
  Music2,
  BriefcaseBusiness,
  Laptop,
  Palette,
  Sparkles,
  ShieldCheck,
  Users,
  Menu,
  X,
  Sun,
  Moon,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

function Home() {
  const navigate = useNavigate();

  const { darkMode, toggleTheme } = useTheme();

  const {
    isAuthenticated,
    isAdmin,
    loading: authLoading,
    logout,
  } = useAuth();

  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
    setMenuOpen(false);
  };

  const exploreEvents = () => {
    navigate("/events");
  };

  const categories = [
    {
      name: "Music & Concerts",
      description: "Live music and unforgettable performances.",
      icon: Music2,
      color: "bg-pink-100 text-pink-600",
    },
    {
      name: "Business",
      description: "Networking and professional gatherings.",
      icon: BriefcaseBusiness,
      color: "bg-blue-100 text-blue-600",
    },
    {
      name: "Technology",
      description: "Discover innovation and new ideas.",
      icon: Laptop,
      color: "bg-violet-100 text-violet-600",
    },
    {
      name: "Arts & Culture",
      description: "Creativity, art and cultural experiences.",
      icon: Palette,
      color: "bg-orange-100 text-orange-600",
    },
  ];

  const features = [
    {
      icon: Search,
      title: "Discover Events",
      description:
        "Find events that match your interests and discover new experiences.",
    },
    {
      icon: Ticket,
      title: "Easy Booking",
      description:
        "Book your tickets through a simple and convenient booking experience.",
    },
    {
      icon: ShieldCheck,
      title: "Secure Experience",
      description:
        "Enjoy a smooth event booking experience with reliable account access.",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-300">

      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-100 dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 h-20 flex items-center justify-between">

          {/* Logo */}
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2"
          >
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
              <CalendarDays size={23} />
            </div>

            <span className="text-2xl font-extrabold tracking-tight dark:text-white">
              Eventify<span className="text-indigo-600">.</span>
            </span>
          </button>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-9 text-sm font-medium text-slate-600 dark:text-slate-300">
            <button
              onClick={() => navigate("/")}
              className="text-indigo-600"
            >
              Home
            </button>

            <button
              onClick={exploreEvents}
              className="hover:text-indigo-600 transition"
            >
              Explore Events
            </button>
          </div>

          {/* Desktop Authentication and Theme */}
          <div className="hidden md:flex items-center gap-3">

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              aria-label={
                darkMode ? "Switch to light mode" : "Switch to dark mode"
              }
              title={
                darkMode ? "Switch to light mode" : "Switch to dark mode"
              }
              className="w-10 h-10 flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-yellow-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            {!authLoading && !isAuthenticated && (
              <>
                <button
                  onClick={() => navigate("/login")}
                  className="px-5 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-indigo-600"
                >
                  Login
                </button>

                <button
                  onClick={() => navigate("/register")}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition shadow-lg shadow-indigo-200 dark:shadow-none"
                >
                  Get Started
                </button>
              </>
            )}

            {!authLoading && isAuthenticated && (
              <>
                <button
                  onClick={() => navigate("/profile")}
                  className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-indigo-600"
                >
                  <User size={18} />
                  Profile
                </button>

                {!isAdmin && (
                  <button
                    onClick={() => navigate("/my-bookings")}
                    className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-indigo-600"
                  >
                    <Ticket size={18} />
                    My Bookings
                  </button>
                )}

                {isAdmin && (
                  <button
                    onClick={() => navigate("/admin")}
                    className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition"
                  >
                    <LayoutDashboard size={17} />
                    Admin Dashboard
                  </button>
                )}

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-950 rounded-lg transition"
                >
                  <LogOut size={17} />
                  Logout
                </button>
              </>
            )}

          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 md:hidden">

            <button
              onClick={toggleTheme}
              aria-label={
                darkMode ? "Switch to light mode" : "Switch to dark mode"
              }
              className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-yellow-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Toggle navigation"
            >
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

          </div>
        </div>

        {/* Mobile Navigation */}
        {menuOpen && (
          <div className="md:hidden border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-5 space-y-3">

            <button
              onClick={() => {
                navigate("/");
                setMenuOpen(false);
              }}
              className="block w-full text-left py-2 font-medium dark:text-slate-200"
            >
              Home
            </button>

            <button
              onClick={() => {
                exploreEvents();
                setMenuOpen(false);
              }}
              className="block w-full text-left py-2 font-medium dark:text-slate-200"
            >
              Explore Events
            </button>

            {!authLoading && !isAuthenticated && (
              <>
                <button
                  onClick={() => {
                    navigate("/login");
                    setMenuOpen(false);
                  }}
                  className="block w-full text-left py-2 font-medium dark:text-slate-200"
                >
                  Login
                </button>

                <button
                  onClick={() => {
                    navigate("/register");
                    setMenuOpen(false);
                  }}
                  className="block w-full text-left py-2 font-medium text-indigo-600"
                >
                  Sign Up
                </button>
              </>
            )}

            {!authLoading && isAuthenticated && (
              <>
                <button
                  onClick={() => {
                    navigate("/profile");
                    setMenuOpen(false);
                  }}
                  className="block w-full text-left py-2 font-medium dark:text-slate-200"
                >
                  Profile
                </button>

                {!isAdmin && (
                  <button
                    onClick={() => {
                      navigate("/my-bookings");
                      setMenuOpen(false);
                    }}
                    className="block w-full text-left py-2 font-medium dark:text-slate-200"
                  >
                    My Bookings
                  </button>
                )}

                {isAdmin && (
                  <button
                    onClick={() => {
                      navigate("/admin");
                      setMenuOpen(false);
                    }}
                    className="block w-full text-left py-2 font-medium text-indigo-600"
                  >
                    Admin Dashboard
                  </button>
                )}

                <button
                  onClick={handleLogout}
                  className="block w-full text-left py-2 font-medium text-red-500"
                >
                  Logout
                </button>
              </>
            )}

          </div>
        )}
      </nav>

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-indigo-800 text-white">

        <div className="absolute -top-32 -right-20 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />

        <div className="absolute bottom-0 left-0 w-80 h-80 bg-violet-500/20 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-5 lg:px-8 py-24 md:py-32">

          <div className="max-w-3xl">

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-indigo-100 text-sm mb-8">
              <Sparkles size={16} className="text-yellow-300" />
              Discover. Connect. Experience.
            </div>

            <h1 className="text-5xl md:text-7xl font-extrabold leading-tight tracking-tight">
              Make Every
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-purple-300 to-pink-300">
                Moment Count.
              </span>
            </h1>

            <p className="mt-7 text-lg md:text-xl text-indigo-100 leading-relaxed max-w-2xl">
              Discover amazing events, explore new experiences
              and book your next unforgettable moment with Eventify.
            </p>

            {/* Search and Explore */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                exploreEvents();
              }}
              className="mt-10 bg-white rounded-2xl p-2 flex flex-col sm:flex-row gap-2 max-w-2xl shadow-2xl shadow-black/20"
            >
              <div className="flex items-center gap-3 flex-1 px-4">
                <Search size={21} className="text-indigo-500 shrink-0" />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search events or locations..."
                  className="w-full py-3.5 text-slate-800 outline-none placeholder:text-slate-400"
                />
              </div>

              <button
                type="submit"
                className="flex items-center justify-center gap-2 px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition"
              >
                Explore Events
                <Search size={18} />
              </button>
            </form>

            <div className="mt-7 flex flex-wrap items-center gap-5 text-sm text-indigo-100">

              <span className="flex items-center gap-2">
                <ShieldCheck size={17} />
                Simple Booking
              </span>

              <span className="flex items-center gap-2">
                <Ticket size={17} />
                Convenient Tickets
              </span>

              <span className="flex items-center gap-2">
                <Users size={17} />
                Memorable Experiences
              </span>

            </div>

          </div>
        </div>
      </section>

      {/* EVENT CATEGORIES */}
      <section className="py-24 bg-slate-50 dark:bg-slate-950 transition-colors">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">

          <div className="mb-12">

            <p className="text-indigo-600 font-bold tracking-widest text-sm uppercase">
              Explore Categories
            </p>

            <h2 className="text-3xl md:text-4xl font-extrabold mt-3 text-slate-900 dark:text-white">
              Find Your Kind of Experience
            </h2>

            <p className="text-slate-500 dark:text-slate-400 mt-3 max-w-xl">
              From live performances to professional gatherings,
              discover experiences that inspire you.
            </p>

          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

            {categories.map((category) => {
              const Icon = category.icon;

              return (
                <div
                  key={category.name}
                  className="bg-white dark:bg-slate-900 rounded-2xl p-7 border border-slate-100 dark:border-slate-800 hover:border-indigo-200 dark:hover:border-indigo-700 hover:shadow-xl hover:shadow-indigo-100/50 dark:hover:shadow-black/20 transition-all duration-300 hover:-translate-y-1"
                >
                  <div className={`w-14 h-14 rounded-2xl ${category.color} flex items-center justify-center`}>
                    <Icon size={27} />
                  </div>

                  <h3 className="mt-6 text-lg font-bold text-slate-900 dark:text-white">
                    {category.name}
                  </h3>

                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                    {category.description}
                  </p>
                </div>
              );
            })}

          </div>
        </div>
      </section>

      {/* WHY EVENTIFY */}
      <section className="py-24 bg-white dark:bg-slate-900 transition-colors">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">

          <div className="text-center max-w-2xl mx-auto mb-16">

            <p className="text-indigo-600 font-bold tracking-widest text-sm uppercase">
              Why Eventify?
            </p>

            <h2 className="mt-3 text-3xl md:text-4xl font-extrabold dark:text-white">
              Everything You Need for a Great Experience
            </h2>

            <p className="mt-4 text-slate-500 dark:text-slate-400 leading-relaxed">
              We make discovering and booking events simple,
              convenient and enjoyable.
            </p>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">

            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="text-center p-8 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                >
                  <div className="w-16 h-16 mx-auto rounded-2xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                    <Icon size={30} />
                  </div>

                  <h3 className="mt-6 text-xl font-bold dark:text-white">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-slate-500 dark:text-slate-400 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}

          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-950 text-slate-400">

        <div className="max-w-7xl mx-auto px-5 lg:px-8 py-14">

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">

            <div>
              <div className="flex items-center gap-2 text-white">
                <CalendarDays size={25} className="text-indigo-400" />

                <span className="text-2xl font-extrabold">
                  Eventify.
                </span>
              </div>

              <p className="mt-5 text-sm leading-relaxed max-w-sm">
                Discover events, connect with people and
                create memories that last forever.
              </p>
            </div>

            <div>
              <h3 className="text-white font-bold mb-5">
                Quick Links
              </h3>

              <div className="space-y-3 text-sm">
                <button
                  onClick={() => navigate("/")}
                  className="block hover:text-white transition"
                >
                  Home
                </button>

                <button
                  onClick={exploreEvents}
                  className="block hover:text-white transition"
                >
                  Explore Events
                </button>

                {!isAuthenticated && (
                  <button
                    onClick={() => navigate("/login")}
                    className="block hover:text-white transition"
                  >
                    Login
                  </button>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-white font-bold mb-5">
                Your Account
              </h3>

              <div className="space-y-3 text-sm">

                <button
                  onClick={() => navigate("/profile")}
                  className="block hover:text-white transition"
                >
                  Profile
                </button>

                {!isAdmin && (
                  <button
                    onClick={() => navigate("/my-bookings")}
                    className="block hover:text-white transition"
                  >
                    My Bookings
                  </button>
                )}

                {isAdmin && (
                  <button
                    onClick={() => navigate("/admin")}
                    className="block hover:text-white transition"
                  >
                    Admin Dashboard
                  </button>
                )}

              </div>
            </div>

          </div>

          <div className="border-t border-slate-800 mt-12 pt-7 flex flex-col sm:flex-row justify-between gap-4 text-xs">

            <p>
              © 2026 Eventify. All rights reserved.
            </p>

            <p>
              Discover Events. Book Experiences.
            </p>

          </div>

        </div>
      </footer>

    </div>
  );
}

export default Home;
