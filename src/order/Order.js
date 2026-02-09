import React, { useEffect, useState } from 'react';
import "./ShowProdecat.css";
import axios from 'axios';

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

    return () => {
      clearInterval(interval);
    };
  }, []);

  // ================= GET ORDERS =================
  const fetchOrders = async () => {
    try {
      const res = await axios.get(
        "https://back-end-nodejs-production-d9de.up.railway.app/api/order/all"
      );
      setOrders(res.data.orders);
    } catch (error) {
      console.log(error);
    }
  };

  // ================= GET USERS =================
  const fetchEmails = async () => {
    try {
      const res = await axios.get(
        "https://back-end-nodejs-production-d9de.up.railway.app/api/delver/all"
      );
      const verifiedUsers = res.data.users.filter(u => u.verified);

      const usersWithSent = verifiedUsers.map(u => ({
        ...u,
        sentFor: {} // لكل مندوب حالة الإرسال لكل طلب
      }));

      setEmails(usersWithSent);
    } catch (err) {
      console.log(err);
    }
  };

  // ================= SEND ORDER =================
  const sendOrder = async (order, user) => {
    try {
      await axios.post(
        "https://back-end-nodejs-production-d9de.up.railway.app/api/delver/send-products",
        {
          delverEmail: user.email,
          products: order.items,
          clientName: order.name,
          clientPhone: order.phone,
          clientLocation: order.location,
        }
      );

      alert(`✅ تم إرسال ${order.items.length} منتجات للمندوب: ${user.name}`);

      // تحديث حالة الإرسال حسب delverEmail + clientName + clientPhone
      setEmails(prev => {
        const updated = prev.map(e => {
          if (e._id === user._id) {
            const key = `${user.email}-${order.name}-${order.phone}`;
            const newSentFor = { ...e.sentFor, [key]: true };
            return { ...e, sentFor: newSentFor };
          }
          return e;
        });

        // حفظ في LocalStorage
        const sentData = JSON.parse(localStorage.getItem('sentOrders') || '{}');
        const key = `${user.email}-${order.name}-${order.phone}`;
        sentData[key] = true;
        localStorage.setItem('sentOrders', JSON.stringify(sentData));

        return updated;
      });

    } catch (err) {
      console.error(err.response?.data || err);
      alert("❌ فشل الإرسال");
    }
  };

  // ================= IMAGE HANDLER =================
  const getImageSrc = (image) => {
    if (!image) return "";
    if (image.startsWith("http")) return image;
    return `https://back-end-nodejs-production-d9de.up.railway.app${image}`;
  };

  return (
    <div
      style={{
        backgroundColor: "#1e1b4b",
        minHeight: "100vh",
        padding: "20px",
        display: "grid",
        justifyContent: "center",
        borderRadius: 10,
      }}
    >
      <h1 style={{ color: "#00E5FF", textAlign: "center", marginBottom: "30px" }}>
        جميع الطلبات
      </h1>

      {orders.map((order, index) => (
        <div
          key={order._id}
          style={{
            textAlign: "center",
            width: "34pc",
            backgroundColor: "#2c2a59",
            borderRadius: "15px",
            padding: "20px",
            marginBottom: "30px",
            boxShadow: "0 4px 15px rgba(0,0,0,0.3)",
            color: "#fff",
          }}
        >
          <h2 style={{ color: "#00E5FF" }}>
            رقم {index + 1} عميل {order.name}
          </h2>

          <p><strong>الإيميل:</strong> {order.email}</p>
          <p><strong>الهاتف:</strong> {order.phone}</p>
          <p><strong>الموقع:</strong> {order.location}</p>
          <p><strong>عدد المنتجات:</strong> {order.items.length}</p>
          <p><strong>السعر الكلي:</strong> {order.totalPrice} IQD</p>

          {!emails.isDelivered && (
            <>
              <button
                disabled={order.status === "accepted"}
                style={{
                  marginTop: "15px",
                  padding: "10px 20px",
                  borderRadius: "8px",
                  border: "none",
                  background: order.status === "accepted" ? "#9ca3af" : "#00E5FF",
                  color: "#000",
                  cursor: order.status === "accepted" ? "not-allowed" : "pointer",
                  opacity: order.status === "accepted" ? 0.6 : 1,
                }}
                onClick={() => {
                  if (order.status === "accepted") return;
                  fetchEmails();
                  setShowEmails(order._id);
                }}
              >
                إرسال طلب
              </button>

              <div style={{ marginTop: "10px" }}>
                {order.status === "accepted" ? (
                  <button
                    style={{
                      padding: "8px 20px",
                      borderRadius: "8px",
                      border: "none",
                      background: "#22c55e",
                      color: "#000",
                      fontWeight: "bold",
                      cursor: "default",
                    }}
                  >
                    ✅ تم قبول الطلب
                  </button>
                ) : (
                  <button
                    style={{
                      padding: "8px 20px",
                      borderRadius: "8px",
                      border: "none",
                      background: "#facc15",
                      color: "#000",
                      fontWeight: "bold",
                    }}
                  >
                      ⏳ بانتظار طلب المندوب: {order.delverName}
                  </button>
                )}
              </div>
            </>
          )}

          {/* ========== نافذة إرسال الطلب للمندوبين ========== */}
          {showEmails === order._id && (
            <div
              style={{
                position: "fixed",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                background: "rgba(0,0,0,0.7)",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                zIndex: 9999,
              }}
            >
              <div
                style={{
                  background: "#2c2a59",
                  padding: "20px",
                  borderRadius: "12px",
                  width: "400px",
                  maxHeight: "80%",
                  overflowY: "auto",
                  color: "#fff",
                  position: "relative",
                }}
              >
                <button
                  style={{
                    position: "absolute",
                    top: "10px",
                    right: "10px",
                    background: "#ff4d4f",
                    border: "none",
                    padding: "5px 10px",
                    borderRadius: "6px",
                    color: "#fff",
                    cursor: "pointer",
                  }}
                  onClick={() => setShowEmails(null)}
                >
                  إغلاق
                </button>

                <h3 style={{ textAlign: "center", color: "#00E5FF" }}>
                  إرسال الطلب للمندوبين
                </h3>

                {emails.map(user => {
                  const key = `${user.email}-${order.name}-${order.phone}`;
                  const sent = JSON.parse(localStorage.getItem('sentOrders') || '{}')[key] || false;

                  // حساب عدد الطلبات المرسلة لهذا المندوب لجميع العملاء
                  const allSentData = JSON.parse(localStorage.getItem('sentOrders') || '{}');
                  let totalSentForDelver = 0;
                  Object.keys(allSentData).forEach(k => {
                    const [delverEmail] = k.split('-');
                    if (delverEmail === user.email) totalSentForDelver++;
                  });

                  return (
                    <div
                      key={user._id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        background: "#3a3a7a",
                        padding: "10px",
                        marginBottom: "8px",
                        borderRadius: "8px",
                        alignItems: "center"
                      }}
                    >
                      <div>
                        👤 {user.name}
                        <div style={{ fontSize: "14px" }}>{user.email}</div>
                        <div className='all-numer' >
                         <h3 className='numper'>{totalSentForDelver}</h3>  <h3 style={{ fontSize: "19px", color: "#22c55e", fontWeight: "bold" }}> : عدد الطلبات المرسلة له</h3>  
                        </div>
                      </div>
                      <button
                        style={{
                          background: sent ? "#22c55e" : "#00E5FF",
                          border: "none",
                          padding: "5px 12px",
                          borderRadius: "6px",
                          cursor: sent ? "not-allowed" : "pointer",
                          color: "#000",
                          fontWeight: "bold",
                        }}
                        disabled={sent}
                        onClick={() => sendOrder(order, user)}
                      >
                        {sent ? "تم إرسال" : "إرسال"}
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          <div style={{ display: "flex", flexWrap: "wrap", gap: "70px", marginTop: "20px" }}>
            {order.items.map(item => (
              <div
                key={item._id}
                style={{
                  backgroundColor: "#3a3a7a",
                  borderRadius: "12px",
                  padding: "10px",
                  width: "100px",
                  height: "250px",
                  textAlign: "center",
                }}
              >
                <img
                  src={getImageSrc(item.image)}
                  alt={item.title}
                  style={{
                    width: "80%",
                    height: "80px",
                    borderRadius: "10px",
                    objectFit: "cover",
                  }}
                />
                <h3 style={{ fontSize: "16px", color: "#00E5FF" }}>
                  {item.title}
                </h3>
                <p>الكمية: {item.quantity}</p>
                <p>السعر: {item.price * item.quantity} IQD</p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
