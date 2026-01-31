import { useState } from 'react'

import './App.css'
import {createBrowserRouter,RouterProvider} from 'react-router-dom'
import AppLayout from './layout/app-layout'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/auth/LoginPage'
import SignupPage from './pages/auth/SignupPage'
import DashboardPage from './pages/dashboard/DashboardPage'
import AppointmentsPage from './pages/appointments/AppointmentsPage'
import AppointmentDetailsPage from './pages/appointments/AppointmentDetailsPage'
import PatientsPage from './pages/patients/PatientsPage'
import PatientProfilePage from './pages/patients/PatientProfilePage'
import TreatmentsPage from './pages/treatments/TreatmentsPage'
import MessagesPage from './pages/messages/MessagesPage'
import SettingsPage from './pages/settings/SettingsPage'
import { DataProvider } from './context/DataContext'



const router=createBrowserRouter([
  {

    element:<AppLayout/>,
    children:[
      {
        path:"/",
        element:<LandingPage/>
      },
      {
        path:"/login",
        element:<LoginPage/>
      },
      {
        path:"/signup",
        element:<SignupPage/>
      },
      {
         path:"/dashboard",
         element:<DashboardPage/>
      },
      {
         path:"/appointments",
         element:<AppointmentsPage/>
      },
      {
         path:"/appointments/:id",
         element:<AppointmentDetailsPage/>
      },
      {
         path:"/patients",
         element:<PatientsPage/>
      },
      {
         path:"/patients/:id",
         element:<PatientProfilePage/>
      },
      {
         path:"/treatments",
         element:<TreatmentsPage/>
      },
      {
         path:"/messages",
         element:<MessagesPage/>
      },
      {
         path:"/settings",
         element:<SettingsPage/>
      }
      ]

  }


])

function App() {
  
  return (
    <DataProvider>
      <RouterProvider router={router}/>
    </DataProvider>
  )
}

export default App