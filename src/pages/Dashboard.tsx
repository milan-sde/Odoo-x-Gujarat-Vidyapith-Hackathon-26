import { useFleet } from "@/contexts/FleetContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Truck, AlertTriangle, Package, Plus, Search, Filter, ArrowUpDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useMemo } from "react";
import type { VehicleType, VehicleStatus } from "@/types/fleet";

export default function Dashboard() {
  const { vehicles, drivers, trips } = useFleet();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [regionFilter, setRegionFilter] = useState<string>("All");
  const [sortBy, setSortBy] = useState<string>("newest");

  const filtered = vehicles.filter((v) => {
    if (typeFilter !== "All" && v.type !== typeFilter) return false;
    if (statusFilter !== "All" && v.status !== statusFilter) return false;
    if (regionFilter !== "All" && (v.region || "") !== regionFilter) return false;
    return true;
  });

  const regions = useMemo(() => {
    const set = new Set(vehicles.map((v) => v.region || "").filter(Boolean));
    return Array.from(set).sort();
  }, [vehicles]);

  const activeFleet = filtered.filter((v) => v.status === "On Trip").length;
  const maintenanceAlerts = filtered.filter((v) => v.status === "In Shop").length;
  const pendingCargo = trips.filter((t) => t.status === "Draft").length;
  const totalActiveFleet = filtered.filter((v) => v.status !== "Retired").length;
  const utilizationRate = totalActiveFleet > 0
    ? Math.round((activeFleet / totalActiveFleet) * 100)
    : 0;

  const filteredTrips = useMemo(() => {
    let result = [...trips];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((t) => {
        const vehicle = vehicles.find((v) => v.id === t.vehicleId);
        const driver = drivers.find((d) => d.id === t.driverId);
        return (
          t.origin.toLowerCase().includes(q) ||
          t.destination.toLowerCase().includes(q) ||
          vehicle?.name.toLowerCase().includes(q) ||
          driver?.name.toLowerCase().includes(q) ||
          t.status.toLowerCase().includes(q)
        );
      });
    }
    if (sortBy === "newest") {
      result.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    } else if (sortBy === "oldest") {
      result.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    } else if (sortBy === "status") {
      result.sort((a, b) => a.status.localeCompare(b.status));
    }
    return result;
  }, [trips, search, sortBy, vehicles, drivers]);

  const getDriverName = (driverId: string) => drivers.find((d) => d.id === driverId)?.name ?? "—";
  const getVehicleName = (vehicleId: string) => {
    const v = vehicles.find((x) => x.id === vehicleId);
    return v ? `${v.name} (${v.licensePlate})` : "—";
  };

  const statusColor = (s: string) => {
    switch (s) {
      case "Completed": return "default";
      case "Cancelled": return "destructive";
      case "Dispatched": return "secondary";
      default: return "outline";
    }
  };

  return (
    <div className="space-y-6">
      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search trips, vehicles, drivers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[120px]">
              <Filter className="h-3.5 w-3.5 mr-1.5" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Types</SelectItem>
              {(["Truck", "Van", "Bike"] as VehicleType[]).map((t) => (
                <SelectItem key={t} value={t}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[130px]">
              <Filter className="h-3.5 w-3.5 mr-1.5" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Status</SelectItem>
              {(["Available", "On Trip", "In Shop", "Retired"] as VehicleStatus[]).map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {regions.length > 0 && (
            <Select value={regionFilter} onValueChange={setRegionFilter}>
              <SelectTrigger className="w-[120px]">
                <Filter className="h-3.5 w-3.5 mr-1.5" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Regions</SelectItem>
                {regions.map((r) => (
                  <SelectItem key={r} value={r}>{r}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-[120px]">
              <ArrowUpDown className="h-3.5 w-3.5 mr-1.5" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="oldest">Oldest</SelectItem>
              <SelectItem value="status">Status</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Quick Action Buttons */}
      <div className="flex gap-3">
        <Button onClick={() => navigate("/trips")}>
          <Plus className="h-4 w-4 mr-1.5" /> New Trip
        </Button>
        <Button variant="outline" onClick={() => navigate("/vehicles")}>
          <Plus className="h-4 w-4 mr-1.5" /> New Vehicle
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard icon={Truck} label="Active Fleet" value={activeFleet} />
        <KpiCard icon={AlertTriangle} label="Maintenance Alerts" value={maintenanceAlerts} />
        <KpiCard icon={Package} label="Pending Cargo" value={pendingCargo} />
      </div>

      {/* Trips Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Trips Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">Trip</TableHead>
                <TableHead>Vehicle</TableHead>
                <TableHead>Driver</TableHead>
                <TableHead>Origin</TableHead>
                <TableHead>Destination</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTrips.map((trip, idx) => (
                <TableRow key={trip.id}>
                  <TableCell className="font-medium">{idx + 1}</TableCell>
                  <TableCell>{getVehicleName(trip.vehicleId)}</TableCell>
                  <TableCell>{getDriverName(trip.driverId)}</TableCell>
                  <TableCell>{trip.origin}</TableCell>
                  <TableCell>{trip.destination}</TableCell>
                  <TableCell className="text-right">
                    <Badge variant={statusColor(trip.status)}>{trip.status}</Badge>
                  </TableCell>
                </TableRow>
              ))}
              {filteredTrips.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                    No trips found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function KpiCard({ icon: Icon, label, value, subtext }: { icon: any; label: string; value: string | number; subtext?: string }) {
  return (
    <Card>
      <CardContent className="p-5 flex items-center gap-4">
        <div className="p-3 rounded-lg bg-muted text-primary">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold">{value}</p>
          {subtext && <p className="text-xs text-muted-foreground">{subtext}</p>}
        </div>
      </CardContent>
    </Card>
  );
}
