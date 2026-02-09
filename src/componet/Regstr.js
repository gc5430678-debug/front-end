import React, { useState } from 'react'
import axios from "axios"
import "./register.css"
import {Link} from "react-router-dom"

export default function Regstr() {
  const [from, setFrom] = useState({
    userName: "",
    password: ""
  })

  const [err, setErr] = useState("")

  function Hadnlfrom(e) {
    setFrom({ ...from, [e.target.name]: e.target.value })
    setErr("") // مسح الخطأ عند الكتابة
  }

  async function Hadnlcliek(e) {
    e.preventDefault()

    try {
      const res = await axios.post("http://localhost:4000/api/register", from)
      console.log(res.data)
      alert(res.data.massege)
      
      window.location.pathname = "/dashbord"// عرض رسالة النجاح
    } catch (error) {
      console.log(error.response?.data || error)
      setErr(error.response?.data?.massege || "حدث خطأ")
    }
  }

  return (
    <div className='contener'>
      <div className='register'>
        
        <h3 style={{ textAlign: "center" }}>تسجيل </h3>

        {err && (
          <div style={{ color: "red", textAlign: "center", marginBottom: 10 }}>
            {err}
          </div>
        )}

        <form className='form' onSubmit={Hadnlcliek}>

          <div className='input'>
            <label>اسم</label>
            <input type='text' placeholder='اسم' name='userName' onChange={Hadnlfrom} />
          </div>

          <div className='input'>
            <label>رقم السري</label>
            <input type='password' placeholder='رقم السري' name='password' onChange={Hadnlfrom} />
          </div>

          <div className='cont-bt'>
            <button className='buton'>
              تسجيل 
            </button>

           
          </div>

          <div className='link'>
            
 <Link to={"/"}>
             تسجيل 
              </Link>



              <Link to={"/login"}>
             تسجيل الدخول
              </Link>
            </div>
        </form>
      </div>
    </div>
  )
}
