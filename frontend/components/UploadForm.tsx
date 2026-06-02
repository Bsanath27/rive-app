"use client"

import { useState } from "react"
import axios from "axios"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { FileText, Github, AlertTriangle, Activity, Search } from "lucide-react"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

interface UploadFormProps {
    onTaskStarted: (taskId: string) => void
}

export function UploadForm({ onTaskStarted }: UploadFormProps) {
    const [file, setFile] = useState<File | null>(null)
    const [repoUrl, setRepoUrl] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState("")
    const [uploadProgress, setUploadProgress] = useState(0)

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setFile(e.target.files[0])
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!file || !repoUrl) {
            setError("Please provide both a PDF and a GitHub URL.")
            return
        }

        setIsLoading(true)
        setError("")
        setUploadProgress(10)

        const formData = new FormData()
        formData.append("file", file)
        formData.append("repo_url", repoUrl)

        try {
            setUploadProgress(40)
            const { data } = await axios.post(`${API_URL}/api/submit`, formData, {
                headers: { "Content-Type": "multipart/form-data" },
            })
            setUploadProgress(100)
            onTaskStarted(data.task_id)
        } catch (err) {
            console.error(err)
            setError("Submission failed. Please check the backend connection.")
            setIsLoading(false)
            setUploadProgress(0)
        }
    }

    return (
        <Card className="bg-slate-900 border-slate-800 shadow-2xl">
            <CardHeader>
                <CardTitle className="text-xl text-slate-100">New Analysis</CardTitle>
                <CardDescription className="text-slate-400">
                    Upload a research paper PDF and link its GitHub repository to verify reproducibility.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid w-full items-center gap-1.5">
                        <Label htmlFor="pdf" className="text-slate-200">Research Paper (PDF)</Label>
                        <div className="flex items-center gap-2">
                            <div className="relative flex-1">
                                <Input
                                    id="pdf"
                                    type="file"
                                    accept=".pdf"
                                    onChange={handleFileChange}
                                    className="bg-slate-950 border-slate-700 text-slate-300 file:bg-slate-800 file:text-slate-200 file:mr-4 file:py-1 file:px-2 file:rounded-md hover:file:bg-slate-700"
                                />
                                <FileText className="absolute right-3 top-2.5 h-5 w-5 text-slate-500" />
                            </div>
                        </div>
                    </div>

                    <div className="grid w-full items-center gap-1.5">
                        <Label htmlFor="repo" className="text-slate-200">GitHub Repository URL</Label>
                        <div className="relative">
                            <Input
                                id="repo"
                                placeholder="https://github.com/username/repo"
                                value={repoUrl}
                                onChange={(e) => setRepoUrl(e.target.value)}
                                className="bg-slate-950 border-slate-700 text-slate-300 pl-10"
                            />
                            <Github className="absolute left-3 top-2.5 h-5 w-5 text-slate-500" />
                        </div>
                    </div>

                    {error && (
                        <Alert variant="destructive" className="bg-red-900/20 border-red-900 text-red-200">
                            <AlertTriangle className="h-4 w-4" />
                            <AlertTitle>Error</AlertTitle>
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}

                    {isLoading && (
                        <div className="space-y-2">
                            <div className="flex justify-between text-sm text-slate-400">
                                <span>Uploading and Starting Analysis...</span>
                                <Activity className="h-4 w-4 animate-spin" />
                            </div>
                            <Progress value={uploadProgress} className="h-2" />
                        </div>
                    )}

                    <Button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-6"
                    >
                        <Search className="mr-2 h-5 w-5" />
                        {isLoading ? "Processing..." : "Run Verification"}
                    </Button>
                </form>
            </CardContent>
        </Card>
    )
}
