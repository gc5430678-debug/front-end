import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { Link, useLocation } from "react-router-dom";
import "./delvreOrder.css";

const API = "https://back-end-nodejs-production-fdc5.up.railway.app/api";
const BASE_URL = "https://back-end-nodejs-production-fdc5.up.railway.app";

const formatPrice = (n) => (n || 0).toLocaleString("ar-IQ");

const getImageSrc = (img) => {
  if (!img) return "";
  return img.startsWith("http") ? img : `${BASE_URL}${img}`;
};

export default function DelverOrders() {
  const location = useLocation();
  const email = new URLSearchParams(location.search).get("email");

  const [delver, setDelver] = useState(null);
  const [loading, setLoading] = useState(true);
  const [summaries, setSummaries] = useState([]);
  const [grandTotal, setGrandTotal] = useState(0);
  const [clearing, setClearing] = useState(false);

  const fetchDelverData = useCallback(async () => {
    if (!email) return;
    try {
      const { data } = await axios.get(`${API}/delver/all`);
      const found = data.users?.find((u) => u.email === email);
      setDelver(found ?? null);
    } catch (err) {
      console.error("خطأ في جلب بيانات المندوب:", err);
      setDelver(null);
    } finally {
      setLoading(false);
    }
  }, [email]);

  const fetchSummaries = useCallback(async () => {
    if (!email) return;
    try {
      const { data } = await axios.get(`${API}/delver/order-summaries`, {
        params: { delverEmail: email },
      });
      if (data.success) {
        setSummaries(data.summaries || []);
        setGrandTotal(data.grandTotal || 0);
      }
    } catch (err) {
      console.error("خطأ في جلب الملخصات:", err);
    }
  }, [email]);

  useEffect(() => {
    fetchDelverData();
  }, [fetchDelverData]);

  useEffect(() => {
    fetchSummaries();
  }, [fetchSummaries]);

  const clearSummaries = async () => {
    if (!window.confirm("هل أنت متأكد من تصفير الحساب؟ سيتم حذف كل الملخصات نهائياً."))
      return;
    setClearing(true);
    try {
      const { data } = await axios.post(`${API}/delver/clear-order-summaries`, {
        delverEmail: email,
      });
      if (data.success) {
        setSummaries([]);
        setGrandTotal(0);
        alert("✅ تم تصفير الحساب بنجاح");
      } else {
        alert("❌ " + (data.message || "فشل العملية"));
      }
    } catch {
      alert("❌ فشل الاتصال بالسيرفر");
    } finally {
      setClearing(false);
    }
  };

  if (loading) {
    return (
      <div className="delver-page">
        <div className="loading-state">
          <div className="loading-spinner" />
          <p>جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!delver) {
    return (
      <div className="delver-page">
        <div className="empty-state">لا توجد بيانات لهذا المندوب</div>
      </div>
    );
  }

  const totalPrice = delver.products
    ?.filter((p) => p.accepted)
    ?.reduce((sum, p) => sum + p.price * p.quantity, 0) ?? 0;

  const products = delver.products || [];

  return (
    <div className="delver-page">
      <div className="delver-container">
        <Link to="/delvre" className="back-link">
          ← العودة للمندوبين
        </Link>
        {/* Header */}
        <header className="page-header">
          <h1 className="page-title">بيانات المندوب</h1>
          <p className="page-subtitle">عرض الطلبات والملخص المالي</p>
        </header>

        {/* Delver Info Card */}
        <section className="section">
          <div className="info-card">
            <div className="info-card-header">
              <div className="avatar">{delver.name?.charAt(0) || "?"}</div>
              <div className="info-card-title">
                <h2>{delver.name}</h2>
                <span className="badge">المندوب</span>
              </div>
            </div>
            <div className="info-grid">
              <div className="info-item">
                <span className="info-label">البريد الإلكتروني</span>
                <span className="info-value">{delver.email}</span>
              </div>
              <div className="info-item">
                <span className="info-label">رقم الهاتف</span>
                <span className="info-value">{delver.phone}</span>
              </div>
              <div className="info-item info-item-highlight">
              </div>
            </div>
          </div>
        </section>

        {/* Order Summaries Section */}
        <section className="section">
          <h2 className="section-title">ملخص الطلبات المحفوظة</h2>
          {summaries.length === 0 ? (
            <div className="empty-card">
              <span className="empty-icon">📋</span>
              <p>لا توجد طلبات محفوظة</p>
            </div>
          ) : (
            <div className="summaries-list">
              {summaries.map((s, i) => (
                <div key={s._id || i} className="summary-card">
                  <div className="summary-card-header">
                    <h3 className="summary-client">{s.clientName}</h3>
                    <span className="summary-badge">
                      {(s.items || []).length} منتج
                    </span>
                  </div>
                  <ul className="summary-items">
                    {(s.items || []).map((it, j) => (
                      <li key={j} className="summary-item">
                        <span>{it.name}</span>
                        <span className="summary-item-detail">
                          {it.quantity} × {formatPrice(it.price)} = {formatPrice(it.subtotal)} د.ع
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="summary-total">
                    <span>سعر كلي للزبون</span>
                    <strong>{formatPrice(s.totalPrice)} د.ع</strong>
                  </div>
                </div>
              ))}
              <div className="grand-total-card">
                <span className="grand-total-label">مجموع أسعار الكل</span>
                <span className="grand-total-value">{formatPrice(grandTotal)} د.ع</span>
              </div>
              <button
                type="button"
                className="btn btn-danger"
                onClick={clearSummaries}
                disabled={clearing}
              >
                {clearing ? "جاري التصفير..." : "تصفير حساب"}
              </button>
            </div>
          )}
        </section>

        {/* Products Section */}
        
         
      </div>
    </div>
  );
}
