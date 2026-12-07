"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Loader2, Globe, Shield, Search, Filter, ArrowDown, Download, CheckCircle, AlertCircle } from "lucide-react"

interface ScrapingProgressProps {
  isVisible: boolean
  reviewCount: number
  profileName?: string
}

interface ProgressStep {
  id: string
  icon: React.ComponentType<any>
  label: string
  description: string
  minProgress: number
  maxProgress: number
  duration: number
}

export function ScrapingProgress({ isVisible, reviewCount, profileName }: ScrapingProgressProps) {
  const [progress, setProgress] = useState(0)
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [currentStepProgress, setCurrentStepProgress] = useState(0)
  const [details, setDetails] = useState<string>("")
  const [isComplete, setIsComplete] = useState(false)
  const [hasError, setHasError] = useState(false)

  const steps: ProgressStep[] = [
    {
      id: "launch",
      icon: Globe,
      label: "Launching browser",
      description: "Starting secure browser session",
      minProgress: 0,
      maxProgress: 15,
      duration: 2000,
    },
    {
      id: "navigate",
      icon: Search,
      label: "Loading profile",
      description: "Navigating to Google Maps profile",
      minProgress: 15,
      maxProgress: 35,
      duration: 3000,
    },
    {
      id: "consent",
      icon: Shield,
      label: "Handling permissions",
      description: "Processing consent and cookies",
      minProgress: 35,
      maxProgress: 45,
      duration: 2000,
    },
    {
      id: "reviews",
      icon: Filter,
      label: "Finding reviews section",
      description: "Locating and sorting reviews",
      minProgress: 45,
      maxProgress: 60,
      duration: 3000,
    },
    {
      id: "scroll",
      icon: ArrowDown,
      label: `Collecting ${reviewCount} reviews`,
      description: "Scrolling and loading review content",
      minProgress: 60,
      maxProgress: 90,
      duration: 8000,
    },
    {
      id: "extract",
      icon: Download,
      label: "Extracting data",
      description: "Processing review text and metadata",
      minProgress: 90,
      maxProgress: 100,
      duration: 2000,
    },
  ]

  useEffect(() => {
    if (!isVisible) {
      setProgress(0)
      setCurrentStepIndex(0)
      setCurrentStepProgress(0)
      setDetails("")
      setIsComplete(false)
      setHasError(false)
      return
    }

    let intervalId: NodeJS.Timeout
    let totalElapsed = 0
    const totalDuration = steps.reduce((sum, step) => sum + step.duration, 0)

    const updateProgress = () => {
      if (totalElapsed >= totalDuration) {
        setIsComplete(true)
        setProgress(100)
        return
      }

      // Find current step
      let elapsed = 0
      let stepIndex = 0

      for (let i = 0; i < steps.length; i++) {
        if (totalElapsed >= elapsed && totalElapsed < elapsed + steps[i].duration) {
          stepIndex = i
          break
        }
        elapsed += steps[i].duration
      }

      const currentStep = steps[stepIndex]
      const stepElapsed = totalElapsed - elapsed
      const stepProgress = Math.min(stepElapsed / currentStep.duration, 1)

      // Calculate overall progress
      const overallProgress =
        currentStep.minProgress + stepProgress * (currentStep.maxProgress - currentStep.minProgress)

      setCurrentStepIndex(stepIndex)
      setCurrentStepProgress(stepProgress * 100)
      setProgress(Math.min(overallProgress, 100))

      // Update details based on step
      if (stepIndex === 4) {
        // Scrolling step
        const estimatedReviews = Math.floor(stepProgress * reviewCount)
        setDetails(`Found ${estimatedReviews}/${reviewCount} reviews`)
      } else if (stepIndex === 5) {
        // Extraction step
        setDetails("Processing review content and metadata")
      } else {
        setDetails(currentStep.description)
      }

      totalElapsed += 200
    }

    // Start the progress simulation
    intervalId = setInterval(updateProgress, 200)

    // Cleanup
    return () => {
      if (intervalId) clearInterval(intervalId)
    }
  }, [isVisible, reviewCount])

  if (!isVisible) return null

  const currentStep = steps[currentStepIndex]
  const CurrentIcon = currentStep?.icon || Loader2

  return (
    <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
      <CardContent className="p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="relative">
            <div className="p-3 bg-emerald-500/10 rounded-xl">
              {isComplete ? (
                <CheckCircle className="h-6 w-6 text-emerald-400" />
              ) : hasError ? (
                <AlertCircle className="h-6 w-6 text-red-400" />
              ) : (
                <CurrentIcon className="h-6 w-6 text-emerald-400 animate-pulse" />
              )}
            </div>
            {!isComplete && !hasError && (
              <div className="absolute -bottom-1 -right-1">
                <Loader2 className="h-4 w-4 text-emerald-400 animate-spin" />
              </div>
            )}
          </div>

          <div className="flex-1">
            <h3 className="text-lg font-semibold text-slate-200">
              {isComplete ? "Scraping Complete!" : hasError ? "Scraping Failed" : "Scraping Reviews"}
            </h3>
            <p className="text-sm text-slate-400">
              {profileName && `From ${profileName} • `}
              {isComplete
                ? `Successfully extracted ${reviewCount} reviews`
                : hasError
                  ? "An error occurred during scraping"
                  : currentStep?.label || "Processing..."}
            </p>
            {details && <p className="text-xs text-slate-500 mt-1">{details}</p>}
          </div>
        </div>

        {/* Overall Progress */}
        <div className="space-y-3 mb-4">
          <div className="flex justify-between text-sm text-slate-400">
            <span>Overall Progress</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-2 bg-slate-700" />
        </div>

        {/* Step Progress */}
        {!isComplete && !hasError && (
          <div className="space-y-3 mb-4">
            <div className="flex justify-between text-sm text-slate-400">
              <span>Current Step</span>
              <span>{Math.round(currentStepProgress)}%</span>
            </div>
            <Progress value={currentStepProgress} className="h-1 bg-slate-700/50" />
          </div>
        )}

        {/* Steps Overview */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-4">
          {steps.map((step, index) => {
            const isActive = index === currentStepIndex
            const isCompleted = index < currentStepIndex || isComplete
            const StepIcon = step.icon

            return (
              <div
                key={step.id}
                className={`flex items-center gap-2 p-2 rounded-lg text-xs transition-all ${
                  isActive
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    : isCompleted
                      ? "bg-slate-700/30 text-slate-300"
                      : "bg-slate-800/30 text-slate-500"
                }`}
              >
                <StepIcon className="h-3 w-3 flex-shrink-0" />
                <span className="truncate">{step.label}</span>
                {isCompleted && !isActive && <CheckCircle className="h-3 w-3 text-emerald-400 ml-auto" />}
              </div>
            )
          })}
        </div>

        {/* Footer Info */}
        <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-700/50">
          <span>{isComplete ? "Ready to import" : hasError ? "Please try again" : "This may take 15-30 seconds"}</span>
          <span>
            Step {Math.min(currentStepIndex + 1, steps.length)} of {steps.length}
          </span>
        </div>
      </CardContent>
    </Card>
  )
}
