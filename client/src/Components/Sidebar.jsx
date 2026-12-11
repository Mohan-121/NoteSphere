import { NavLink, useNavigate } from "react-router-dom";
import {
    LayoutDashboard,
    NotebookPen,
    Users,
    Trash2,
    Settings,
    Plus,
    FileText,
    LogOut,
    X,
} from "lucide-react";
import { useAuth } from "../context/useAuth";

function Sidebar({ closeSidebar }) {
    const navigate = useNavigate();
    const { logout } = useAuth();

    const links = [
        { name: "Dashboard", path: "/", icon: LayoutDashboard },
        { name: "My Notes", path: "/notes", icon: NotebookPen },
        { name: "Shared Notes", path: "/shared", icon: Users },
        { name: "Trash", path: "/trash", icon: Trash2 },
        { name: "Profile", path: "/profile", icon: Settings },
    ];

    const handleNewNote = () => {
        closeSidebar?.();
        navigate("/notes/new");
    };

    const handleLogout = () => {
        closeSidebar?.();
        logout();
        navigate("/login");
    };

    return (
        <aside className="flex h-full w-64 flex-col border-r border-slate-200/80 bg-white p-5">
            <div className="mb-8 flex items-center justify-between">
                <div
                    onClick={() => navigate("/")}
                    className="flex cursor-pointer items-center gap-2.5"
                >
                    <div className="rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 p-2 shadow-sm shadow-blue-600/20">
                        <FileText className="text-white" size={22} />
                    </div>
                    <span className="text-xl font-bold tracking-tight text-slate-900">
                        NoteSphere
                    </span>
                </div>

                <button
                    onClick={closeSidebar}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 md:hidden"
                    aria-label="Close sidebar"
                >
                    <X size={20} />
                </button>
            </div>

            <button
                onClick={handleNewNote}
                className="mb-7 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm shadow-blue-600/25 transition hover:from-blue-700 hover:to-indigo-700 active:scale-[0.99]"
            >
                <Plus size={18} />
                Create New Note
            </button>

            <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Workspace
            </p>

            <nav className="flex flex-col gap-1.5">
                {links.map((link) => {
                    const Icon = link.icon;
                    return (
                        <NavLink
                            key={link.path}
                            to={link.path}
                            end={link.path === "/"}
                            onClick={closeSidebar}
                            className={({ isActive }) =>
                                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                                    isActive
                                        ? "bg-blue-50 font-semibold text-blue-700 shadow-xs"
                                        : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                                }`
                            }
                        >
                            <Icon size={18} />
                            {link.name}
                        </NavLink>
                    );
                })}
            </nav>

            <div className="mt-auto space-y-3 pt-4">
                <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
                    <p className="text-xs font-semibold text-slate-800">
                        NoteSphere Workspace
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                        Organize ideas and collaborate seamlessly.
                    </p>
                </div>

                <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-red-50 hover:text-red-600"
                >
                    <LogOut size={18} />
                    Sign Out
                </button>
            </div>
        </aside>
    );
}

export default Sidebar;
