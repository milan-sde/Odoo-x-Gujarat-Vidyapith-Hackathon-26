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
import { AlertTriangle, Plus, Search, SlidersHorizontal, ArrowUpDown, Group, Lock, ChevronDown, UserCheck, UserX, ShieldAlert } from "lucide-react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { StatusPill } from "@/components/ui-custom/StatusPill";
import { useAuth } from "@/contexts/AuthContext";
import { canSuspendDriver, canEditDriverCompliance } from "@/lib/role-permissions";
import type { Driver, DriverStatus } from "@/types/fleet";

export default function DriversPage() {
  const { drivers, addDriver, updateDriver } = useFleet();
  const { user } = useAuth();

  const [search, setSearch] = useState("");
  const [groupBy, setGroupBy] = useState("none");
  const [filterStatus, setFilterStatus] = useState("all");
  const [sortBy, setSortBy] = useState("name");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<Omit<Driver, "id">>({
    name: "", email: "", phone: "", licenseNumber: "", licenseExpiry: "",
    status: "On Duty", safetyScore: 80, tripsCompleted: 0, totalTrips: 0, complaints: 0,
  });

  const isExpired = (date: string) => new Date(date) < new Date();

  // Who can change status?
  const canChangeStatus = canSuspendDriver(user?.role ?? null) || canEditDriverCompliance(user?.role ?? null);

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
      status: "On Duty", safetyScore: 80, tripsCompleted: 0, totalTrips: 0, complaints: 0,
    });
  };

  const handleStatusChange = (driverId: string, newStatus: DriverStatus) => {
    updateDriver(driverId, { status: newStatus });
  };

  // Status options with icons and styles
  const statusOptions: { value: DriverStatus; label: string; icon: React.ReactNode; className: string }[] = [
    { value: "On Duty", label: "On Duty", icon: <UserCheck className="h-4 w-4 text-green-500" />, className: "text-green-600 dark:text-green-400" },
    { value: "Off Duty", label: "Off Duty", icon: <UserX className="h-4 w-4 text-yellow-500" />, className: "text-yellow-600 dark:text-yellow-400" },
    { value: "Suspended", label: "Suspend", icon: <ShieldAlert className="h-4 w-4 text-red-500" />, className: "text-red-600 dark:text-red-400" },
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-3">
        <h1 className="text-2xl font-bold">Driver Performance &amp; Safety Profiles</h1>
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

          <RoleGuard allowedRoles={['Safety Officer', 'Fleet Manager']}>
            <Button onClick={() => setDialogOpen(true)} className="gap-1.5">
              <Plus className="h-4 w-4" />Add Driver
            </Button>
          </RoleGuard>
        </div>
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 flex items-start gap-2">
          <Lock className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="text-sm">
            <span className="font-medium">Safety Lock:</span> If a driver&apos;s license is expired, the system automatically removes them from the Dispatcher assignment list. They cannot be assigned to new trips until the license is renewed.
          </div>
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
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((d, idx) => {
              const expired = isExpired(d.licenseExpiry);
              const rate = d.totalTrips > 0 ? Math.round((d.tripsCompleted / d.totalTrips) * 100) : 0;
              return (
                <TableRow key={d.id}>
                  <TableCell className="text-muted-foreground">{idx + 1}</TableCell>
                  <TableCell className="font-medium">{d.name || "Unnamed Driver"}</TableCell>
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
                    <StatusPill status={d.status} />
                  </TableCell>
                  <TableCell>
                    {canChangeStatus ? (
                      /* Fleet Manager & Safety Officer: dropdown to change status */
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" size="sm" className="gap-1 h-8 px-2">
                            Change Status <ChevronDown className="h-3 w-3" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {statusOptions
                            .filter((opt) => opt.value !== d.status) // hide current status
                            .map((opt) => (
                              <DropdownMenuItem
                                key={opt.value}
                                onClick={() => handleStatusChange(d.id, opt.value)}
                                className={`gap-2 ${opt.className}`}
                              >
                                {opt.icon}
                                Set {opt.label}
                              </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    ) : (
                      /* Dispatcher & Financial Analyst: read-only */
                      <span className="text-xs text-muted-foreground italic">Read Only</span>
                    )}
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
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v: DriverStatus) => setForm({ ...form, status: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="On Duty">On Duty</SelectItem>
                  <SelectItem value="Off Duty">Off Duty</SelectItem>
                  <SelectItem value="Suspended">Suspended</SelectItem>
                </SelectContent>
              </Select>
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
