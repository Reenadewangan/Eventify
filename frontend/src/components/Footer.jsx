
import { Link } from "react-router-dom";
import { CalendarDays, Mail, MapPin } from "lucide-react";

function Footer() {
    return (
        <footer className="bg-slate-900 text-slate-300 mt-auto">
            <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-10">

                <div>
                    <h2 className="text-2xl font-bold text-white mb-4">
                        Eventify
                    </h2>

                    <p className="text-sm leading-7 text-slate-400">
                        Discover exciting events, explore new experiences
                        and book your tickets with ease.
                    </p>
                </div>

                <div>
                    <h3 className="text-white font-semibold mb-4">
                        Quick Links
                    </h3>

                    <div className="flex flex-col gap-3 text-sm">
                        <Link to="/" className="hover:text-white">Home</Link>
                        <Link to="/events" className="hover:text-white">Explore Events</Link>
                        <Link to="/my-bookings" className="hover:text-white">My Bookings</Link>
                        <Link to="/login" className="hover:text-white">Login</Link>
                    </div>
                </div>

                <div>
                    <h3 className="text-white font-semibold mb-4">
                        Contact
                    </h3>

                    <div className="space-y-4 text-sm text-slate-400">
                        <p className="flex items-center gap-3">
                            <Mail size={17} />
                            support@eventify.com
                        </p>

                        <p className="flex items-center gap-3">
                            <MapPin size={17} />
                            India
                        </p>

                        <p className="flex items-center gap-3">
                            <CalendarDays size={17} />
                            Discover. Book. Experience.
                        </p>
                    </div>
                </div>
            </div>

            <div className="border-t border-slate-700 py-5 text-center text-sm text-slate-400">
                © {new Date().getFullYear()} Eventify. All rights reserved.
            </div>
        </footer>
    );
}

export default Footer;
