"use client"

import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import AdminClassCourses from "../components/admin-class-courses"
import AdminClassesLanding from "../components/admin-classes-landing"
import CourseDetails from "../components/course-details"
import { Home } from "./Home"

export const Cd = () => {
  const { class_id, course_id } = useParams()
  const [role, setRole] = useState(null)

  useEffect(() => {
    setRole(localStorage.getItem("role"))
  }, []);

  console.log("Role:", role)

  // Admin: classes landing → class courses → course details
  // Student/Teacher: courses landing → course details
  if (role == "admin") {
    console.log("class_id:", class_id, "course_id:", course_id)
    if (course_id) {
      return <CourseDetails />
    }
    if (class_id) {
      return <AdminClassCourses />
    }
    return <AdminClassesLanding />
  }
  if(course_id && class_id) {
    return <CourseDetails />
  }
  return <Home />
}
