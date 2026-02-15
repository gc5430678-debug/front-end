import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import "./delrey.css";

const API = "https://back-end-nodejs-production-fdc5.up.railway.app/api";

export default function Delvery() {
  const [delvers, setDelvers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDelvers();
  }, []);

  const fetchDelvers = async () => {
    try {
      const { data } = await axios.get(`${API}/delver/all`);
      const verified = (data.users || []).filter((u) => u.verified);
      setDelvers(verified);
    } catch (err) {
      console.error("خطأ في جلب المندوبين:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="delvery-page">
        <div className="delvery-loading">
          <div className="delvery-loading-spinner" />
          <p>جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="delvery-page">
      <header className="delvery-header">
        <h1 className="delvery-title">قائمة المندوبين</h1>
        <p className="delvery-subtitle">{delvers.length} مندوب موثق</p>
      </header>

      {delvers.length === 0 ? (
        <div className="delvery-empty">
          <p style={{ fontSize: "2rem", marginBottom: 12 }}>🚚</p>
          <p>لا يوجد مندوبين موثقين</p>
        </div>
      ) : (
        <div className="delvers-grid">
          {delvers.map((delver) => (
            <Link
              key={delver._id}
              to={`/delver-orders?email=${delver.email}`}
              className="delver-card"
            >
              <div className="delver-card-inner">
                <div className="delver-avatar">
                  {delver.name?.charAt(0) || "?"}
                </div>
                <div className="delver-info">
                  <h3 className="delver-name">{delver.name}</h3>
                  <p className="delver-email">{delver.email}</p>
                  <p className="delver-phone">📞 {delver.phone}</p>
                </div>
                <span className="delver-arrow">←</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
