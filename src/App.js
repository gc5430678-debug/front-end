import React from 'react'
import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import Regstr from './componet/Regstr'
import Dashpored from './componet/dashbord/Dashpored'
import Login from './componet/Login'
import Order from './order/Order'
import Delvery from './componet/delvry/Delvery'
import DelverOrders from './componet/delvry/DelverOrders'

export default function App() {
  return (
    <div className='App'>
        <Routes>
          <Route path='/' element={<Regstr />} />
          <Route path='/login' element={<Login />} />

          {/* لوحة التحكم مع مسارات فرعية */}
          <Route path='/dashbord' element={<Dashpored />}>
            <Route index element={<Order />} /> {/* يظهر تلقائياً عند الدخول إلى /dashbord */}
          <Route path='order' element={<Order />} /> 
          <Route path='delvre' element={<Delvery />} />

        </Route>
        
        <Route path="/delver-orders" element={<DelverOrders />} />

        </Routes>
    </div>
  )
}
