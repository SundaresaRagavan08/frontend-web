// "use client"

// import { useState, useEffect } from "react"
// import { useNavigate, useParams } from "react-router-dom"
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
// import { Button } from "@/components/ui/button"
// import { ArrowLeft } from "lucide-react"
// import { BASE_URL } from "../helpers/api"


// export default function AdminClassCourses() {
//   const navigate = useNavigate()
//   const { class_id } = useParams()
//   const [courses, setCourses] = useState([])
//   const [loading, setLoading] = useState(true)
//   const [className, setClassName] = useState("")

//   const token = localStorage.getItem("token")

//   useEffect(() => {
//     fetchCourses()
//   }, [class_id])

//   const fetchCourses = async () => {
//     try {
//       const response = await fetch(`${BASE_URL}/features/classes/${class_id}/`, {
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//       })
//       const data = await response.json()
//       console.log(data);
//       if (data.length > 0) {
//         setClassName(data[0].classname_name)
//       }
//       setCourses(data)
//     } catch (error) {
//       console.error("Error fetching courses:", error)
//     } finally {
//       setLoading(false)
//     }
//   }

//   if (loading)
//     return (
//       <div className="flex items-center justify-center h-screen text-lg text-muted-foreground">Loading courses...</div>
//     )

//   return (
//     <div className="min-h-screen bg-background">
//       <header className="sticky top-0 z-50 bg-card">
//         <div className="max-w-7xl mx-auto px-4 py-6">
//           <Button variant="destructive" size="sm" onClick={() => navigate("/home")} className="gap-2 mb-4">
//             <ArrowLeft className="w-4 h-4" />
//             Back to Classes
//           </Button>
//           <h1 className="text-3xl font-bold text-foreground">{className}</h1>
//           <p className="text-muted-foreground mt-1">Courses in this class</p>
//         </div>
//       </header>

//       <main className="max-w-7xl mx-auto px-4 py-8">
//         {courses.length === 0 ? (
//           <Card className="text-center py-12">
//             <p className="text-muted-foreground">No courses available in this class</p>
//           </Card>
//         ) : (
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//             {courses.map((course) => (
//               <Card
//                 key={course.id}
//                 className="hover:shadow-lg transition-shadow cursor-pointer"
//                 onClick={() => navigate(`/home/${class_id}/${course.id}`)}
//               >
//                 <CardHeader>
//                   <CardTitle className="text-xl">{course.name}</CardTitle>
//                 </CardHeader>
//                 <CardContent className="space-y-3">
//                   <div>
//                     <p className="text-sm text-muted-foreground">Teacher</p>
//                     <p className="font-semibold text-foreground">{course.teacher_name}</p>
//                   </div>
//                   <Button className="w-full">View Details</Button>
//                 </CardContent>
//               </Card>
//             ))}
//           </div>
//         )}
//       </main>
//     </div>
//   )
// }

"use client"

import { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { ArrowLeft, Plus, Trash2 } from "lucide-react"
import { BASE_URL } from "../helpers/api"


export default function AdminClassCourses() {
  const navigate = useNavigate()
  const { class_id } = useParams()
  const [courses, setCourses] = useState([])
  const [teachers, setTeachers] = useState([])
  const [loading, setLoading] = useState(true)
  const [className, setClassName] = useState("")

  // Course creation state
  const [showCreateCourseDialog, setShowCreateCourseDialog] = useState(false)
  const [courseName, setCourseName] = useState("")
  const [selectedTeacher, setSelectedTeacher] = useState("")
  const [creatingCourse, setCreatingCourse] = useState(false)

  // Teacher management state
  const [showTeacherDialog, setShowTeacherDialog] = useState(false)
  const [teacherName, setTeacherName] = useState("")
  const [teacherRollNo, setTeacherRollNo] = useState("")
  const [creatingTeacher, setCreatingTeacher] = useState(false)

  const token = localStorage.getItem("token")

  useEffect(() => {
    fetchCourses()
    fetchTeachers()
  }, [class_id])

  const fetchCourses = async () => {
    try {
      const response = await fetch(`${BASE_URL}/features/classes/${class_id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await response.json()
      if (data.length > 0) {
        setClassName(data[0].classname_name)
      }
      setCourses(data)
    } catch (error) {
      console.error("Error fetching courses:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchTeachers = async () => {
    try {
      const response = await fetch(`${BASE_URL}/features/teachers/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await response.json()
      setTeachers(data)
    } catch (error) {
      console.error("Error fetching teachers:", error)
    }
  }

  const handleCreateCourse = async () => {
    if (!courseName.trim() || !selectedTeacher) return
    setCreatingCourse(true)
    try {
      const response = await fetch(`${BASE_URL}/features/courses/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: courseName,
          classname: Number.parseInt(class_id),
          teacher: Number.parseInt(selectedTeacher),
        }),
      })
      if (response.ok) {
        setCourseName("")
        setSelectedTeacher("")
        setShowCreateCourseDialog(false)
        fetchCourses()
      }
    } catch (error) {
      console.error("Error creating course:", error)
    } finally {
      setCreatingCourse(false)
    }
  }

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm("Are you sure you want to delete this course?")) return
    try {
      const response = await fetch(`${BASE_URL}/features/courses/`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ course_id: courseId }),
      })
      if (response.ok) {
        fetchCourses()
      }
    } catch (error) {
      console.error("Error deleting course:", error)
    }
  }

  const handleCreateTeacher = async () => {
    if (!teacherName.trim() || !teacherRollNo.trim()) return
    setCreatingTeacher(true)
    try {
      const response = await fetch(`${BASE_URL}/features/teachers/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: teacherName,
          roll_no: teacherRollNo,
        }),
      })
      if (response.ok) {
        setTeacherName("")
        setTeacherRollNo("")
        setShowTeacherDialog(false)
        fetchTeachers()
      }
    } catch (error) {
      console.error("Error creating teacher:", error)
    } finally {
      setCreatingTeacher(false)
    }
  }

  const handleDeleteTeacher = async (teacherId) => {
    if (!window.confirm("Are you sure you want to delete this teacher?")) return
    try {
      const response = await fetch(`${BASE_URL}/features/teachers/`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ teacher_id: teacherId }),
      })
      if (response.ok) {
        fetchTeachers()
      }
    } catch (error) {
      console.error("Error deleting teacher:", error)
    }
  }

  if (loading)
    return (
      <div className="flex items-center justify-center h-screen text-lg text-muted-foreground">Loading courses...</div>
    )

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-card">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <Button variant="destructive" size="sm" onClick={() => navigate("/home")} className="gap-2 mb-4">
            <ArrowLeft className="w-4 h-4" />
            Back to Classes
          </Button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">{className}</h1>
              <p className="text-muted-foreground mt-1">Courses in this class</p>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => setShowTeacherDialog(true)} variant="outline" className="gap-2">
                <Plus className="w-4 h-4" />
                Manage Teachers
              </Button>
              <Button onClick={() => setShowCreateCourseDialog(true)} className="gap-2">
                <Plus className="w-4 h-4" />
                Create Course
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {courses.length === 0 ? (
          <Card className="text-center py-12">
            <p className="text-muted-foreground mb-4">No courses available in this class</p>
            <Button onClick={() => setShowCreateCourseDialog(true)}>Create Your First Course</Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {courses.map((course) => (
              <Card key={course.id} className="hover:shadow-lg transition-shadow group">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle
                      className="text-xl cursor-pointer group-hover:text-primary transition-colors flex-1"
                      onClick={() => navigate(`/home/${class_id}/${course.id}`)}
                    >
                      {course.name}
                    </CardTitle>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteCourse(course.id)}
                      className="text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground">Teacher</p>
                    <p className="font-semibold text-foreground">{course.teacher_name}</p>
                  </div>
                  <Button className="w-full" onClick={() => navigate(`/home/${class_id}/${course.id}`)}>
                    View Details
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      <Dialog open={showCreateCourseDialog} onOpenChange={setShowCreateCourseDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Course</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium">Course Name</label>
              <Input
                placeholder="e.g., Backend Development"
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleCreateCourse()}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Select Teacher</label>
              <select
                value={selectedTeacher}
                onChange={(e) => setSelectedTeacher(e.target.value)}
                className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground"
              >
                <option value="">Choose a teacher...</option>
                {teachers.map((teacher) => (
                  <option key={teacher.id} value={teacher.id}>
                    {teacher.name} (Roll No: {teacher.roll_no})
                  </option>
                ))}
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateCourseDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateCourse} disabled={creatingCourse || !courseName.trim() || !selectedTeacher}>
              {creatingCourse ? "Creating..." : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showTeacherDialog} onOpenChange={setShowTeacherDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Manage Teachers</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Teachers list */}
            <div>
              <h3 className="font-semibold mb-3">Existing Teachers</h3>
              {teachers.length === 0 ? (
                <p className="text-sm text-muted-foreground">No teachers available</p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {teachers.map((teacher) => (
                    <div key={teacher.id} className="flex items-center justify-between p-3 bg-muted rounded-md">
                      <div>
                        <p className="font-medium">{teacher.name}</p>
                        <p className="text-sm text-muted-foreground">Roll No: {teacher.roll_no}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteTeacher(teacher.id)}
                        className="text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Create new teacher */}
            <div className="border-t pt-4">
              <h3 className="font-semibold mb-3">Create New Teacher</h3>
              <div className="space-y-3">
                <Input
                  placeholder="Teacher name"
                  value={teacherName}
                  onChange={(e) => setTeacherName(e.target.value)}
                />
                <Input
                  placeholder="Roll number"
                  value={teacherRollNo}
                  onChange={(e) => setTeacherRollNo(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleCreateTeacher()}
                />
                <Button
                  onClick={handleCreateTeacher}
                  disabled={creatingTeacher || !teacherName.trim() || !teacherRollNo.trim()}
                  className="w-full"
                >
                  {creatingTeacher ? "Creating..." : "Add Teacher"}
                </Button>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button onClick={() => setShowTeacherDialog(false)}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
