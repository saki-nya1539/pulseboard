"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from "recharts";
import { LtvByApplication } from "@/types";

const COLORS = ["#7C5CFC", "#9B81FD", "#B9A6FE", "#D6CCFF"];

export function LtvBarChart({ data }: { data: LtvByApplication[] }) {
  if (data.length === 0) {
    return <p className="text-sm text-muted">対象データがありません。</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} layout="vertical" margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
        <CartesianGrid stroke="#E5E5F0" horizontal={false} />
        <XAxis type="number" tick={{ fontSize: 11, fill: "#8A8CA6" }} axisLine={false} tickLine={false} />
        <YAxis
          type="category"
          dataKey="applicationName"
          tick={{ fontSize: 11, fill: "#4A4B66" }}
          axisLine={false}
          tickLine={false}
          width={140}
        />
        <Tooltip formatter={(value: number) => `¥${value.toLocaleString()} / 人`} />
        <Bar dataKey="avgLtv" radius={[0, 6, 6, 0]}>
          {data.map((entry, index) => (
            <Cell key={entry.applicationId} fill={COLORS[index % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
