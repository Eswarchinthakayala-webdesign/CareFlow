import React from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Toaster } from 'sonner'
import Header from '../components/layout/Header'

const AppLayout = () => {
  const location = useLocation();
  const publicPaths = ['/', '/login', '/signup'];
  const showHeader = !publicPaths.includes(location.pathname);

  return (
    <div>
        {showHeader && <Header />}
        
        <main className='min-h-screen w-full'>
            <Toaster position="bottom-right" />
            <Outlet/>
        </main>
    </div>
  )
}

export default AppLayout