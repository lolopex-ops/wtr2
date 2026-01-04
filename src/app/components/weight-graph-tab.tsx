import { useMemo } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from "date-fns";

interface WeightEntry {
  id: string;
  weight: number;
  date: Date;
  bmi: number;
}

interface WeightGraphTabProps {
  entries: WeightEntry[];
  height: number;
  view: "weekly" | "monthly" | "chart";
}

const getBMICategory = (bmi: number) => {
  if (bmi <= 18.5) return "underweight";
  if (bmi <= 24.9) return "normal";
  if (bmi <= 29.9) return "overweight";
  return "obese";
};

const getBMIColor = (bmi: number) => {
  const category = getBMICategory(bmi);
  switch (category) {
    case "underweight": return "#93c5fd"; // blue-300
    case "normal": return "#86efac"; // green-300
    case "overweight": return "#fde047"; // yellow-300
    case "obese": return "#fca5a5"; // red-300
  }
};

const getBMIBoundaryWeight = (bmi: number, heightInches: number) => {
  return (bmi * heightInches * heightInches) / 703;
};

export function WeightGraphTab({ entries, height, view }: WeightGraphTabProps) {
  const chartData = useMemo(() => {
    if (entries.length === 0) return [];

    const sorted = [...entries].sort((a, b) => a.date.getTime() - b.date.getTime());

    if (view === "weekly") {
      // Group by week
      const weekMap = new Map<string, WeightEntry[]>();
      sorted.forEach(entry => {
        const weekStart = startOfWeek(entry.date);
        const weekKey = format(weekStart, "yyyy-MM-dd");
        if (!weekMap.has(weekKey)) {
          weekMap.set(weekKey, []);
        }
        weekMap.get(weekKey)!.push(entry);
      });

      return Array.from(weekMap.entries()).map(([weekKey, weekEntries]) => {
        const avgWeight = weekEntries.reduce((sum, e) => sum + e.weight, 0) / weekEntries.length;
        const avgBMI = weekEntries.reduce((sum, e) => sum + e.bmi, 0) / weekEntries.length;
        return {
          date: format(new Date(weekKey), "MM/dd/yyyy"),
          weight: avgWeight,
          bmi: avgBMI,
          entries: weekEntries,
        };
      });
    } else if (view === "monthly") {
      // Group by month
      const monthMap = new Map<string, WeightEntry[]>();
      sorted.forEach(entry => {
        const monthStart = startOfMonth(entry.date);
        const monthKey = format(monthStart, "yyyy-MM");
        if (!monthMap.has(monthKey)) {
          monthMap.set(monthKey, []);
        }
        monthMap.get(monthKey)!.push(entry);
      });

      return Array.from(monthMap.entries()).map(([monthKey, monthEntries]) => {
        const avgWeight = monthEntries.reduce((sum, e) => sum + e.weight, 0) / monthEntries.length;
        const avgBMI = monthEntries.reduce((sum, e) => sum + e.bmi, 0) / monthEntries.length;
        const monthStart = startOfMonth(new Date(monthKey + "-01"));
        const monthEnd = endOfMonth(monthStart);
        return {
          date: `${format(monthStart, "MM/dd/yyyy")} - ${format(monthEnd, "MM/dd/yyyy")}`,
          weight: avgWeight,
          bmi: avgBMI,
          entries: monthEntries,
        };
      });
    } else {
      // Chart view - show all entries
      return sorted.map(entry => ({
        date: format(entry.date, "MM/dd/yyyy"),
        time: format(entry.date, "hh:mm a"),
        weight: entry.weight,
        bmi: entry.bmi,
        entries: [entry],
      }));
    }
  }, [entries, view]);

  if (entries.length === 0) {
    return (
      <div className="h-[400px] flex items-center justify-center text-muted-foreground">
        No data yet. Add your first weight entry to see your progress!
      </div>
    );
  }

  const bmiLines = [
    { bmi: 18.5, label: "Underweight/Normal", color: "#93c5fd" },
    { bmi: 24.9, label: "Normal/Overweight", color: "#86efac" },
    { bmi: 29.9, label: "Overweight/Obese", color: "#fde047" },
  ];

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border rounded-lg shadow-lg">
          <p className="font-medium">{data.date}</p>
          {data.time && <p className="text-sm text-muted-foreground">{data.time}</p>}
          <p className="text-sm">Weight: {data.weight.toFixed(1)} lbs</p>
          <p className="text-sm">BMI: {data.bmi.toFixed(1)}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-4">
      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
          {/* BMI category background zones */}
          <defs>
            <linearGradient id="bmiGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fca5a5" stopOpacity={0.2} />
              <stop offset="33%" stopColor="#fde047" stopOpacity={0.2} />
              <stop offset="66%" stopColor="#86efac" stopOpacity={0.2} />
              <stop offset="100%" stopColor="#93c5fd" stopOpacity={0.2} />
            </linearGradient>
          </defs>

          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="date"
            label={{ value: "Date", position: "insideBottom", offset: -10 }}
          />
          <YAxis
            label={{ value: "Weight (lbs)", angle: -90, position: "insideLeft" }}
            domain={[0, "auto"]}
          />
          <Tooltip content={<CustomTooltip />} />

          {/* BMI boundary lines */}
          {bmiLines.map(({ bmi, label }) => {
            const weight = getBMIBoundaryWeight(bmi, height);
            return (
              <ReferenceLine
                key={bmi}
                y={weight}
                stroke="#94a3b8"
                strokeDasharray="3 3"
                label={{ value: `BMI ${bmi}`, fill: "#64748b", fontSize: 12 }}
              />
            );
          })}

          <Line
            type="monotone"
            dataKey="weight"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={(props: any) => {
              const { cx, cy, payload } = props;
              const color = getBMIColor(payload.bmi);
              return (
                <circle
                  cx={cx}
                  cy={cy}
                  r={5}
                  fill={color}
                  stroke="#fff"
                  strokeWidth={2}
                />
              );
            }}
          />
        </LineChart>
      </ResponsiveContainer>

      {/* BMI Legend */}
      <div className="flex flex-wrap gap-4 justify-center text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full" style={{ backgroundColor: "#93c5fd" }}></div>
          <span>Underweight (BMI ≤ 18.5)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full" style={{ backgroundColor: "#86efac" }}></div>
          <span>Normal (BMI 18.6-24.9)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full" style={{ backgroundColor: "#fde047" }}></div>
          <span>Overweight (BMI 25-29.9)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full" style={{ backgroundColor: "#fca5a5" }}></div>
          <span>Obese (BMI ≥ 30)</span>
        </div>
      </div>
    </div>
  );
}
