import React, { useEffect, useState } from "react";
import axios from "axios";
import { useLocation } from "react-router-dom";
import "./delvreOrder.css";

export default function DelverOrders() {
  const location = useLocation();
  const email = new URLSearchParams(location.search).get("email");

  const [delver, setDelver] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDelverData();
  }, [email]);

  const fetchDelverData = async () => {
    try {
      const res = await axios.get(
        "https://back-end-nodejs-production-d9de.up.railway.app/api/delver/all"
      );

      const found = res.data.users.find(u => u.email === email);
      setDelver(found);
    } catch (err) {
      console.log("خطأ في جلب بيانات المندوب:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="dlevry">⏳ جاري التحميل...</div>;
  if (!delver) return <div className="dlevry">❌ لا توجد بيانات</div>;

  const totalPrice = delver.products.reduce(
    (sum, p) => sum + p.price * p.quantity,
    0
  );

    return (
      <>
      
    <div className="mandob">
      <h2 className="h2">📄 بيانات المندوب</h2>

      <div className="delver-card">
        <p className="pc"><strong>👤 الاسم:</strong> {delver.name}</p>
        <p className="p"><strong>📧 الإيميل:</strong> {delver.email}</p>
        <p className="p"><strong>📞 الهاتف:</strong> {delver.phone}</p>
      </div>

      <h3 className="cat">
        📦 المنتجات المرسلة إليه
      </h3>

      {delver.products.length === 0 && (
        <p style={{ textAlign: "center" }}>لا توجد منتجات</p>
      )}

      {delver.products.map((item, index) => (
          <div key={index} className="delver-card">
              

              <div className="storg">
              <p className="ps"><strong>👤 الزبون: </strong> {item.clientName}</p>
                  <p className="p"><strong>📞 هاتف الزبون:</strong> {item.clientPhone}</p>
              </div>
              

          <img
            src={
              item.image.startsWith("http")
                ? item.image
                : `https://back-end-nodejs-production-d9de.up.railway.app${item.image}`
            }
            alt={item.title}
            style={{
              width: "100%",
              maxHeight: "180px",
              objectFit: "cover",
              borderRadius: "8px",
              marginBottom: "10px"
            }}
          />
            <div style={{textAlign:"center",backgroundColor:"GrayText",borderRadius:"10px"}}>   
          <p className="p" style={{color:"white"}}><strong style={{color:"white"}}>  🛒 المنتج:  </strong> {item.title} </p>
          <p className="p" style={{color:"white"}}><strong style={{color:"white"}}> 🔢 الكمية:</strong> {item.quantity}</p>
          <p className="p"><strong> 💰 السعر:</strong> {item.price} د.ع</p>
          </div>
          <p className="p">
            <strong>📦 الحالة:</strong>{" "}
            {item.accepted ? "✅ مقبول" : "⏳ قيد الانتظار"}
          </p>
        </div>
      ))}

      <h3 style={{ textAlign: "center", marginTop: "20px" }}>
        💵 المجموع الكلي: {totalPrice} د.ع
      </h3>
      
            </div>
            </>
  );
}
