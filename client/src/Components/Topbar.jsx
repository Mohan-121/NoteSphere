import { useNavigate } from "react-router-dom";
import { Search, Menu, X } from "lucide-react";
import { useAuth } from "../context/useAuth";

function Topbar({ onMenuClick, search, setSearch }) {
    const navigate = useNavigate();
    const { user } = useAuth();

    const displayName = user?.name || "User";
    const initial = displayName.charAt(0).toUpperCase();

    return (
        <header className="flex h-18 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/90 px-5 backdrop-blur-sm md:px-8">
            <div className="flex items-center gap-3">
                <button
                    onClick={onMenuClick}
                    className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 md:hidden"
                    aria-label="Open menu"
                >
                    <Menu size={22} />
                </button>

                <div className="relative w-48 sm:w-72 lg:w-96">
                    <Search
                        size={17}
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                        type="text"
                        placeholder="Search notes by title, content, category..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-9 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/15"
                    />

                    {search && (
                        <button
                            onClick={() => setSearch("")}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-600"
                            aria-label="Clear search"
                        >
                            <X size={14} />
                        </button>
                    )}
                </div>
            </div>

            <button
                onClick={() => navigate("/profile")}
                className="flex items-center gap-3 rounded-xl px-2 py-1.5 text-left transition hover:bg-slate-100/80"
            >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-sm font-bold text-white shadow-xs">
                    {initial}
                </div>

                <div className="hidden sm:block">
                    <p className="text-sm font-semibold leading-tight text-slate-800">
                        {displayName}
                    </p>
                    <p className="text-xs text-slate-500">
                        {user?.email || "Workspace Member"}
                    </p>
                </div>
            </button>
        </header>
    );
}

export default Topbar;
