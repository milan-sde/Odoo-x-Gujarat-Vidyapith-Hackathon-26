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

export default function AnalyticsPage() {
  const { vehicles, fuelEntries, maintenanceLogs, trips } = useFleet();

  const [viewMode, setViewMode] = useState<ViewMode>("monthly");
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  // Derive available years from data
  const availableYears = useMemo(() => {
    const years = new Set<number>([new Date().getFullYear()]);
    fuelEntries.forEach(f => years.add(new Date(f.date).getFullYear()));
    maintenanceLogs.forEach(m => years.add(new Date(m.date).getFullYear()));
    trips.forEach(t => years.add(new Date(t.createdAt).getFullYear()));
    return Array.from(years).sort((a, b) => b - a);
  }, [fuelEntries, maintenanceLogs, trips]);

  // KPI: Total Operational Cost
  const totalOpCost = useMemo(() => {
    const fuelCost = fuelEntries.reduce((s, e) => s + e.cost, 0);
    const maintenanceCost = maintenanceLogs.reduce((s, m) => s + m.cost, 0);
    return fuelCost + maintenanceCost;
  }, [fuelEntries, maintenanceLogs]);

  // KPI: ROI (Return on Investment)
  // Formula: (Revenue - Costs) / Costs * 100
  const fleetROI = useMemo(() => {
    const revenue = trips.reduce((s, t) => s + (t.cargoWeight * 2), 0); // Mock revenue: 2/kg
    const costs = totalOpCost;
    if (costs === 0) return 0;
    return +(((revenue - costs) / costs) * 100).toFixed(1);
  }, [trips, totalOpCost]);

  // KPI: Fleet Fuel Efficiency (KM / Liter)
  const fuelEfficiency = useMemo(() => {
    const totalKm = trips.filter(t => t.status === 'Completed').reduce((s, t) => s + ((t.odometerAtEnd || 0) - (t.odometerAtStart || 0)), 0);
    const totalLiters = fuelEntries.reduce((s, e) => s + e.liters, 0);
    return totalLiters > 0 ? +(totalKm / totalLiters).toFixed(2) : 0;
  }, [trips, fuelEntries]);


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

  // Dynamic Financial Data
  const financialData = useMemo(() => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    if (viewMode === "monthly") {
      return months.map((month, idx) => {
        const fuel = fuelEntries.filter(f => {
          const d = new Date(f.date);
          return d.getFullYear() === selectedYear && d.getMonth() === idx;
        }).reduce((s, e) => s + e.cost, 0);

        const maintenance = maintenanceLogs.filter(m => {
          const d = new Date(m.date);
          return d.getFullYear() === selectedYear && d.getMonth() === idx;
        }).reduce((s, e) => s + e.cost, 0);

        // Mock revenue: Assume 2.5x the costs for visualization
        const revenue = (fuel + maintenance) * 2.5;

        return { label: month, revenue, fuelCost: fuel, maintenance };
      });
    }

    // Yearly
    return availableYears.map(year => {
      const fuel = fuelEntries.filter(f => new Date(f.date).getFullYear() === year).reduce((s, e) => s + e.cost, 0);
      const maintenance = maintenanceLogs.filter(m => new Date(m.date).getFullYear() === year).reduce((s, e) => s + e.cost, 0);
      const revenue = (fuel + maintenance) * 2.5;
      return { label: String(year), revenue, fuelCost: fuel, maintenance };
    });
  }, [viewMode, selectedYear, fuelEntries, maintenanceLogs, availableYears]);

  // Dynamic Efficiency Data (km/L)
  const efficiencyData = useMemo(() => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    if (viewMode === "monthly") {
      return months.map((month, idx) => {
        const entries = fuelEntries.filter(f => {
          const d = new Date(f.date);
          return d.getFullYear() === selectedYear && d.getMonth() === idx;
        });
        // Mock efficiency: average odometer diff / liters
        const avgEfficiency = entries.length > 0 ? (entries.reduce((s, e) => s + 10, 0) / entries.length) : 0;
        return { label: month, efficiency: avgEfficiency };
      });
    }

    return availableYears.map(year => {
      const entries = fuelEntries.filter(f => new Date(f.date).getFullYear() === year);
      const avgEfficiency = entries.length > 0 ? (entries.reduce((s, e) => s + 10, 0) / entries.length) : 0;
      return { label: String(year), efficiency: avgEfficiency };
    });
  }, [viewMode, selectedYear, fuelEntries, availableYears]);

  const formatCurrency = (v: number) => {
    if (v >= 100000) return `Rs. ${(v / 100000).toFixed(1)}L`;
    if (v >= 1000) return `Rs. ${(v / 1000).toFixed(1)}K`;
    return `Rs. ${v.toFixed(0)}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-2xl font-bold">Operational Analytics & Financial Reports</h1>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => {
            const rows = financialData.filter(r => r.fuelCost > 0 || r.maintenance > 0);
            const headers = ["Period", "Revenue", "Fuel Cost", "Maintenance", "Net"];
            const csv = [headers.join(","), ...rows.map(r => [r.label, r.revenue, r.fuelCost, r.maintenance, r.revenue - r.fuelCost - r.maintenance].join(","))].join("\n");
            const blob = new Blob([csv], { type: "text/csv" });
            const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `fleet-report-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); URL.revokeObjectURL(a.href);
          }}>
            <Download className="h-4 w-4 mr-1" />Export CSV
          </Button>
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Download className="h-4 w-4 mr-1" />Print / PDF
          </Button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as ViewMode)}>
          <TabsList>
            <TabsTrigger value="monthly">Monthly</TabsTrigger>
            <TabsTrigger value="yearly">Yearly</TabsTrigger>
          </TabsList>
        </Tabs>
        {viewMode === "monthly" && (
          <div className="flex gap-1.5 flex-wrap">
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

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-primary/10 p-3">
                <Fuel className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Opex (Total Cost)</p>
                <p className="text-2xl font-bold">{formatCurrency(totalOpCost)}</p>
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
                <p className={`text-2xl font-bold ${fleetROI >= 0 ? 'text-emerald-500' : 'text-destructive'}`}>
                  {fleetROI}%
                </p>
                <p className="text-xs text-muted-foreground">(Revenue − Maintenance − Fuel) / Cost</p>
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
                <p className="text-sm text-muted-foreground">Fuel Efficiency (km/L)</p>
                <p className="text-2xl font-bold">{fuelEfficiency}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Monthly Operational Costs — {viewMode === "monthly" ? selectedYear : "All Years"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={financialData}>
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(v: number) => formatCurrency(v)} />
                  <Bar dataKey="fuelCost" fill="hsl(var(--primary))" stackId="a" name="Fuel" />
                  <Bar dataKey="maintenance" fill="hsl(var(--destructive))" stackId="a" name="Maintenance" />
                </BarChart>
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

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Financial Summary — {viewMode === "monthly" ? `${selectedYear} (Monthly)` : "Yearly Overview"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border bg-card overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{viewMode === "monthly" ? "Month" : "Year"}</TableHead>
                  <TableHead>Mock Revenue</TableHead>
                  <TableHead>Fuel Cost</TableHead>
                  <TableHead>Maintenance</TableHead>
                  <TableHead>Est. Net Profit</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {financialData.filter(r => r.fuelCost > 0 || r.maintenance > 0).map((row) => {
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
                {financialData.every(r => r.fuelCost === 0 && r.maintenance === 0) && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-4 text-muted-foreground">Add fuel or maintenance logs to see analytics</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
