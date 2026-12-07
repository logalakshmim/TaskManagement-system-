import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  CheckSquare,
  Users,
  MessageCircle,
  Bell,
  Settings,
  User
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const links = [

  ["/dashboard", "Dashboard", LayoutDashboard],

  ["/tasks", "Tasks", CheckSquare],

  ["/users", "Users", Users, "admin"],

  ["/chat", "Chat", MessageCircle],

  ["/notifications", "Notifications", Bell],

  ["/profile", "Profile", User],

  ["/settings", "Settings", Settings]

];

export default function Sidebar() {

  const { user } = useAuth();

  return (

    <aside className="sidebar">

      <div className="brand">

        <b>◈ PulseWorks</b>

        <small>AI WORKSPACE</small>

      </div>

      <p className="eyebrow">
        WORKSPACE
      </p>

      {links
        .filter(
          (x) =>
            !x[3] || user?.role === "admin"
        )
        .map(([to, label, Icon]) => (

          <NavLink
            className={({ isActive }) =>
              isActive ? "nav active" : "nav"
            }
            to={to}
            key={to}
          >

            <Icon size={18} />

            {label}

          </NavLink>

        ))}

      <div className="side-user">

        {user?.name}

        <small>{user?.role}</small>

      </div>

    </aside>

  );

}