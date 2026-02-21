import { useState } from "react";
import { useFleet } from "@/contexts/FleetContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Plus, Pencil, Trash2, Search, SlidersHorizontal, ArrowUpDown, Group } from "lucide-react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { StatusPill } from "@/components/ui-custom/StatusPill";
import type { Vehicle, VehicleStatus, VehicleType } from "@/types/fleet";

// Status colors managed by StatusPill component

const emptyVehicle: Omit<Vehicle, "id"> = {
  name: "New Vehicle", model: "", licensePlate: "", type: "Truck", maxLoad: "" as any, odometer: "" as any, status: "Available", region: "",
};

export default function VehicleRegistry() {
  const { vehicles, addVehicle, updateVehicle, deleteVehicle } = useFleet();
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Vehicle | null>(null);
  const [form, setForm] = useState<Omit<Vehicle, "id">>(emptyVehicle);
  const [sortKey, setSortKey] = useState<keyof Vehicle>("name");
  const [sortAsc, setSortAsc] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filtered = vehicles
    .filter((v) => {
      const q = search.toLowerCase();
      const matchesSearch = v.name.toLowerCase().includes(q) || v.licensePlate.toLowerCase().includes(q) || v.model.toLowerCase().includes(q);
      const matchesStatus = statusFilter === "all" || v.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      const av = a[sortKey] ?? "";
      const bv = b[sortKey] ?? "";
      return sortAsc ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
    });

  const openAdd = () => { setEditing(null); setForm(emptyVehicle); setDialogOpen(true); };
  const openEdit = (v: Vehicle) => { setEditing(v); setForm({ name: v.name, model: v.model, licensePlate: v.licensePlate, type: v.type, maxLoad: v.maxLoad, odometer: v.odometer, status: v.status, region: v.region }); setDialogOpen(true); };

  const handleSave = () => {
    if (editing) {
      updateVehicle(editing.id, form);
    } else {
      addVehicle(form);
    }
    setDialogOpen(false);
  };

  const handleSort = (key: keyof Vehicle) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else { setSortKey(key); setSortAsc(true); }
  };

  return (
    <div className="space-y-4">
      {/* Header row: Search + controls */}
      <div className="flex flex-col gap-3">
        <h1 className="text-2xl font-bold">Vehicle Registry</h1>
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
                <DropdownMenuItem onClick={() => { setSortKey("type"); setSortAsc(true); }}>Type</DropdownMenuItem>
                <DropdownMenuItem onClick={() => { setSortKey("status"); setSortAsc(true); }}>Status</DropdownMenuItem>
                <DropdownMenuItem onClick={() => { setSortKey("region"); setSortAsc(true); }}>Region</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm"><SlidersHorizontal className="h-4 w-4 mr-1" />Filter</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => setStatusFilter("all")}>All Statuses</DropdownMenuItem>
                {(["Available", "On Trip", "In Shop", "Retired"] as VehicleStatus[]).map((s) => (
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
                  { key: "name" as const, label: "Name" },
                  { key: "licensePlate" as const, label: "Plate" },
                  { key: "type" as const, label: "Type" },
                  { key: "maxLoad" as const, label: "Capacity" },
                  { key: "odometer" as const, label: "Odometer" },
                  { key: "status" as const, label: "Status" },
                ]).map(({ key, label }) => (
                  <DropdownMenuItem key={key} onClick={() => handleSort(key)}>{label} {sortKey === key ? (sortAsc ? "↑" : "↓") : ""}</DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <RoleGuard allowedRoles={['Fleet Manager']}>
          <div className="flex justify-end">
            <Button onClick={openAdd}><Plus className="h-4 w-4 mr-1" />New Vehicle</Button>
          </div>
        </RoleGuard>
      </div>

      {/* Vehicle Table */}
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">NO</TableHead>
              <TableHead>Plate</TableHead>
              <TableHead>Model</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Capacity</TableHead>
              <TableHead>Odometer</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((v, i) => (
              <TableRow key={v.id}>
                <TableCell className="font-medium text-muted-foreground">{i + 1}</TableCell>
                <TableCell className="font-mono">{v.licensePlate}</TableCell>
                <TableCell>{v.model}</TableCell>
                <TableCell>{v.type}</TableCell>
                <TableCell>{v.maxLoad.toLocaleString()} kg</TableCell>
                <TableCell>{v.odometer.toLocaleString()} km</TableCell>
                <TableCell><StatusPill status={v.status} /></TableCell>
                <TableCell>
                  <RoleGuard allowedRoles={['Fleet Manager']}>
                    <div className="flex gap-1">
                      <Button size="icon" variant="ghost" onClick={() => openEdit(v)}><Pencil className="h-4 w-4" /></Button>
                      <Button size="icon" variant="ghost" onClick={() => deleteVehicle(v.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                    </div>
                  </RoleGuard>
                  <RoleGuard allowedRoles={['Dispatcher', 'Safety Officer', 'Financial Analyst']}>
                    <span className="text-xs text-muted-foreground italic">Read Only</span>
                  </RoleGuard>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* New / Edit Vehicle Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Edit Vehicle" : "New Vehicle Registration"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Vehicle Name (e.g., Truck 01):</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>License Plate:</Label>
              <Input value={form.licensePlate} onChange={(e) => setForm({ ...form, licensePlate: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Max Payload:</Label>
              <Input type="number" value={form.maxLoad === 0 && !editing ? "" : form.maxLoad} placeholder="Enter weight in kg" onChange={(e) => setForm({ ...form, maxLoad: e.target.value === "" ? "" as any : Number(e.target.value) })} />
            </div>
            <div className="space-y-2">
              <Label>Initial Odometer:</Label>
              <Input type="number" value={form.odometer === 0 && !editing ? "" : form.odometer} placeholder="Enter km reading" onChange={(e) => setForm({ ...form, odometer: e.target.value === "" ? "" as any : Number(e.target.value) })} />
            </div>
            <div className="space-y-2">
              <Label>Type:</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v as VehicleType })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(["Truck", "Van", "Bike"] as VehicleType[]).map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Model:</Label>
              <Input value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} />
            </div>
            {editing && (
              <div className="space-y-2">
                <Label>Status:</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v as VehicleStatus })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(["Available", "On Trip", "In Shop", "Retired"] as VehicleStatus[]).map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}