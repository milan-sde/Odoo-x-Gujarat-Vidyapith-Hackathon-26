import { useState, useMemo } from "react";
import { useFleet } from "@/contexts/FleetContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Download, Fuel, TrendingUp, Gauge } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid,
} from "recharts";

type ViewMode = "monthly" | "yearly";

// Mock monthly financial data across 2 years
const allMonthlyFinancials = [
  { month: "Jan", year: 2025, revenue: 1100000, fuelCost: 400000, maintenance: 160000 },
  { month: "Feb", year: 2025, revenue: 1050000, fuelCost: 380000, maintenance: 140000 },
  { month: "Mar", year: 2025, revenue: 1250000, fuelCost: 430000, maintenance: 170000 },
  { month: "Apr", year: 2025, revenue: 1300000, fuelCost: 450000, maintenance: 190000 },
  { month: "May", year: 2025, revenue: 1400000, fuelCost: 470000, maintenance: 150000 },
  { month: "Jun", year: 2025, revenue: 1350000, fuelCost: 460000, maintenance: 200000 },
  { month: "Jul", year: 2025, revenue: 1500000, fuelCost: 500000, maintenance: 220000 },
  { month: "Aug", year: 2025, revenue: 1450000, fuelCost: 490000, maintenance: 180000 },
  { month: "Sep", year: 2025, revenue: 1200000, fuelCost: 420000, maintenance: 180000 },
  { month: "Oct", year: 2025, revenue: 1350000, fuelCost: 480000, maintenance: 150000 },
  { month: "Nov", year: 2025, revenue: 1500000, fuelCost: 510000, maintenance: 200000 },
  { month: "Dec", year: 2025, revenue: 1100000, fuelCost: 390000, maintenance: 350000 },
  { month: "Jan", year: 2026, revenue: 1700000, fuelCost: 600000, maintenance: 200000 },
  { month: "Feb", year: 2026, revenue: 1450000, fuelCost: 550000, maintenance: 180000 },
];

// Mock fuel efficiency trend
const allEfficiencyData = [
  { month: "Jan", year: 2025, efficiency: 10 },
  { month: "Feb", year: 2025, efficiency: 11 },
  { month: "Mar", year: 2025, efficiency: 10.5 },
  { month: "Apr", year: 2025, efficiency: 12 },
  { month: "May", year: 2025, efficiency: 13 },
  { month: "Jun", year: 2025, efficiency: 11.5 },
  { month: "Jul", year: 2025, efficiency: 14 },
  { month: "Aug", year: 2025, efficiency: 13.5 },
  { month: "Sep", year: 2025, efficiency: 12 },
  { month: "Oct", year: 2025, efficiency: 14 },
  { month: "Nov", year: 2025, efficiency: 11 },
  { month: "Dec", year: 2025, efficiency: 15 },
  { month: "Jan", year: 2026, efficiency: 18 },
  { month: "Feb", year: 2026, efficiency: 16 },
];

const availableYears = [2025, 2026];

export default function AnalyticsPage() {
  const { vehicles, fuelEntries, maintenanceLogs, trips } = useFleet();

  const [viewMode, setViewMode] = useState<ViewMode>("monthly");
  const [selectedYear, setSelectedYear] = useState(2026);

  // KPI: Total Fuel Cost
  const totalFuelCost = useMemo(
    () => fuelEntries.reduce((s, e) => s + e.cost, 0),
    [fuelEntries]
  );

  // KPI: Fleet ROI
  const fleetROI = useMemo(() => {
    const completed = trips.filter((t) => t.status === "Completed").length;
    const total = trips.length;
    return total > 0 ? +((completed / total) * 100 - 50).toFixed(1) : 0;
  }, [trips]);

  // KPI: Utilization Rate
  const utilizationRate = useMemo(() => {
    const active = vehicles.filter((v) => v.status === "Available" || v.status === "On Trip").length;
    return vehicles.length > 0 ? Math.round((active / vehicles.length) * 100) : 0;
  }, [vehicles]);

  // Top 5 costliest vehicles
  const top5Costliest = useMemo(() => {
    return vehicles
      .map((v) => {
        const fuel = fuelEntries.filter((f) => f.vehicleId === v.id).reduce((s, e) => s + e.cost, 0);
        const repair = maintenanceLogs.filter((m) => m.vehicleId === v.id).reduce((s, m) => s + m.cost, 0);
        return { name: v.name, plate: v.licensePlate, total: fuel + repair };
      })
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);
  }, [vehicles, fuelEntries, maintenanceLogs]);

  // Filtered data based on view mode
  const financialData = useMemo(() => {
    if (viewMode === "monthly") {
      return allMonthlyFinancials
        .filter((r) => r.year === selectedYear)
        .map((r) => ({ ...r, label: r.month }));
    }
    // Yearly: aggregate per year
    const byYear: Record<number, { revenue: number; fuelCost: number; maintenance: number }> = {};
    for (const r of allMonthlyFinancials) {
      if (!byYear[r.year]) byYear[r.year] = { revenue: 0, fuelCost: 0, maintenance: 0 };
      byYear[r.year].revenue += r.revenue;
      byYear[r.year].fuelCost += r.fuelCost;
      byYear[r.year].maintenance += r.maintenance;
    }
    return Object.entries(byYear).map(([year, d]) => ({
      label: year, year: Number(year), month: year, ...d,
    }));
  }, [viewMode, selectedYear]);

  const efficiencyData = useMemo(() => {
    if (viewMode === "monthly") {
      return allEfficiencyData
        .filter((r) => r.year === selectedYear)
        .map((r) => ({ ...r, label: r.month }));
    }
    const byYear: Record<number, { sum: number; count: number }> = {};
    for (const r of allEfficiencyData) {
      if (!byYear[r.year]) byYear[r.year] = { sum: 0, count: 0 };
      byYear[r.year].sum += r.efficiency;
      byYear[r.year].count += 1;
    }
    return Object.entries(byYear).map(([year, d]) => ({
      label: year, efficiency: +(d.sum / d.count).toFixed(1),
    }));
  }, [viewMode, selectedYear]);

  const formatCurrency = (v: number) => {
    if (v >= 100000) return `Rs. ${(v / 100000).toFixed(1)}L`;
    if (v >= 1000) return `Rs. ${(v / 1000).toFixed(1)}K`;
    return `Rs. ${v}`;
  };

  const mockExport = (type: string) => {
    alert(`Mock ${type} export — this would generate a ${type} file in a real backend`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-2xl font-bold">Operational Analytics & Financial Reports</h1>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => mockExport("CSV")}>
            <Download className="h-4 w-4 mr-1" />Export CSV
          </Button>
          <Button variant="outline" size="sm" onClick={() => mockExport("PDF")}>
            <Download className="h-4 w-4 mr-1" />Export PDF
          </Button>
        </div>
      </div>

      {/* View Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as ViewMode)}>
          <TabsList>
            <TabsTrigger value="monthly">Monthly</TabsTrigger>
            <TabsTrigger value="yearly">Yearly</TabsTrigger>
          </TabsList>
        </Tabs>
        {viewMode === "monthly" && (
          <div className="flex gap-1.5">
            {availableYears.map((y) => (
              <Button
                key={y}
                variant={selectedYear === y ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedYear(y)}
              >
                {y}
              </Button>
            ))}
          </div>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-primary/10 p-3">
                <Fuel className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Fuel Cost</p>
                <p className="text-2xl font-bold">{formatCurrency(totalFuelCost)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-primary/10 p-3">
                <TrendingUp className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Fleet ROI</p>
                <p className="text-2xl font-bold">{fleetROI > 0 ? "+" : ""}{fleetROI}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-primary/10 p-3">
                <Gauge className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Utilization Rate</p>
                <p className="text-2xl font-bold">{utilizationRate}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Fuel Efficiency Trend (km/L) — {viewMode === "monthly" ? selectedYear : "All Years"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={efficiencyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="efficiency" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 4 }} name="km/L" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Top 5 Costliest Vehicles</CardTitle></CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={top5Costliest}>
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(v: number) => formatCurrency(v)} />
                  <Bar dataKey="total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Total Cost" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Financial Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Financial Summary — {viewMode === "monthly" ? `${selectedYear} (Monthly)` : "Yearly Overview"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{viewMode === "monthly" ? "Month" : "Year"}</TableHead>
                  <TableHead>Revenue</TableHead>
                  <TableHead>Fuel Cost</TableHead>
                  <TableHead>Maintenance</TableHead>
                  <TableHead>Net Profit</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {financialData.map((row) => {
                  const netProfit = row.revenue - row.fuelCost - row.maintenance;
                  return (
                    <TableRow key={row.label}>
                      <TableCell className="font-medium">{row.label}</TableCell>
                      <TableCell>{formatCurrency(row.revenue)}</TableCell>
                      <TableCell>{formatCurrency(row.fuelCost)}</TableCell>
                      <TableCell>{formatCurrency(row.maintenance)}</TableCell>
                      <TableCell className={netProfit >= 0 ? "text-emerald-500 font-semibold" : "text-destructive font-semibold"}>
                        {formatCurrency(netProfit)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
