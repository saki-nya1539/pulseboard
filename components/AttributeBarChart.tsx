"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { AttributeBreakdownItem } from "@/types";

export function AttributeBarChart({ data }: { data: AttributeBreakdownItem[] }) {
  if (data.length === 0) {
    return <p className="text-sm text-muted">対象データがありません。</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="#E5E5F0" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#8A8CA6" }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 11, fill: "#8A8CA6" }} axisLine={false} tickLine={false} width={50} />
        <Tooltip formatter={(value: number) => `¥${value.toLocaleString()}`} />
        <Bar dataKey="amount" fill="#14B8A6" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
