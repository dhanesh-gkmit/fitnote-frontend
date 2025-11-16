import React, { use } from 'react'
import { useAuth } from '../../context/AuthContext'
const ClientDashboard = () => {
    const {logout}=useAuth()
  return (
    <div>
      client dashboard. <button onClick={logout}>logout</button>
    </div>
  )
}

export default ClientDashboard

