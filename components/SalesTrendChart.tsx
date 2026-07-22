"use client";

import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { MonthlySalesPoint } from "@/types";

export function SalesTrendChart({ data }: { data: MonthlySalesPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="#E5E5F0" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#8A8CA6" }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 12, fill: "#8A8CA6" }} axisLine={false} tickLine={false} width={60} />
        <Tooltip formatter={(value: number) => `¥${value.toLocaleString()}`} />
        <Line type="monotone" dataKey="amount" stroke="#7C5CFC" strokeWidth={3} dot={{ r: 4 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}
