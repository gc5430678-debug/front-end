import React, { useEffect, useState } from "react";
import "./ShowProdecat.css";
import axios from "axios";

const API = "https://back-end-nodejs-production-fdc5.up.railway.app/api";

const formatPrice = (n) => (n || 0).toLocaleString("ar-IQ");
const getImageSrc = (img) => {
  if (!img) return "";
  return img.startsWith("http") ? img : `https://back-end-nodejs-production-fdc5.up.railway.app${img}`;
};

export default function Order() {
  const [orders, setOrders] = useState([]);
  const [emails, setEmails] = useState([]);
  const [showEmails, setShowEmails] = useState(null);

  useEffect(() => {
    fetchOrders();
    fetchEmails();
    const interval = setInterval(() => {
      fetchOrders();
      fetchEmails();
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchOrders = async () => {
    try {
      const { data } = await axios.get(`${API}/order/all`);
      setOrders(data.orders || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchEmails = async () => {
    try {
      const { data } = await axios.get(`${API}/delver/all`);
      const verified = (data.users || []).filter((u) => u.verified);
      setEmails(verified.map((u) => ({ ...u, sentFor: {} })));
    } catch (err) {
      console.error(err);
    }
  };

  const sendOrder = async (order, user) => {
    try {
      await axios.post(`${API}/delver/send-products`, {
        delverEmail: user.email,
        products: order.items,
        clientName: order.name,
        clientPhone: order.phone,
        clientLocation: order.location,
      });
      alert(`✅ تم إرسال ${order.items.length} منتجات للمندوب: ${user.name}`);
      const key = `${user.email}-${order._id}`;
      const sentData = JSON.parse(localStorage.getItem("sentOrders") || "{}");
      sentData[key] = true;
      localStorage.setItem("sentOrders", JSON.stringify(sentData));
      setEmails((prev) =>
        prev.map((e) =>
          e._id === user._id ? { ...e, sentFor: { ...e.sentFor, [key]: true } } : e
        )
      );
    } catch (err) {
      console.error(err.response?.data || err);
      alert("❌ فشل الإرسال");
    }
  };

  const isSent = (user, order) => {
    const key = `${user.email}-${order._id}`;
    return JSON.parse(localStorage.getItem("sentOrders") || "{}")[key] || false;
  };

  const getSentCount = (user) => {
    const data = JSON.parse(localStorage.getItem("sentOrders") || "{}");
    return Object.keys(data).filter((k) => k.startsWith(user.email + "-")).length;
  };

  return (
    <div className="orders-page">
      <header className="orders-header">
        <h1 className="orders-title">جميع الطلبات</h1>
        <p className="orders-subtitle">{orders.length} طلب — تحديث تلقائي</p>
      </header>

      <div className="orders-list">
        {orders.map((order, index) => (
          <div key={order._id} className="order-card">
            <div className="order-card-header">
              <div className="order-client-info">
                <h2>#{index + 1} {order.name}</h2>
                <div className="order-meta">
                  <span>📧 {order.email}</span>
                  <span>📞 {order.phone}</span>
                  <span>📍 {order.location || "—"}</span>
                  <span>📦 {order.items?.length || 0} منتج</span>
                </div>
              </div>
              <div className="order-total-badge">{formatPrice(order.totalPrice)} د.ع</div>
            </div>

            <div className="order-card-body">
              <div className="order-actions">
                <button
                  className="btn-send"
                  disabled={order.status === "accepted"}
                  onClick={() => setShowEmails(showEmails === order._id ? null : order._id)}
                >
                  إرسال طلب
                </button>
                {order.status === "accepted" ? (
                  <span className="order-status-badge accepted">✅ تم قبول الطلب</span>
                ) : order.delverName ? (
                  <span className="order-status-badge pending">
                    ⏳ بانتظار: {order.delverName}
                  </span>
                ) : null}
              </div>

              <div className="order-items-grid">
                {(order.items || []).map((item) => (
                  <div key={item._id || item.productId} className="order-item-card">
                    {item.image ? (
                      <img
                        src={getImageSrc(item.image)}
                        alt={item.title}
                        className="order-item-image"
                      />
                    ) : (
                      <div className="order-item-image-placeholder">لا صورة</div>
                    )}
                    <div className="order-item-info">
                      <h4 className="order-item-title">{item.title}</h4>
                      <p className="order-item-meta">
                        الكمية: {item.quantity} × {formatPrice(item.price)} د.ع
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {orders.length === 0 && (
        <div
          style={{
            textAlign: "center",
            padding: "60px 24px",
            color: "var(--color-text-muted)",
            background: "var(--color-surface)",
            borderRadius: "var(--radius-lg)",
            border: "1px dashed var(--color-border)",
          }}
        >
          <p style={{ fontSize: "1.5rem", marginBottom: 8 }}>📋</p>
          <p>لا توجد طلبات حالياً</p>
        </div>
      )}

      {/* Modal */}
      {showEmails && (
        <div className="modal-overlay" onClick={() => setShowEmails(null)}>
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 className="modal-title">إرسال الطلب للمندوبين</h3>
              <button className="modal-close" onClick={() => setShowEmails(null)}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="delver-list">
                {emails.map((user) => {
                  const sent = isSent(user, orders.find((o) => o._id === showEmails));
                  const order = orders.find((o) => o._id === showEmails);
                  return (
                    <div key={user._id} className="delver-item">
                      <div className="delver-item-info">
                        <div className="delver-item-name">👤 {user.name}</div>
                        <div className="delver-item-email">{user.email}</div>
                        <div className="delver-item-stats">
                          <span className="delver-sent-count">{getSentCount(user)}</span>
                          <span className="delver-sent-label">طلبات مرسلة</span>
                        </div>
                      </div>
                      <button
                        className="btn-delver-send"
                        disabled={sent}
                        onClick={() => order && sendOrder(order, user)}
                      >
                        {sent ? "تم الإرسال" : "إرسال"}
                      </button>
                    </div>
                  );
                })}
              </div>
              {emails.length === 0 && (
                <p style={{ textAlign: "center", color: "var(--color-text-muted)" }}>
                  لا يوجد مندوبين موثقين
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
