// "use client"

// import { useState, useEffect } from "react"
// import { useNavigate } from "react-router-dom"
// import { Button } from "@/components/ui/button"
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
// import { Input } from "@/components/ui/input"
// import { BASE_URL } from "../helpers/api"


// export const Home = () => {
//   const [courses, setCourses] = useState([])
//   const [loading, setLoading] = useState(true)
//   const [searchTerm, setSearchTerm] = useState("")
//   const navigate = useNavigate()

//   const token = localStorage.getItem("token")
//   const role = localStorage.getItem("role")

//   useEffect(() => {
//     if (!token) {
//       navigate("/")
//       return
//     }
//     fetchCourses()
//   }, [token, navigate])

//   const fetchCourses = async () => {
//     try {
//       const response = await fetch(`${BASE_URL}/features/courses/`, {
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//       })
//       const data = await response.json()
//       setCourses(data)
//     } catch (error) {
//       console.error("Error fetching courses:", error)
//     } finally {
//       setLoading(false)
//     }
//   }

//   const handleLogout = () => {
//     localStorage.removeItem("token")
//     localStorage.removeItem("role")
//     navigate("/")
//   }

//   const filteredCourses = courses.filter(
//     (course) =>
//       course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       course.classname_name.toLowerCase().includes(searchTerm.toLowerCase()),
//   )

//   if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>

//   return (
//     <div className="min-h-screen bg-background">
      

//       <main className="max-w-7xl mx-auto px-4 py-8">
//         <div className="mb-8">
//           <h2 className="text-3xl font-bold text-foreground mb-2">Available Courses</h2>
//           <p className="text-muted-foreground mb-6">Select a course to view details and manage content</p>

//           <Input
//             placeholder="Search courses by name or class..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             className="max-w-md"
//           />
//         </div>

//         {filteredCourses.length === 0 ? (
//           <div className="text-center py-12">
//             <p className="text-muted-foreground text-lg">No courses found</p>
//           </div>
//         ) : (
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//             {filteredCourses.map((course) => (
//               <Card
//                 key={course.id}
//                 className="hover:shadow-lg transition-shadow cursor-pointer"
//                 onClick={() => navigate(`/home/${course.classname}/${course.id}`)}
//               >
//                 <CardHeader>
//                   <CardTitle className="text-foreground">{course.name}</CardTitle>
//                   <CardDescription>{course.classname_name}</CardDescription>
//                 </CardHeader>
//                 <CardContent>
//                   <p className="text-sm text-muted-foreground mb-4">
//                     <span className="font-semibold">Teacher:</span> {course.teacher_name}
//                   </p>
//                   <Button className="w-full bg-transparent" variant="outline">
//                     View Course
//                   </Button>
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
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { BASE_URL } from "../helpers/api"

export const Home = () => {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")

  // 🔹 AI Assistant state
  const [aiOpen, setAiOpen] = useState(false)
  const [aiInput, setAiInput] = useState("")
  const [aiMessages, setAiMessages] = useState([])
  const [aiLoading, setAiLoading] = useState(false)

  const navigate = useNavigate()
  const token = localStorage.getItem("token")

  useEffect(() => {
    if (!token) {
      navigate("/")
      return
    }
    fetchCourses()
  }, [token, navigate])

  const fetchCourses = async () => {
    try {
      const response = await fetch(`${BASE_URL}/features/courses/`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await response.json()
      setCourses(data)
    } catch (error) {
      console.error("Error fetching courses:", error)
    } finally {
      setLoading(false)
    }
  }

  // 🔹 Gemini Fetch
  const sendToAI = async () => {
    if (!aiInput.trim()) return

    const userMessage = aiInput
    setAiMessages((prev) => [...prev, { role: "user", text: userMessage }])
    setAiInput("")
    setAiLoading(true)

    try {
      const response = await fetch(`${BASE_URL}/features/gemini/flash/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: `Give me a concise reply.\n\n${userMessage}`,
        }),
      })

      const data = await response.json()

      const formattedReply = data.response
        ?.split("\n")
        .filter(Boolean)
        .join("\n\n")

      setAiMessages((prev) => [
        ...prev,
        { role: "assistant", text: formattedReply || "No response." },
      ])
    } catch (error) {
      setAiMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Something went wrong. Try again." },
      ])
    } finally {
      setAiLoading(false)
    }
  }

  const filteredCourses = courses.filter(
    (course) =>
      course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.classname_name.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>

  return (
    <div className="min-h-screen bg-background relative">
      <main className="max-w-7xl mx-auto px-4 py-8">
        <h2 className="text-3xl font-bold mb-4">Available Courses</h2>

        <Input
          placeholder="Search courses..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-md mb-6"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => (
            <Card
              key={course.id}
              className="cursor-pointer hover:shadow-lg"
              onClick={() => navigate(`/home/${course.classname}/${course.id}`)}
            >
              <CardHeader>
                <CardTitle>{course.name}</CardTitle>
                <CardDescription>{course.classname_name}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full">
                  View Course
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>

      {/* 🧠 Floating AI Assistant */}
      <div className="fixed bottom-6 right-6 z-50">
        {!aiOpen ? (
          <Button
            className="rounded-full h-14 w-14 text-xl shadow-lg"
            onClick={() => setAiOpen(true)}
          >
            🤖
          </Button>
        ) : (
          <div className="w-80 h-96 bg-background border rounded-xl shadow-xl flex flex-col">
            <div className="p-3 border-b flex justify-between items-center">
              <h3 className="font-semibold">AI Assistant</h3>
              <button onClick={() => setAiOpen(false)}>✕</button>
            </div>

            <div className="flex-1 p-3 overflow-y-auto space-y-3 text-sm">
              {aiMessages.map((msg, i) => (
                <div
                  key={i}
                  className={`p-2 rounded-lg ${
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground ml-auto"
                      : "bg-muted"
                  }`}
                >
                  {msg.text}
                </div>
              ))}
              {aiLoading && <div className="text-muted-foreground">Thinking…</div>}
            </div>

            <div className="p-3 border-t flex gap-2">
              <Input
                placeholder="Ask something..."
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendToAI()}
              />
              <Button onClick={sendToAI}>Send</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
