import { useState, useMemo } from "react";
import { useFleet } from "@/contexts/FleetContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertTriangle, Plus, Search, SlidersHorizontal, ArrowUpDown, Group } from "lucide-react";
import type { Driver, DriverStatus } from "@/types/fleet";

const statusColor: Record<DriverStatus, string> = {
  "On Duty": "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  "Off Duty": "bg-muted text-muted-foreground border-border",
  Suspended: "bg-destructive/20 text-destructive border-destructive/30",
};

export default function DriversPage() {
  const { drivers, addDriver, updateDriver } = useFleet();

  const [search, setSearch] = useState("");
  const [groupBy, setGroupBy] = useState("none");
  const [filterStatus, setFilterStatus] = useState("all");
  const [sortBy, setSortBy] = useState("name");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<Omit<Driver, "id">>({
    name: "", email: "", phone: "", licenseNumber: "", licenseExpiry: "",
    status: "Off Duty", safetyScore: 80, tripsCompleted: 0, totalTrips: 0, complaints: 0,
  });

  const isExpired = (date: string) => new Date(date) < new Date();

  const filtered = useMemo(() => {
    let data = [...drivers];

    if (search) {
      const q = search.toLowerCase();
      data = data.filter((d) =>
        d.name.toLowerCase().includes(q) ||
        d.licenseNumber.toLowerCase().includes(q) ||
        d.email.toLowerCase().includes(q)
      );
    }

    if (filterStatus !== "all") {
      data = data.filter((d) => d.status === filterStatus);
    }

    data.sort((a, b) => {
      switch (sortBy) {
        case "name": return a.name.localeCompare(b.name);
        case "safetyScore": return b.safetyScore - a.safetyScore;
        case "completionRate": {
          const rA = a.totalTrips > 0 ? a.tripsCompleted / a.totalTrips : 0;
          const rB = b.totalTrips > 0 ? b.tripsCompleted / b.totalTrips : 0;
          return rB - rA;
        }
        case "complaints": return b.complaints - a.complaints;
        default: return 0;
      }
    });

    return data;
  }, [drivers, search, filterStatus, sortBy]);

  const handleSave = () => {
    addDriver(form);
    setDialogOpen(false);
    setForm({
      name: "", email: "", phone: "", licenseNumber: "", licenseExpiry: "",
      status: "Off Duty", safetyScore: 80, tripsCompleted: 0, totalTrips: 0, complaints: 0,
    });
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-3">
        <h1 className="text-2xl font-bold">Driver Performance & Safety Profiles</h1>
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search drivers…"
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1.5">
                <Group className="h-4 w-4" />Group by
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setGroupBy("none")}>None</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setGroupBy("status")}>Status</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1.5">
                <SlidersHorizontal className="h-4 w-4" />Filter
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setFilterStatus("all")}>All</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterStatus("On Duty")}>On Duty</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterStatus("Off Duty")}>Off Duty</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterStatus("Suspended")}>Suspended</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1.5">
                <ArrowUpDown className="h-4 w-4" />Sort by
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setSortBy("name")}>Name</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortBy("safetyScore")}>Safety Score</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortBy("completionRate")}>Completion Rate</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortBy("complaints")}>Complaints</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button onClick={() => setDialogOpen(true)} className="gap-1.5">
            <Plus className="h-4 w-4" />Add Driver
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">NO</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>License #</TableHead>
              <TableHead>Expiry</TableHead>
              <TableHead>Completion Rate</TableHead>
              <TableHead>Safety Score</TableHead>
              <TableHead>Complaints</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((d, idx) => {
              const expired = isExpired(d.licenseExpiry);
              const rate = d.totalTrips > 0 ? Math.round((d.tripsCompleted / d.totalTrips) * 100) : 0;
              return (
                <TableRow key={d.id}>
                  <TableCell className="text-muted-foreground">{idx + 1}</TableCell>
                  <TableCell className="font-medium">{d.name}</TableCell>
                  <TableCell className="font-mono">{d.licenseNumber}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      {d.licenseExpiry}
                      {expired && <AlertTriangle className="h-4 w-4 text-destructive" />}
                    </div>
                  </TableCell>
                  <TableCell>{rate}%</TableCell>
                  <TableCell>{d.safetyScore}%</TableCell>
                  <TableCell>{d.complaints}</TableCell>
                  <TableCell>
                    <Badge className={statusColor[d.status]}>{d.status}</Badge>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Add Driver Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Driver</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>License #</Label>
              <Input value={form.licenseNumber} onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>License Expiry</Label>
              <Input type="date" value={form.licenseExpiry} onChange={(e) => setForm({ ...form, licenseExpiry: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Safety Score</Label>
              <Input type="number" min="0" max="100" value={form.safetyScore} onChange={(e) => setForm({ ...form, safetyScore: Number(e.target.value) })} />
            </div>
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
