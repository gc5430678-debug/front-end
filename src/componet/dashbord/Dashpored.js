import React from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import "./loding.css";

export default function Dashpored() {
  const location = useLocation();
  const path = location.pathname;

  return (
    <div className="app-layout">
      <nav className="app-nav">
        <div className="app-nav-inner">
          <Link to="/" className="app-brand">
            <span>📦</span> لوحة التحكم
          </Link>
          <div className="app-nav-links">
            <Link
              to="/order"
              className={`app-nav-link ${path === "/" || path === "/order" ? "active" : ""}`}
            >
              الطلبات
            </Link>
            <Link
              to="/delvre"
              className={`app-nav-link ${path === "/delvre" ? "active" : ""}`}
            >
              المندوبين
            </Link>
          </div>
        </div>
      </nav>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
