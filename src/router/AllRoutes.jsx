import MainLayout from '@/layouts/MainLayout'
import { Home } from '@/pages/Home'
import { Login } from '@/pages/Login'
import { Route } from 'react-router-dom'
import { Routes } from 'react-router-dom'
import { Cd } from '../pages/CourseDetails'

export const AllRoutes = () => {
  return (
    <Routes>
        <Route path="/" element={<Login />} />
        <Route element={<MainLayout />}>
          <Route path="/home" element={<Cd />} />
          <Route path="/home/:class_id/:course_id" element={<Cd />} />
          <Route path="/home/:class_id" element={<Cd />} />
        </Route>
    </Routes>
  )
}