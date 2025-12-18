"use client"

import { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Users, FileText, Calendar } from "lucide-react"
import StudentsTab from "./tabs/students-tab"
import AssignmentsTab from "./tabs/assignments-tab"
import AttendanceTab from "./tabs/attendance-tab"
import { BASE_URL } from "../helpers/api"


export default function CourseDetails() {
  const navigate = useNavigate()
  const { class_id, course_id } = useParams()
  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(true)

  const token = localStorage.getItem("token")
  const role = localStorage.getItem("role")

  useEffect(() => {
    if (!token) {
      navigate("/")
      return
    }
    fetchCourseDetails()
  }, [course_id, token])

  const fetchCourseDetails = async () => {
    try {
      const response = await fetch(`${BASE_URL}/features/courses/${course_id}/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await response.json()
      setCourse(data)
    } catch (error) {
      console.error("Error fetching course details:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>
  if (!course) return <div className="flex items-center justify-center h-screen">Course not found</div>

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-card">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <Button variant="destructive" size="sm" onClick={() => navigate("/home")} className="gap-2 mb-4">
            <ArrowLeft className="w-4 h-4" />
            Back to Courses
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <Tabs defaultValue="students" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="students" className="gap-2">
              <Users className="w-4 h-4" />
              Students
            </TabsTrigger>
            <TabsTrigger value="assignments" className="gap-2">
              <FileText className="w-4 h-4" />
              Assignments
            </TabsTrigger>
            <TabsTrigger value="attendance" className="gap-2">
              <Calendar className="w-4 h-4" />
              Attendance
            </TabsTrigger>
          </TabsList>

          <TabsContent value="students" className="mt-6">
            <StudentsTab classId={class_id} courseId={course_id} role={role} token={token} />
          </TabsContent>

          <TabsContent value="assignments" className="mt-6">
            <AssignmentsTab courseId={course_id} role={role} token={token} />
          </TabsContent>

          <TabsContent value="attendance" className="mt-6">
            <AttendanceTab courseId={course_id} role={role} token={token} classId={class_id} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
