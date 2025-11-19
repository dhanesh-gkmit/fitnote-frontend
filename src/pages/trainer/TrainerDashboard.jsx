import React from 'react'
import { useAuth } from '../../context/AuthContext'
const TrainerDashboard = () => {
  
  const {logout}=useAuth()
  return (
    <div>
      welcome trainer
      <button onClick={logout}>logout</button>
    </div>
  )
}

export default TrainerDashboard