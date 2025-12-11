"use client"

import { useState } from "react"
import axios from "axios"
import { UploadForm } from "@/components/UploadForm"
import { ReportDashboard } from "@/components/ReportDashboard"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

export default function Home() {
  const [taskId, setTaskId] = useState("")
  const [status, setStatus] = useState("idle") // idle, processing, complete, failed
  const [report, setReport] = useState<any>(null)
  const [error, setError] = useState("")

  const handleTaskStarted = (id: string) => {
    setTaskId(id)
    setStatus("processing")
    setError("")
    pollStatus(id)
  }

  const pollStatus = async (id: string) => {
    const interval = setInterval(async () => {
      try {
        const { data } = await axios.get(`${API_URL}/api/status/${id}`)
        if (data.status === "SUCCESS") {
          clearInterval(interval)
          fetchReport(id)
        } else if (data.status === "FAILURE") {
          clearInterval(interval)
          setStatus("failed")
          setError("Analysis failed on the server.")
        }
      } catch (err) {
        clearInterval(interval)
        setError("Error checking status connection.")
      }
    }, 2000)
  }

  const fetchReport = async (id: string) => {
    try {
      const { data } = await axios.get(`${API_URL}/api/report/${id}`)
      setReport(data)
      setStatus("complete")
    } catch (err) {
      setError("Failed to fetch report.")
    }
  }

  const handleReset = () => {
    setReport(null)
    setStatus("idle")
    setTaskId("")
    setError("")
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-4xl w-full space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-5xl font-extrabold tracking-tighter bg-gradient-to-r from-blue-400 to-emerald-400 text-transparent bg-clip-text">
            RIVE
          </h1>
          <p className="text-slate-400 text-lg">Research Integrity Verification Engine</p>
        </div>

        {status === "failed" && (
          <div className="p-4 bg-red-900/20 border border-red-900 text-red-200 rounded-md text-center">
            <p>{error || "An unexpected error occurred."}</p>
            <button onClick={handleReset} className="mt-2 text-sm underline hover:text-red-100">Try Again</button>
          </div>
        )}

        {!report && status !== "complete" && (
          <UploadForm onTaskStarted={handleTaskStarted} />
        )}

        {status === "processing" && !report && (
          <div className="text-center text-slate-400 animate-pulse">
            <p>Analysis in progress...</p>
            <p className="text-xs">Task ID: {taskId}</p>
          </div>
        )}

        {report && (
          <ReportDashboard report={report} onReset={handleReset} />
        )}
      </div>
    </main>
  )
}
