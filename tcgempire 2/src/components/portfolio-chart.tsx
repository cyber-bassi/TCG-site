"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatPrice } from "@/lib/utils";

export function PortfolioChart({ data }: { data: { date: string; value: number }[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
          <defs>
            <linearGradient id="pfFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" opacity={0.25} vertical={false} />
          <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
          <YAxis
            tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={80}
            tickFormatter={(v: number) => formatPrice(v)}
            domain={["auto", "auto"]}
          />
          <Tooltip formatter={(v) => [formatPrice(Number(v)), "Portfolio value"]} />
          <Area type="monotone" dataKey="value" stroke="#059669" strokeWidth={2.5} fill="url(#pfFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
