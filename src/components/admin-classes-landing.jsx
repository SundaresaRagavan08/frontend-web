"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Trash2, Plus } from "lucide-react"
import { BASE_URL } from "../helpers/api"


export default function AdminClassesLanding() {
  const navigate = useNavigate()
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [className, setClassName] = useState("")
  const [creating, setCreating] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const token = localStorage.getItem("token")

  useEffect(() => {
    fetchClasses()
  }, [])

  const fetchClasses = async () => {
    try {
      const response = await fetch(`${BASE_URL}/features/classes/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await response.json()
      setClasses(data)
    } catch (error) {
      console.error("Error fetching classes:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateClass = async () => {
    if (!className.trim()) return
    setCreating(true)
    try {
      const response = await fetch(`${BASE_URL}/features/classes/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name: className }),
      })
      if (response.ok) {
        setClassName("")
        setShowCreateDialog(false)
        fetchClasses()
      }
    } catch (error) {
      console.error("Error creating class:", error)
    } finally {
      setCreating(false)
    }
  }

  const handleDeleteClass = async (classId) => {
    try {
        console.log("Deleting class with ID:", classId);
      const response = await fetch(`${BASE_URL}/features/classes/`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ class_id: classId }),
      })
      if (response.ok) {
        fetchClasses()
      }
    } catch (error) {
      console.error("Error deleting class:", error)
    }
  }

  if (loading)
    return (
      <div className="flex items-center justify-center h-screen text-lg text-muted-foreground">Loading classes...</div>
    )

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-card">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-foreground">Classes Management</h1>
            <Button onClick={() => setShowCreateDialog(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              Create Class
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {classes.length === 0 ? (
          <Card className="text-center py-12">
            <p className="text-muted-foreground mb-4">No classes available</p>
            <Button onClick={() => setShowCreateDialog(true)}>Create Your First Class</Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {classes.map((classItem) => (
              <Card key={classItem.id} className="hover:shadow-lg transition-shadow cursor-pointer group">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-xl group-hover:text-primary transition-colors">
                      {classItem.name}
                    </CardTitle>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteClass(classItem.id)}
                      disabled={deleting}
                      className="text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <Button className="w-full" onClick={() => navigate(`/home/${classItem.id}`)}>
                    View Courses
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Class</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Input
              placeholder="Class name (e.g., AI & DS)"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleCreateClass()}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateClass} disabled={creating || !className.trim()}>
              {creating ? "Creating..." : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
