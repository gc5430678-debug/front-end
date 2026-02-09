import React from 'react'
import "./loding.css"
import { Link, Outlet } from 'react-router-dom'
export default function Dashpored() {
  return (
    <>
      <div className='contener'>
    <div className='dashbored'>
      <div className='linke'>
 <Link to={"order"}>
        الطلبات
      </Link>

       <Link to={"delvre"}>
        المندوبين
      </Link>

      </div>
     
        </div>
      </div>

      <div style={{marginBottom:"10px"}}>
<Outlet/>
      </div>
      
      </>
  )
}
