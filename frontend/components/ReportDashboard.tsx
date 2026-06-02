"use client"

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { CheckCircle, AlertTriangle } from "lucide-react"

interface Report {
    task_id: string
    repo_url: string
    score: number
    risk_level: string
    warnings: string[]
    breakdown: {
        metadata_score: number
        code_score: number
        env_score: number
    }
}

interface ReportDashboardProps {
    report: Report
    onReset: () => void
}

export function ReportDashboard({ report, onReset }: ReportDashboardProps) {
    const getScoreColor = (score: number) => {
        if (score >= 80) return "text-green-500"
        if (score >= 50) return "text-yellow-500"
        return "text-red-500"
    }

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 w-full">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-slate-900 border-slate-800 md:col-span-2 shadow-2xl">
                    <CardHeader>
                        <CardTitle className="flex justify-between items-center text-slate-100">
                            <span>Analysis Report</span>
                            <Badge variant={report.risk_level === "Low" ? "default" : "destructive"}>
                                {report.risk_level} Risk
                            </Badge>
                        </CardTitle>
                        <CardDescription className="text-slate-400">Task ID: {report.task_id}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex items-center justify-between p-4 bg-slate-950 rounded-lg border border-slate-800">
                            <span className="text-slate-400">Reproducibility Score</span>
                            <span className={`text-4xl font-bold ${getScoreColor(report.score)}`}>{report.score}/100</span>
                        </div>

                        <Tabs defaultValue="breakdown" className="w-full">
                            <TabsList className="bg-slate-950 border border-slate-800">
                                <TabsTrigger value="breakdown">Score Breakdown</TabsTrigger>
                                <TabsTrigger value="warnings">Warnings ({report.warnings.length})</TabsTrigger>
                            </TabsList>
                            <TabsContent value="breakdown" className="space-y-4 pt-4">
                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-400">PDF Metadata Analysis</span>
                                        <span className="text-slate-200">{report.breakdown.metadata_score}/10</span>
                                    </div>
                                    <Progress value={(report.breakdown.metadata_score / 10) * 100} className="h-2" />
                                </div>
                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-400">Code Quality (AST)</span>
                                        <span className="text-slate-200">{report.breakdown.code_score}/50</span>
                                    </div>
                                    <Progress value={(report.breakdown.code_score / 50) * 100} className="h-2" />
                                </div>
                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-400">Environment Feasibility</span>
                                        <span className="text-slate-200">{report.breakdown.env_score}/40</span>
                                    </div>
                                    <Progress value={(report.breakdown.env_score / 40) * 100} className="h-2" />
                                </div>
                            </TabsContent>
                            <TabsContent value="warnings" className="pt-4">
                                {report.warnings.length === 0 ? (
                                    <div className="flex items-center text-green-400 gap-2">
                                        <CheckCircle className="h-5 w-5" />
                                        <span>No issues detected.</span>
                                    </div>
                                ) : (
                                    <ul className="space-y-2 max-h-60 overflow-y-auto pr-2">
                                        {report.warnings.map((warn: string, i: number) => (
                                            <li key={i} className="flex items-start gap-2 text-sm text-slate-300 p-2 bg-slate-950 rounded border border-slate-800/50">
                                                <AlertTriangle className="h-4 w-4 text-yellow-500 shrink-0 mt-0.5" />
                                                <span>{warn}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </TabsContent>
                        </Tabs>
                    </CardContent>
                    <CardFooter>
                        <Button variant="outline" onClick={onReset} className="w-full border-slate-700 text-slate-300 hover:bg-slate-800">
                            Analyze Another Paper
                        </Button>
                    </CardFooter>
                </Card>

                {/* Sidebar Details */}
                <Card className="bg-slate-900 border-slate-800 h-fit shadow-lg">
                    <CardHeader>
                        <CardTitle className="text-slate-100 text-base">Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 text-sm text-slate-400">
                        <div>
                            <p className="font-semibold text-slate-500">Repository</p>
                            <a href={report.repo_url} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline truncate block" title={report.repo_url}>
                                {report.repo_url}
                            </a>
                        </div>
                        <div>
                            <p className="font-semibold text-slate-500">Analysis Time</p>
                            <p>{new Date().toLocaleTimeString()}</p>
                        </div>
                        <div>
                            <p className="font-semibold text-slate-500">Status</p>
                            <div className="flex items-center gap-2 text-green-400">
                                <CheckCircle className="h-4 w-4" />
                                <span>Complete</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
