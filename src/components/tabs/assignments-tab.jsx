"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Trash2, Upload, Download, Delete, Trash } from "lucide-react"
import { BASE_URL } from "../../helpers/api"

export default function AssignmentsTab({ courseId, role, token }) {
  const [assignments, setAssignments] = useState([])
  const [submissions, setSubmissions] = useState({})
  const [loading, setLoading] = useState(true)
  const [isCreatingOpen, setIsCreatingOpen] = useState(false)
  const [isSubmittingOpen, setIsSubmittingOpen] = useState(false)
  const [selectedAssignmentId, setSelectedAssignmentId] = useState(null)

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    deadline: "",
    max_marks: "",
  })

  const [submissionFile, setSubmissionFile] = useState(null)

  useEffect(() => {
    fetchAssignments()
  }, [courseId])

  const fetchAssignments = async () => {
    try {
      const response = await fetch(`${BASE_URL}/data/assignments/${courseId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await response.json()
      setAssignments(data)

      if (role === "student") {
        for (const assignment of data) {
          fetchSubmissions(assignment.id)
        }
      }
    } catch (error) {
      console.error("Error fetching assignments:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchSubmissions = async (assignmentId) => {
    try {
      const response = await fetch(`${BASE_URL}/data/submissions/${assignmentId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await response.json()
      setSubmissions((prev) => ({
        ...prev,
        [assignmentId]: data,
      }))
    } catch (error) {
      console.error("Error fetching submissions:", error)
    }
  }

  const handleCreateAssignment = async () => {
    if (!formData.title || !formData.description || !formData.deadline || !formData.max_marks) {
      return
    }

    try {
      const response = await fetch(`${BASE_URL}/data/assignments/${courseId}/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          deadline: formData.deadline,
          max_marks: Number.parseInt(formData.max_marks),
        }),
      })

      if (response.ok) {
        setIsCreatingOpen(false)
        setFormData({ title: "", description: "", deadline: "", max_marks: "" })
        fetchAssignments()
      }
    } catch (error) {
      console.error("Error creating assignment:", error)
    }
  }

  const handleDeleteAssignment = async (assignmentId) => {
    try {
      const response = await fetch(`${BASE_URL}/data/assignments/${assignmentId}/`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        fetchAssignments()
      }
    } catch (error) {
      console.error("Error deleting assignment:", error)
    }
  }

    const handleDeleteSubmission = async (assignmentId) => {
    try {
      const response = await fetch(`${BASE_URL}/data/submissions/${assignmentId}/`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        fetchAssignments()
      }
    } catch (error) {
      console.error("Error deleting assignment:", error)
    }
  }

  const handleSubmitAssignment = async (assignmentId) => {
    if (!submissionFile || !selectedAssignmentId) return

    
    const formData = new FormData();
  formData.append("submitted_file", submissionFile); // FILE
  formData.append("assignment", assignmentId);

    try {
      const response = await fetch(`${BASE_URL}/data/submissions/${courseId}/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
    })
    
    if (response.ok) {
        setIsSubmittingOpen(false)
        setSubmissionFile(null)
        fetchSubmissions(selectedAssignmentId)
    }
    console.log("Submitting assignment", formData)
    } catch (error) {
      console.error("Error submitting assignment:", error)
    }
  }

  if (loading) return <div className="text-center py-8">Loading assignments...</div>

  console.log(assignments)

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Assignments</h3>
        {role === "teacher" && (
          <Dialog open={isCreatingOpen} onOpenChange={setIsCreatingOpen}>
            <DialogTrigger asChild>
              <Button>Create Assignment</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Assignment</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Title</label>
                  <Input
                    placeholder="Assignment title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Description</label>
                  <Textarea
                    placeholder="Assignment description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={4}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Deadline</label>
                    <Input
                      type="datetime-local"
                      value={formData.deadline}
                      onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Max Marks</label>
                    <Input
                      type="number"
                      placeholder="100"
                      value={formData.max_marks}
                      onChange={(e) => setFormData({ ...formData, max_marks: e.target.value })}
                    />
                  </div>
                </div>
                <Button onClick={handleCreateAssignment} className="w-full">
                  Create Assignment
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="space-y-4">
        {assignments.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">No assignments found</CardContent>
          </Card>
        ) : (
          assignments.map((assignment) => (
            <Card key={assignment.id} className=" max-w-2xl">
              <CardHeader className="flex flex-row items-start justify-between">
                <div className="flex-1">
                  <CardTitle>{assignment.title}</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">{assignment.description}</p>
                  <div className="grid grid-cols-3 gap-4 mt-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Deadline:</span>
                      <p className="font-medium">
                        {new Date(assignment.deadline).toLocaleDateString()} at{" "}
                        {new Date(assignment.deadline).toLocaleTimeString()}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Max Marks:</span>
                      <p className="font-medium">{assignment.max_marks}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Teacher:</span>
                      <p className="font-medium">{assignment.teacher_name}</p>
                    </div>
                  </div>
                </div>
                {role === "teacher" && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDeleteAssignment(assignment.id)}
                    className="gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </Button>
                )}
              </CardHeader>

              {role === "student" && (
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold mb-3">Your Submissions</h4>
                      {submissions[assignment.id]?.length === 0 ? (
                        <p className="text-sm text-muted-foreground mb-3">No submissions yet</p>
                      ) : (
                        <div className="space-y-2 mb-3">
                          {submissions[assignment.id]?.map((submission) => (
                            <div key={submission.id} className="p-3 bg-muted rounded-lg text-sm">
                              <div className="flex justify-between items-start">
                                <div>
                                  <p className="font-medium">
                                    Submitted: {new Date(submission.submitted_at).toLocaleDateString()}
                                  </p>
                                  {submission.is_graded && (
                                    <p className="text-primary mt-1">
                                      Marks: {submission.marks_obtained}/{assignment.max_marks}
                                    </p>
                                  )}
                                  {submission.feedback && (
                                    <p className="text-sm mt-1">Feedback: {submission.feedback}</p>
                                  )}
                                </div>

                                <div className="space-x-5">
                                    <Button
                                        asChild
                                        variant="outline"
                                        size="sm"
                                        className="gap-2 bg-transparent"
                                        >
                                        <a
                                            href={`http://localhost:8000${submission.submitted_file}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            download
                                        >
                                            <Download className="w-4 h-4" />
                                            Download
                                        </a>
                                    </Button>
                                    <Button
                                        onClick={() => handleDeleteSubmission(submission.id)}
                                        variant="outline"
                                        size="sm"
                                        className="gap-2 bg-red-500 text-white"
                                        >
                                            <Trash className="w-4 h-4" />
                                    </Button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <Dialog
                      open={isSubmittingOpen && selectedAssignmentId === assignment.id}
                      onOpenChange={setIsSubmittingOpen}
                    >
                      <DialogTrigger asChild>
                        <Button onClick={() => setSelectedAssignmentId(assignment.id)} className="w-full gap-2">
                          <Upload className="w-4 h-4" />
                          Submit Assignment
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Submit Assignment</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <label className="text-sm font-medium">Upload File</label>
                            <Input type="file" onChange={(e) => setSubmissionFile(e.target.files?.[0] || null)} />
                          </div>
                          <Button onClick={() => handleSubmitAssignment(assignment.id)} className="w-full">
                            Submit
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardContent>
              )}
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
