import { useState, useMemo } from "react";
import { useFleet } from "@/contexts/FleetContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Plus, Search, SlidersHorizontal, ArrowUpDown, Group } from "lucide-react";

export default function MaintenancePage() {
  const { maintenanceLogs, addMaintenanceLog, vehicles } = useFleet();

  // Search, filter, sort
  const [search, setSearch] = useState("");
  const [vehicleFilter, setVehicleFilter] = useState<string>("All");
  const [sortKey, setSortKey] = useState<string>("date");
  const [sortAsc, setSortAsc] = useState(true);

  // Dialog
  const [dialogOpen, setDialogOpen] = useState(false);
  const [vehicleId, setVehicleId] = useState("");
  const [type, setType] = useState("");
  const [date, setDate] = useState("");
  const [cost, setCost] = useState<number | "">("");
  const [notes, setNotes] = useState("");

  const getVehicleName = (id: string) => vehicles.find((v) => v.id === id)?.name ?? id;

  const filtered = useMemo(() => {
    let data = [...maintenanceLogs];

    if (search) {
      const q = search.toLowerCase();
      data = data.filter(
        (m) =>
          getVehicleName(m.vehicleId).toLowerCase().includes(q) ||
          m.type.toLowerCase().includes(q) ||
          m.notes.toLowerCase().includes(q)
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
    setVehicleId("");
    setType("");
    setDate("");
    setCost("");
    setNotes("");
  };

  const openAdd = () => {
    resetForm();
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!vehicleId || !type || !date) return;
    addMaintenanceLog({ vehicleId, type, date, cost: Number(cost) || 0, notes });
    setDialogOpen(false);
    resetForm();
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-3">
        <h1 className="text-2xl font-bold">Maintenance & Service Logs</h1>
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
                <DropdownMenuItem onClick={() => { setSortKey("vehicle"); setSortAsc(true); }}>Vehicle</DropdownMenuItem>
                <DropdownMenuItem onClick={() => { setSortKey("type"); setSortAsc(true); }}>Issue/Service</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm"><SlidersHorizontal className="h-4 w-4 mr-1" />Filter</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => setVehicleFilter("All")}>All Vehicles</DropdownMenuItem>
                {vehicles.map((v) => (
                  <DropdownMenuItem key={v.id} onClick={() => setVehicleFilter(v.id)}>{v.name}</DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm"><ArrowUpDown className="h-4 w-4 mr-1" />Sort by...</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {([
                  { key: "vehicle", label: "Vehicle" },
                  { key: "type", label: "Issue/Service" },
                  { key: "date", label: "Date" },
                  { key: "cost", label: "Cost" },
                ]).map(({ key, label }) => (
                  <DropdownMenuItem key={key} onClick={() => handleSort(key)}>{label} {sortKey === key ? (sortAsc ? "↑" : "↓") : ""}</DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <div className="flex justify-end">
          <Button onClick={openAdd}><Plus className="h-4 w-4 mr-1" />Create New Service</Button>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">Log ID</TableHead>
              <TableHead>Vehicle</TableHead>
              <TableHead>Issue/Service</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Cost</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((log, idx) => (
              <TableRow key={log.id}>
                <TableCell className="font-medium text-muted-foreground">{idx + 1}</TableCell>
                <TableCell className="font-medium">{getVehicleName(log.vehicleId)}</TableCell>
                <TableCell>{log.type}</TableCell>
                <TableCell>{log.date}</TableCell>
                <TableCell>{Number(log.cost).toLocaleString()}</TableCell>
                <TableCell>
                  <Badge variant="default">New</Badge>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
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
          <DialogHeader><DialogTitle>New Service</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Vehicle Name:</Label>
              <Select value={vehicleId} onValueChange={setVehicleId}>
                <SelectTrigger><SelectValue placeholder="Select vehicle" /></SelectTrigger>
                <SelectContent>
                  {vehicles.filter((v) => v.status !== "Retired").map((v) => (
                    <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Issue/Service:</Label>
              <Input value={type} placeholder="Enter issue or service type" onChange={(e) => setType(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Date:</Label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Cost:</Label>
              <Input type="number" placeholder="Enter cost" value={cost} onChange={(e) => setCost(e.target.value === "" ? "" : Number(e.target.value))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
