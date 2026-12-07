import { Outlet, useNavigate } from "react-router-dom";

import {
  Bell,
  LogOut,
  Menu
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import Sidebar from "./Sidebar";

export default function Layout() {

  const { user, logout } = useAuth();

  const go = useNavigate();

  return (

    <div className="shell">

      <Sidebar />

      <main>

        <header>

          <button
            onClick={() =>
              document.body.classList.toggle("menu")
            }
          >
            <Menu />
          </button>

          <span>
            Workspace / Overview
          </span>

          <div className="right">

            <button onClick={() => go("/notifications")}>
              <Bell />
            </button>

            <b>{user?.name}</b>

            <button
              onClick={async () => {
                await logout();
                void go("/login");
              }}
            >
              <LogOut />
            </button>

          </div>

        </header>

        <section className="content">
          <Outlet />
        </section>

        <footer>
          © 2026 PulseWorks AI · Built for better teamwork
        </footer>

      </main>

    </div>

  );
}