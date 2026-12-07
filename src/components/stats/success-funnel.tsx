"use client"

import { FunnelChart, Funnel, Tooltip, LabelList, ResponsiveContainer, Cell } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

interface SuccessFunnelProps {
    data: { name: string; value: number }[];
}

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042', '#0088FE', '#00C49F'];

const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const { name, value } = payload[0].payload;
      return (
        <div className="p-2 bg-slate-800 border border-slate-700 rounded-md shadow-lg">
          <p className="text-slate-300">{`${name}: ${value}`}</p>
        </div>
      );
    }
  
    return null;
  };

export function SuccessFunnel({ data }: SuccessFunnelProps) {
    return (
        <Card className="bg-slate-800/30 border-slate-700/50">
            <CardHeader>
                <CardTitle className="text-slate-100">Success Funnel</CardTitle>
                <CardDescription className="text-slate-400">High-level overview of the review removal process.</CardDescription>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                    <FunnelChart>
                        <Tooltip content={<CustomTooltip />} />
                        <Funnel
                            dataKey="value"
                            data={data}
                            isAnimationActive
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                            <LabelList position="right" fill="#ffffff" stroke="none" dataKey="name" />
                        </Funnel>
                    </FunnelChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    );
}
