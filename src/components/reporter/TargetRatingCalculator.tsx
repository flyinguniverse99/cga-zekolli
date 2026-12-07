"use client"

import { useState, useMemo, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Target, TrendingUp, TrendingDown, ChevronsDown } from "lucide-react"
import { Tabs, TabsList, TabsContent, TabsTrigger } from "@/components/ui/tabs"
import { Checkbox } from "@/components/ui/checkbox"
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts"
import type { GoogleProfileMetrics } from "@/hooks/use-google-profiles"

const RATING_COLORS = ["#ef4444", "#f97316", "#f59e0b", "#84cc16", "#22c55e"]

interface TargetRatingCalculatorProps {
  profile: GoogleProfileMetrics | null
}

export function TargetRatingCalculator({ profile: initialProfile }: TargetRatingCalculatorProps) {
  const [profile, setProfile] = useState<GoogleProfileMetrics | null>(initialProfile)
  const [targetRatingStr, setTargetRatingStr] = useState("4.5")
  const [maxRemovalsStr, setMaxRemovalsStr] = useState("10")
  
  const targetRating = useMemo(() => parseFloat(targetRatingStr) || 0, [targetRatingStr])
  const maxRemovals = useMemo(() => parseInt(maxRemovalsStr, 10) || 0, [maxRemovalsStr])

  const [calculationMode, setCalculationMode] = useState<"targetRating" | "maxRemovals">("targetRating")
  const [negativeMode, setNegativeMode] = useState<"aggressive" | "balanced">("aggressive")
  const [excludedRatings, setExcludedRatings] = useState<number[]>([])

  useEffect(() => {
    setProfile(initialProfile)
  }, [initialProfile])

  const calculatedData = useMemo(() => {
    if (!profile || profile.rating === undefined || !profile.reviewBreakdown) return null

    const ratingDistribution = [
      profile.reviewBreakdown["1_star"] || 0,
      profile.reviewBreakdown["2_star"] || 0,
      profile.reviewBreakdown["3_star"] || 0,
      profile.reviewBreakdown["4_star"] || 0,
      profile.reviewBreakdown["5_star"] || 0,
    ]
    const currentTotalScore = profile.rating * profile.reviewCount
    const ratingsToConsider = [1, 2, 3].filter((star) => !excludedRatings.includes(star))

    // --- Positive Scenario (Add 5-star reviews) ---
    let additionalReviews = 0, newTotalReviewsPositive = profile.reviewCount, newRatingPositive = profile.rating
    let tempTotalScore = currentTotalScore
    if (targetRating > profile.rating) {
      while (newRatingPositive < targetRating && additionalReviews < 1000) {
        additionalReviews++; newTotalReviewsPositive++; tempTotalScore += 5
        newRatingPositive = tempTotalScore / newTotalReviewsPositive
      }
    }
    const positiveResult = {
      needed: additionalReviews,
      newTotal: newTotalReviewsPositive,
      newRating: newRatingPositive,
      chartData: [...ratingDistribution.slice(0, 4), ratingDistribution[4] + additionalReviews].map((count, i) => ({ name: `${i + 1} Sterne`, count })),
    }

    // --- Negative Scenario (Target Rating Mode) ---
    let aggressiveScore = currentTotalScore, aggressiveCount = profile.reviewCount, aggressiveRating = profile.rating
    const aggressiveRemoved: { [key: number]: number } = { 1: 0, 2: 0, 3: 0 }
    if (aggressiveRating < targetRating) {
      for (const star of ratingsToConsider) {
        for (let i = 0; i < ratingDistribution[star - 1]; i++) {
          if (aggressiveCount <= 1 || aggressiveRating >= targetRating) break
          aggressiveScore -= star; aggressiveCount--; aggressiveRemoved[star]++
          aggressiveRating = aggressiveScore / aggressiveCount
        }
        if (aggressiveRating >= targetRating) break
      }
    }
    const aggressiveResult = {
      removed: aggressiveRemoved,
      totalRemoved: Object.values(aggressiveRemoved).reduce((sum, count) => sum + count, 0),
      newTotal: aggressiveCount, newRating: aggressiveRating > 0 ? aggressiveRating : 0,
      chartData: ratingDistribution.map((c, i) => ({ name: `${i + 1} Sterne`, count: c - (aggressiveRemoved[i + 1] || 0) })),
      isPossible: aggressiveRating >= targetRating,
    }

    // --- Max Removals Scenario ---
    let maxRemovalsScore = currentTotalScore, maxRemovalsCount = profile.reviewCount
    const maxRemovalsRemoved: { [key: number]: number } = { 1: 0, 2: 0, 3: 0 }
    let removals = 0
    if (maxRemovals > 0) {
        for (const star of ratingsToConsider) {
            for (let i = 0; i < ratingDistribution[star - 1]; i++) {
            if (removals >= maxRemovals || maxRemovalsCount <= 1) break
            maxRemovalsScore -= star; maxRemovalsCount--; maxRemovalsRemoved[star]++
            removals++
            }
            if (removals >= maxRemovals) break
        }
    }
    const finalMaxRemovalsRating = maxRemovalsCount > 0 ? maxRemovalsScore / maxRemovalsCount : 0
    const maxRemovalsResult = {
      removed: maxRemovalsRemoved,
      totalRemoved: removals,
      newTotal: maxRemovalsCount,
      newRating: finalMaxRemovalsRating,
      chartData: ratingDistribution.map((c, i) => ({ name: `${i + 1} Sterne`, count: c - (maxRemovalsRemoved[i + 1] || 0) })),
    }

    return { positive: positiveResult, aggressive: aggressiveResult, maxRemovals: maxRemovalsResult }
  }, [profile, targetRating, maxRemovals, excludedRatings])

  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardHeader>
        <CardTitle className="text-cyan-400 flex items-center gap-2"><Target /> Bewertungsziel-Rechner</CardTitle>
        <CardDescription className="text-gray-400">Berechnen Sie, was nötig ist, um eine Zielbewertung zu erreichen.</CardDescription>
      </CardHeader>
      <CardContent>
        {!profile ? (
          <div className="text-center text-gray-400 py-10">
            <p>Rufen Sie ein Profil im Abschnitt "Schnellaktionen" ab, um den Rechner zu verwenden.</p>
          </div>
        ) : (
          <div className="space-y-6">
            <Tabs defaultValue={calculationMode} onValueChange={(value) => setCalculationMode(value as "targetRating" | "maxRemovals")} className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="targetRating"><TrendingUp className="mr-2 h-4 w-4" />Zielbewertung</TabsTrigger>
                <TabsTrigger value="maxRemovals"><ChevronsDown className="mr-2 h-4 w-4" />Maximale Entfernungen</TabsTrigger>
              </TabsList>
              
              <TabsContent value="targetRating" className="space-y-4">
                <div className="flex items-center gap-2">
                  <label htmlFor="target-rating" className="text-white font-medium">Zielbewertung:</label>
                  <Input id="target-rating" type="number" min="1" max="5" step="0.1" value={targetRatingStr} onChange={(e) => setTargetRatingStr(e.target.value)} className="w-24 bg-gray-900 border-gray-600 text-white focus:ring-cyan-500" />
                </div>
                
                <div className="p-4 bg-gray-700/50 rounded-lg">
                  <h3 className="font-bold text-lg text-white flex items-center gap-2"><TrendingUp className="text-green-400" /> Positives Szenario</h3>
                  <p>Um <strong className="text-cyan-400">{targetRating}</strong> Sterne zu erreichen, benötigen Sie ~ <strong className="text-green-400">{calculatedData?.positive.needed}</strong> weitere 5-Sterne-Bewertungen.</p>
                  <p>Neue Bewertung: <strong className="text-cyan-400">{calculatedData?.positive.newRating.toFixed(2)}</strong> Sterne bei <strong className="text-cyan-400">{calculatedData?.positive.newTotal}</strong> Gesamtbewertungen.</p>
                </div>

                <div className="p-4 bg-gray-700/50 rounded-lg">
                  <h3 className="font-bold text-lg text-white flex items-center gap-2"><TrendingDown className="text-red-400" /> Negatives Szenario</h3>
                  {calculatedData?.aggressive.isPossible ? (
                    <>
                      <p>Um <strong className="text-cyan-400">{targetRating}</strong> Sterne zu erreichen, müssen Sie ~ <strong className="text-red-400">{calculatedData?.aggressive.totalRemoved}</strong> Bewertungen entfernen:</p>
                      <ul className="text-sm list-disc list-inside pl-2">
                        {Object.entries(calculatedData.aggressive.removed).filter(([, count]) => count > 0).map(([star, count]) => (
                          <li key={star}><strong className="text-red-400">{count as number}</strong> x {star}-Sterne-Bewertung(en)</li>
                        ))}
                      </ul>
                      <p>Neue Bewertung: <strong className="text-cyan-400">{calculatedData?.aggressive.newRating.toFixed(2)}</strong> Sterne bei <strong className="text-cyan-400">{calculatedData?.aggressive.newTotal}</strong> Gesamtbewertungen.</p>
                    </>
                  ) : (
                    <p className="text-yellow-400">Mit den aktuellen Einstellungen ist es nicht möglich, die Zielbewertung zu erreichen.</p>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="maxRemovals" className="space-y-4">
                <div className="flex items-center gap-2">
                  <label htmlFor="max-removals" className="text-white font-medium">Maximale Entfernungen:</label>
                  <Input id="max-removals" type="number" min="0" value={maxRemovalsStr} onChange={(e) => setMaxRemovalsStr(e.target.value)} className="w-24 bg-gray-900 border-gray-600 text-white focus:ring-cyan-500" />
                </div>
                
                <div className="p-4 bg-gray-700/50 rounded-lg">
                  <h3 className="font-bold text-lg text-white flex items-center gap-2"><TrendingDown className="text-red-400" /> Ergebnis</h3>
                  <p>Nach dem Entfernen von bis zu <strong className="text-red-400">{calculatedData?.maxRemovals.totalRemoved}</strong> Bewertungen:</p>
                  <ul className="text-sm list-disc list-inside pl-2">
                      {Object.entries(calculatedData?.maxRemovals.removed || {}).filter(([, count]) => count > 0).map(([star, count]) => (
                        <li key={star}><strong className="text-red-400">{count as number}</strong> x {star}-Sterne-Bewertung(en)</li>
                      ))}
                  </ul>
                  <p className="font-bold border-t border-gray-600 pt-2 mt-2">
                    Neue Bewertung: <strong className="text-cyan-400">{calculatedData?.maxRemovals.newRating.toFixed(2)}</strong> Sterne
                  </p>
                  <p>
                    Gesamtbewertungen: <strong className="text-cyan-400">{calculatedData?.maxRemovals.newTotal}</strong>
                  </p>
                </div>
              </TabsContent>
            </Tabs>
            
            <div className="pt-4 space-y-4">
              <div className="flex items-center gap-4">
                <label className="text-white text-sm font-medium">Folgende Bewertungen ausschließen:</label>
                <div className="flex items-center gap-4">
                  {[1, 2, 3].map((star) => (
                    <div key={star} className="flex items-center gap-1.5">
                      <Checkbox id={`exclude-${star}`} checked={excludedRatings.includes(star)} onCheckedChange={(checked) => setExcludedRatings(prev => checked ? [...prev, star] : prev.filter(r => r !== star))} className="border-gray-500 data-[state=checked]:bg-cyan-500" />
                      <label htmlFor={`exclude-${star}`} className="text-sm text-gray-300">{star} Stern</label>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-center font-semibold mb-2 text-white text-sm">Neue Verteilung</h4>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={calculationMode === 'targetRating' ? calculatedData?.aggressive.chartData : calculatedData?.maxRemovals.chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} />
                    <YAxis stroke="#9ca3af" fontSize={12} />
                    <Tooltip contentStyle={{ backgroundColor: "#374151", borderColor: "#4b5563", color: "#e5e7eb" }} />
                    <Bar dataKey="count">
                      {(calculationMode === 'targetRating' ? calculatedData?.aggressive.chartData : calculatedData?.maxRemovals.chartData)?.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={RATING_COLORS[index]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
