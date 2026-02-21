import { useState, useMemo } from "react";
import { useFleet } from "@/contexts/FleetContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Search, SlidersHorizontal, ArrowUpDown, Group, Wrench, CheckCircle2, Clock } from "lucide-react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { StatusPill } from "@/components/ui-custom/StatusPill";
import { useAuth } from "@/contexts/AuthContext";
import { canAddMaintenance } from "@/lib/role-permissions";
import { Badge } from "@/components/ui/badge";

export default function MaintenancePage() {
  const { maintenanceLogs, addMaintenanceLog, completeMaintenance, vehicles } = useFleet();
  const { user } = useAuth();
  const isManager = canAddMaintenance(user?.role ?? null);

  // Search, filter, sort
  const [search, setSearch] = useState("");
  const [vehicleFilter, setVehicleFilter] = useState<string>("All");
  const [sortKey, setSortKey] = useState<string>("date");
  const [sortAsc, setSortAsc] = useState(false);

  // Dialog
  const [dialogOpen, setDialogOpen] = useState(false);
  const [vehicleId, setVehicleId] = useState("");
  const [type, setType] = useState("");
  const [date, setDate] = useState("");
  const [cost, setCost] = useState<number | "">("");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState("");

  const getVehicle = (id: string) => vehicles.find((v) => v.id === id);
  const getVehicleName = (id: string) => {
    const v = getVehicle(id);
    return v ? `${v.name} (${v.licensePlate})` : id;
  };

  const filtered = useMemo(() => {
    let data = [...maintenanceLogs];

    if (search) {
      const q = search.toLowerCase();
      data = data.filter(
        (m) =>
          getVehicleName(m.vehicleId).toLowerCase().includes(q) ||
          m.type.toLowerCase().includes(q) ||
          (m.notes ?? "").toLowerCase().includes(q)
      );
    }

    if (vehicleFilter !== "All") {
      data = data.filter((m) => m.vehicleId === vehicleFilter);
    }

    data.sort((a, b) => {
      let cmp = 0;
      if (sortKey === "cost") cmp = a.cost - b.cost;
      else if (sortKey === "date") cmp = a.date.localeCompare(b.date);
      else if (sortKey === "type") cmp = a.type.localeCompare(b.type);
      else if (sortKey === "vehicle") cmp = getVehicleName(a.vehicleId).localeCompare(getVehicleName(b.vehicleId));
      return sortAsc ? cmp : -cmp;
    });

    return data;
  }, [maintenanceLogs, search, vehicleFilter, sortKey, sortAsc]);

  const handleSort = (key: string) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else { setSortKey(key); setSortAsc(true); }
  };

  const resetForm = () => {
    setVehicleId(""); setType(""); setDate(""); setCost(""); setNotes(""); setFormError("");
  };

  const handleSave = () => {
    setFormError("");
    if (!vehicleId) { setFormError("Please select a vehicle."); return; }
    if (!type.trim()) { setFormError("Please enter the service type."); return; }
    if (!date) { setFormError("Please select a date."); return; }
    addMaintenanceLog({ vehicleId, type: type.trim(), date, cost: Number(cost) || 0, notes: notes.trim() });
    setDialogOpen(false);
    resetForm();
  };

  const handleComplete = (logId: string) => {
    completeMaintenance(logId);
  };

  const totalCost = filtered.reduce((sum, m) => sum + (m.cost ?? 0), 0);
  const inProgress = filtered.filter((m) => !m.completedAt).length;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h1 className="text-2xl font-bold">Maintenance &amp; Service Logs</h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {filtered.length} log{filtered.length !== 1 ? "s" : ""} ·{" "}
              <span className="text-amber-600 dark:text-amber-400 font-medium">{inProgress} in progress</span>
              {" · "}Total cost:{" "}
              <span className="font-semibold text-foreground">₹{totalCost.toLocaleString()}</span>
            </p>
          </div>
          <RoleGuard allowedRoles={['Fleet Manager']}>
            <Button onClick={() => { resetForm(); setDialogOpen(true); }} className="gap-1.5">
              <Plus className="h-4 w-4" />Create New Service
            </Button>
          </RoleGuard>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search by vehicle, service type, or notes…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm"><Group className="h-4 w-4 mr-1" />Group by</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => { setSortKey("vehicle"); setSortAsc(true); }}>Vehicle</DropdownMenuItem>
                <DropdownMenuItem onClick={() => { setSortKey("type"); setSortAsc(true); }}>Service Type</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm"><SlidersHorizontal className="h-4 w-4 mr-1" />Filter</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => setVehicleFilter("All")}>All Vehicles</DropdownMenuItem>
                {vehicles.map((v) => (
                  <DropdownMenuItem key={v.id} onClick={() => setVehicleFilter(v.id)}>
                    {v.name || v.licensePlate}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm"><ArrowUpDown className="h-4 w-4 mr-1" />Sort by</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {[
                  { key: "date", label: "Date" },
                  { key: "vehicle", label: "Vehicle" },
                  { key: "type", label: "Service Type" },
                  { key: "cost", label: "Cost" },
                ].map(({ key, label }) => (
                  <DropdownMenuItem key={key} onClick={() => handleSort(key)}>
                    {label} {sortKey === key ? (sortAsc ? "↑" : "↓") : ""}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">#</TableHead>
              <TableHead>Vehicle</TableHead>
              <TableHead>Service / Issue</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Cost (₹)</TableHead>
              <TableHead>Notes</TableHead>
              <TableHead>Vehicle Status</TableHead>
              <TableHead>Service Status</TableHead>
              {isManager && <TableHead>Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((log, idx) => {
              const vehicle = getVehicle(log.vehicleId);
              const isDone = Boolean(log.completedAt);
              return (
                <TableRow key={log.id} className={isDone ? "opacity-60" : undefined}>
                  <TableCell className="text-muted-foreground">{idx + 1}</TableCell>
                  <TableCell className="font-medium">{getVehicleName(log.vehicleId)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      <Wrench className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                      {log.type}
                    </div>
                  </TableCell>
                  <TableCell>{log.date}</TableCell>
                  <TableCell className="font-mono">₹{Number(log.cost).toLocaleString()}</TableCell>
                  <TableCell className="text-muted-foreground text-sm max-w-[180px] truncate">
                    {log.notes || <span className="italic">—</span>}
                  </TableCell>
                  <TableCell>
                    {/* Live vehicle status — updates when maintenance is completed */}
                    <StatusPill status={vehicle?.status ?? "In Shop"} />
                  </TableCell>
                  <TableCell>
                    {isDone ? (
                      <Badge variant="outline" className="gap-1 border-green-500/40 text-green-600 dark:text-green-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />Done
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="gap-1 border-amber-500/40 text-amber-600 dark:text-amber-400">
                        <Clock className="h-3.5 w-3.5" />In Progress
                      </Badge>
                    )}
                  </TableCell>
                  {isManager && (
                    <TableCell>
                      {!isDone ? (
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1 h-8 border-green-500/40 text-green-600 dark:text-green-400 hover:bg-green-500/10"
                          onClick={() => handleComplete(log.id)}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Return to Service
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground italic">
                          {log.completedAt ? new Date(log.completedAt).toLocaleDateString() : "Completed"}
                        </span>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              );
            })}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={isManager ? 9 : 8} className="text-center text-muted-foreground py-10">
                  No maintenance logs found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* New Service Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>New Service / Maintenance Log</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Vehicle <span className="text-destructive">*</span></Label>
              <Select value={vehicleId} onValueChange={setVehicleId}>
                <SelectTrigger><SelectValue placeholder="Select vehicle" /></SelectTrigger>
                <SelectContent>
                  {vehicles.filter((v) => v.status !== "Retired").map((v) => (
                    <SelectItem key={v.id} value={v.id}>
                      {v.name || "Unnamed"} — {v.licensePlate}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Service / Issue Type <span className="text-destructive">*</span></Label>
              <Input value={type} placeholder="e.g. Oil Change, Brake Service…" onChange={(e) => setType(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Date <span className="text-destructive">*</span></Label>
                <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Cost (₹)</Label>
                <Input
                  type="number" min="0" placeholder="0" value={cost}
                  onChange={(e) => setCost(e.target.value === "" ? "" : Number(e.target.value))}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea
                placeholder="Any additional details…"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
              />
            </div>
            {formError && <p className="text-sm text-destructive">{formError}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>Save Log</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
