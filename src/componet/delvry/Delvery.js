import React, { useEffect, useState } from 'react';
import "./delrey.css";
import axios from 'axios';
import { Link, Outlet } from "react-router-dom";

export default function Delvery() {
  const [delvers, setDelvers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDelvers();
  }, []);

  const fetchDelvers = async () => {
    try {
      const res = await axios.get(
        "https://back-end-nodejs-production-d9de.up.railway.app/api/delver/all"
      );

      const verified = res.data.users.filter(user => user.verified);
      setDelvers(verified);
    } catch (err) {
      console.log("خطأ في جلب المندوبين:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="dlevry">⏳ جاري التحميل...</div>;
  }

  return (
    <>
    <div className='dlevry'>
      <h2 style={{ textAlign: "center", marginBottom: "20px" }}>
        🚚 قائمة المندوبين
      </h2>

      {delvers.map(delver => (
        <div key={delver._id} className="delver-car">
          <Link
            to={`/delver-orders?email=${delver.email}`}
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <p className='pe'><strong>👤 الاسم:</strong> {delver.name}</p>
            <p className='pr'><strong> الإيميل:</strong> {delver.email}</p>
            <p className='pr'><strong>📞 الهاتف:</strong> {delver.phone}</p>
          </Link>
        </div>

      ))}
         

   
      </div>
    
    </>
  );
}
