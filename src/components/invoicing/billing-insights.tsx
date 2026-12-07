
"use client";

import { useMemo } from "react";
import { useBillingInsights, ReadyInsight, AlmostReadyInsight } from "@/hooks/use-billing-insights";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import Image from "next/image";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { useParams } from 'next/navigation';

function InsightCard({
  profile,
  itemCount,
  amount,
  isReady,
  completionPercentage,
  completedCount
}: {
  profile: any;
  itemCount: number;
  amount: number;
  isReady: boolean;
  completionPercentage?: number;
  completedCount?: number
}) {
  const params = useParams();
  const region = params.region || 'de';

  return (
    <Card className="bg-gray-800/50 border-gray-700/60 hover:bg-gray-800/80 transition-all">
      <CardHeader>
        <div className="flex items-center gap-4">
          <Image
            src={profile.logo || "/placeholder-logo.svg"}
            alt={profile.name}
            width={48}
            height={48}
            className="rounded-full object-cover"
          />
          <div>
            <CardTitle className="text-lg text-cyan-400">
              <Link href={`/${region}/history?profile=${profile.id}`}>
                {profile.name}
              </Link>
            </CardTitle>
            <CardDescription className="text-gray-400">
              {profile.clientEmail}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex justify-between items-baseline">
            <span className="text-gray-400">{isReady ? "Billable Items" : "Total Items"}</span>
            <span className="font-semibold text-white">{itemCount}</span>
          </div>
          <div className="flex justify-between items-baseline">
            <span className="text-gray-400">{isReady ? "Total Amount" : "Potential Amount"}</span>
            <span className="font-bold text-2xl text-cyan-400">${amount.toFixed(2)}</span>
          </div>
          {!isReady && completionPercentage !== undefined && (
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-400">Completion</span>
                <span className="text-white">{completionPercentage.toFixed(1)}% ({completedCount}/{itemCount})</span>
              </div>
              <Progress value={completionPercentage} className="h-2" />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function BillingInsights() {
  const { readyForInvoicing, almostReady, loading, totalReadyAmount, totalAlmostReadyAmount } = useBillingInsights();

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
      </div>
    );
  }

  return (
    <Tabs defaultValue="ready" className="w-full">
      <TabsList className="grid w-full grid-cols-2 bg-gray-900/60">
        <TabsTrigger value="ready">Ready to Bill ({readyForInvoicing.length})</TabsTrigger>
        <TabsTrigger value="almost">Almost Ready ({almostReady.length})</TabsTrigger>
      </TabsList>
      <TabsContent value="ready">
        <div className="p-4 bg-gray-800/30 rounded-lg mt-2">
          <h3 className="text-lg font-semibold text-white">
            Total Ready to Bill: <span className="text-cyan-400">${totalReadyAmount.toFixed(2)}</span>
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mt-4">
          {readyForInvoicing.map((item: ReadyInsight) => (
            <InsightCard
              key={item.profile.id}
              profile={item.profile}
              itemCount={item.itemCount}
              amount={item.totalAmount}
              isReady={true}
            />
          ))}
        </div>
      </TabsContent>
      <TabsContent value="almost">
        <div className="p-4 bg-gray-800/30 rounded-lg mt-2">
            <h3 className="text-lg font-semibold text-white">
              Total Almost Ready: <span className="text-cyan-400">${totalAlmostReadyAmount.toFixed(2)}</span>
            </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mt-4">
          {almostReady.map((item: AlmostReadyInsight) => (
            <InsightCard
              key={item.profile.id}
              profile={item.profile}
              itemCount={item.itemCount}
              amount={item.potentialAmount}
              isReady={false}
              completionPercentage={item.completionPercentage}
              completedCount={item.completedCount}
            />
          ))}
        </div>
      </TabsContent>
    </Tabs>
  );
}
