import { useState, useMemo } from "react";
import { useFleet } from "@/contexts/FleetContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Plus, Search, SlidersHorizontal, ArrowUpDown, Group, Fuel, Wrench, DollarSign } from "lucide-react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { StatusPill } from "@/components/ui-custom/StatusPill";
import type { ExpenseStatus } from "@/types/fleet";

// Status colors managed by StatusPill component

export default function ExpensesPage() {
  const { expenses, addExpense, trips, drivers, vehicles, maintenanceLogs, fuelEntries, addFuelEntry } = useFleet();

  // Search, filter, sort
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [sortKey, setSortKey] = useState<string>("tripId");
  const [sortAsc, setSortAsc] = useState(true);

  // Expense dialog
  const [dialogOpen, setDialogOpen] = useState(false);
  const [tripId, setTripId] = useState("");
  const [driverId, setDriverId] = useState("");
  const [fuelExpense, setFuelExpense] = useState<number | "">("");
  const [miscExpense, setMiscExpense] = useState<number | "">("");

  // Fuel log dialog
  const [fuelDialogOpen, setFuelDialogOpen] = useState(false);
  const [fuelVehicleId, setFuelVehicleId] = useState("");
  const [liters, setLiters] = useState<number | "">("");
  const [fuelCost, setFuelCost] = useState<number | "">("");
  const [fuelDate, setFuelDate] = useState("");
  const [fuelOdometer, setFuelOdometer] = useState<number | "">("");

  const getDriverName = (id: string) => drivers.find((d) => d.id === id)?.name ?? id;
  const getVehicleName = (id: string) => {
    const v = vehicles.find((v) => v.id === id);
    return v ? `${v.name} (${v.licensePlate})` : id;
  };

  // Per-vehicle cost summary: fuel entries + maintenance logs
  const vehicleCostSummary = useMemo(() => {
    const summary: Record<string, { vehicleId: string; fuelCost: number; repairCost: number }> = {};

    for (const f of fuelEntries) {
      if (!summary[f.vehicleId]) summary[f.vehicleId] = { vehicleId: f.vehicleId, fuelCost: 0, repairCost: 0 };
      summary[f.vehicleId].fuelCost += f.cost;
    }

    for (const m of maintenanceLogs) {
      if (!summary[m.vehicleId]) summary[m.vehicleId] = { vehicleId: m.vehicleId, fuelCost: 0, repairCost: 0 };
      summary[m.vehicleId].repairCost += m.cost;
    }

    return Object.values(summary).sort((a, b) => (b.fuelCost + b.repairCost) - (a.fuelCost + a.repairCost));
  }, [fuelEntries, maintenanceLogs]);

  const filtered = useMemo(() => {
    let data = [...expenses];

    if (search) {
      const q = search.toLowerCase();
      data = data.filter(
        (e) =>
          e.tripId.toLowerCase().includes(q) ||
          getDriverName(e.driverId).toLowerCase().includes(q)
      );
    }

    if (statusFilter !== "All") {
      data = data.filter((e) => e.status === statusFilter);
    }

    data.sort((a, b) => {
      let cmp = 0;
      if (sortKey === "tripId") cmp = a.tripId.localeCompare(b.tripId);
      else if (sortKey === "driver") cmp = getDriverName(a.driverId).localeCompare(getDriverName(b.driverId));
      else if (sortKey === "distance") cmp = a.distance - b.distance;
      else if (sortKey === "fuelExpense") cmp = a.fuelExpense - b.fuelExpense;
      else if (sortKey === "miscExpense") cmp = a.miscExpense - b.miscExpense;
      else if (sortKey === "status") cmp = a.status.localeCompare(b.status);
      return sortAsc ? cmp : -cmp;
    });

    return data;
  }, [expenses, search, statusFilter, sortKey, sortAsc]);

  const handleSort = (key: string) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else { setSortKey(key); setSortAsc(true); }
  };

  const resetForm = () => {
    setTripId("");
    setDriverId("");
    setFuelExpense("");
    setMiscExpense("");
  };

  const openAdd = () => {
    resetForm();
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!tripId || !driverId) return;
    const trip = trips.find((t) => t.id === tripId);
    addExpense({
      tripId,
      driverId,
      vehicleId: trip?.vehicleId ?? "",
      distance: 0,
      fuelExpense: Number(fuelExpense) || 0,
      miscExpense: Number(miscExpense) || 0,
      status: "Pending",
    });
    setDialogOpen(false);
    resetForm();
  };

  const handleFuelSave = () => {
    if (!fuelVehicleId || !liters || !fuelCost || !fuelDate || fuelOdometer === "") return;
    addFuelEntry({
      vehicleId: fuelVehicleId,
      liters: Number(liters),
      cost: Number(fuelCost),
      date: fuelDate,
      odometer: Number(fuelOdometer),
    });
    setFuelDialogOpen(false);
    setFuelVehicleId(""); setLiters(""); setFuelCost(""); setFuelDate(""); setFuelOdometer("");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3">
        <h1 className="text-2xl font-bold">Expense & Fuel Logging</h1>
        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input className="pl-9" placeholder="Search bar ....." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="flex gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm"><Group className="h-4 w-4 mr-1" />Group by</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => { setSortKey("driver"); setSortAsc(true); }}>Driver</DropdownMenuItem>
                <DropdownMenuItem onClick={() => { setSortKey("status"); setSortAsc(true); }}>Status</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm"><SlidersHorizontal className="h-4 w-4 mr-1" />Filter</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => setStatusFilter("All")}>All Status</DropdownMenuItem>
                {(["Pending", "Approved", "Done"] as ExpenseStatus[]).map((s) => (
                  <DropdownMenuItem key={s} onClick={() => setStatusFilter(s)}>{s}</DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm"><ArrowUpDown className="h-4 w-4 mr-1" />Sort by...</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {([
                  { key: "tripId", label: "Trip ID" },
                  { key: "driver", label: "Driver" },
                  { key: "distance", label: "Distance" },
                  { key: "fuelExpense", label: "Fuel Expense" },
                  { key: "miscExpense", label: "Misc. Expense" },
                  { key: "status", label: "Status" },
                ]).map(({ key, label }) => (
                  <DropdownMenuItem key={key} onClick={() => handleSort(key)}>{label} {sortKey === key ? (sortAsc ? "↑" : "↓") : ""}</DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <RoleGuard allowedRoles={['Financial Analyst']}>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => { setFuelVehicleId(""); setLiters(""); setFuelCost(""); setFuelDate(""); setFuelOdometer(""); setFuelDialogOpen(true); }}>
              <Fuel className="h-4 w-4 mr-1" />Add Fuel Log
            </Button>
            <Button onClick={openAdd}><Plus className="h-4 w-4 mr-1" />Add an Expense</Button>
          </div>
        </RoleGuard>
      </div>

      {/* Fuel Log Table (Liters, Cost, Date per vehicle) */}
      <div className="space-y-2">
        <h2 className="text-lg font-semibold">Fuel Logs (Liters, Cost, Date)</h2>
        <div className="rounded-lg border bg-card overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">NO</TableHead>
                <TableHead>Vehicle</TableHead>
                <TableHead>Liters</TableHead>
                <TableHead>Cost</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Odometer</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {fuelEntries.slice().sort((a, b) => b.date.localeCompare(a.date)).map((f, idx) => (
                <TableRow key={f.id}>
                  <TableCell className="font-medium text-muted-foreground">{idx + 1}</TableCell>
                  <TableCell>{getVehicleName(f.vehicleId)}</TableCell>
                  <TableCell>{f.liters}</TableCell>
                  <TableCell>{f.cost.toLocaleString()}</TableCell>
                  <TableCell>{f.date}</TableCell>
                  <TableCell>{f.odometer?.toLocaleString() ?? "—"}</TableCell>
                </TableRow>
              ))}
              {fuelEntries.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-6">No fuel logs yet. Add a fuel log to track liters, cost, and date per vehicle.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Expense Table */}
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">NO</TableHead>
              <TableHead>Trip ID</TableHead>
              <TableHead>Driver</TableHead>
              <TableHead>Distance</TableHead>
              <TableHead>Fuel Expense</TableHead>
              <TableHead>Misc. Expen</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((exp, idx) => (
              <TableRow key={exp.id}>
                <TableCell className="font-medium text-muted-foreground">{idx + 1}</TableCell>
                <TableCell className="font-medium">{exp.tripId}</TableCell>
                <TableCell>{getDriverName(exp.driverId)}</TableCell>
                <TableCell>{exp.distance.toLocaleString()} km</TableCell>
                <TableCell>{exp.fuelExpense.toLocaleString()}</TableCell>
                <TableCell>{exp.miscExpense.toLocaleString()}</TableCell>
                <TableCell>
                  <StatusPill status={exp.status} variantMap={{
                    'Pending': 'bg-yellow-500/15 text-yellow-700 dark:text-yellow-400 border-yellow-500/30',
                    'Approved': 'bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30',
                    'Done': 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30'
                  }} />
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                  No expenses found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Per-Vehicle Cost Summary — Total Operational Cost (Fuel + Maintenance) per Vehicle ID */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Total Operational Cost per Vehicle (Fuel + Maintenance)</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {vehicleCostSummary.map((entry) => {
            const total = entry.fuelCost + entry.repairCost;
            return (
              <Card key={entry.vehicleId}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">{getVehicleName(entry.vehicleId)}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-1.5 text-muted-foreground"><Fuel className="h-3.5 w-3.5" />Fuel Costs</span>
                    <span className="font-medium">{entry.fuelCost.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-1.5 text-muted-foreground"><Wrench className="h-3.5 w-3.5" />Repair Costs</span>
                    <span className="font-medium">{entry.repairCost.toLocaleString()}</span>
                  </div>
                  <div className="border-t pt-2 flex items-center justify-between text-sm font-semibold">
                    <span className="flex items-center gap-1.5"><DollarSign className="h-3.5 w-3.5" />Total Cost</span>
                    <span>{total.toLocaleString()}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* New Expense Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>New Expense</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Trip ID:</Label>
              <Select value={tripId} onValueChange={(val) => {
                setTripId(val);
                const trip = trips.find((t) => t.id === val);
                if (trip) setDriverId(trip.driverId);
              }}>
                <SelectTrigger><SelectValue placeholder="Select trip" /></SelectTrigger>
                <SelectContent>
                  {trips.map((t) => (
                    <SelectItem key={t.id} value={t.id}>{t.id} — {t.origin} → {t.destination}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Driver:</Label>
              <Select value={driverId} onValueChange={setDriverId}>
                <SelectTrigger><SelectValue placeholder="Select driver" /></SelectTrigger>
                <SelectContent>
                  {drivers.map((d) => (
                    <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Fuel Cost:</Label>
              <Input type="number" placeholder="Enter fuel cost" value={fuelExpense} onChange={(e) => setFuelExpense(e.target.value === "" ? "" : Number(e.target.value))} />
            </div>
            <div className="space-y-2">
              <Label>Misc Expense:</Label>
              <Input type="number" placeholder="Enter misc expense" value={miscExpense} onChange={(e) => setMiscExpense(e.target.value === "" ? "" : Number(e.target.value))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* New Fuel Log Dialog — Record Liters, Cost, Date */}
      <Dialog open={fuelDialogOpen} onOpenChange={setFuelDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>New Fuel Log</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Vehicle:</Label>
              <Select value={fuelVehicleId} onValueChange={setFuelVehicleId}>
                <SelectTrigger><SelectValue placeholder="Select vehicle" /></SelectTrigger>
                <SelectContent>
                  {vehicles.map((v) => (
                    <SelectItem key={v.id} value={v.id}>{getVehicleName(v.id)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Liters:</Label>
              <Input type="number" min={0} step={0.1} placeholder="Liters" value={liters} onChange={(e) => setLiters(e.target.value === "" ? "" : Number(e.target.value))} />
            </div>
            <div className="space-y-2">
              <Label>Cost:</Label>
              <Input type="number" min={0} placeholder="Cost" value={fuelCost} onChange={(e) => setFuelCost(e.target.value === "" ? "" : Number(e.target.value))} />
            </div>
            <div className="space-y-2">
              <Label>Date:</Label>
              <Input type="date" value={fuelDate} onChange={(e) => setFuelDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Odometer (km):</Label>
              <Input type="number" min={0} placeholder="Odometer reading" value={fuelOdometer} onChange={(e) => setFuelOdometer(e.target.value === "" ? "" : Number(e.target.value))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFuelDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleFuelSave}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
