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
import { Plus, Search, SlidersHorizontal, ArrowUpDown, AlertCircle } from "lucide-react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { StatusPill } from "@/components/ui-custom/StatusPill";
import type { Trip, TripStatus } from "@/types/fleet";

// Status colors managed by StatusPill component

type SortKey = "origin" | "destination" | "status" | "cargoWeight";

export default function TripDispatcher() {
  const { trips, createTripAndDispatch, updateTrip, dispatchTrip, completeTrip, vehicles, drivers } = useFleet();

  // Search, filter, sort
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [sortKey, setSortKey] = useState<SortKey>("origin");
  const [sortAsc, setSortAsc] = useState(true);

  // Dialog state
  const [dialogOpen, setDialogOpen] = useState(false);

  // Form state
  const [vehicleId, setVehicleId] = useState("");
  const [driverId, setDriverId] = useState("");
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [cargoWeight, setCargoWeight] = useState<number | "">("");
  const [estimatedFuelCost, setEstimatedFuelCost] = useState<number | "">("");
  const [error, setError] = useState("");

  const availableVehicles = (vehicles || []).filter((v) => v.status === "Available");
  const availableDrivers = (drivers || []).filter(
    (d) => d.status !== "Suspended" && new Date(d.licenseExpiry) >= new Date()
  );

  const selectedVehicle = vehicles.find((v) => v.id === vehicleId);

  const getVehicleName = (id: string) => {
    const v = vehicles.find((v) => v.id === id);
    return v ? `${v.type} - ${v.name}` : id;
  };
  const getDriverName = (id: string) => drivers.find((d) => d.id === id)?.name ?? id;

  const filtered = useMemo(() => {
    let data = [...trips];

    if (search) {
      const q = search.toLowerCase();
      data = data.filter(
        (t) =>
          t.origin.toLowerCase().includes(q) ||
          t.destination.toLowerCase().includes(q) ||
          getVehicleName(t.vehicleId).toLowerCase().includes(q) ||
          getDriverName(t.driverId).toLowerCase().includes(q)
      );
    }

    if (statusFilter !== "All") {
      data = data.filter((t) => t.status === statusFilter);
    }

    data.sort((a, b) => {
      let cmp = 0;
      if (sortKey === "cargoWeight") {
        cmp = a.cargoWeight - b.cargoWeight;
      } else {
        cmp = (a[sortKey] ?? "").localeCompare(b[sortKey] ?? "");
      }
      return sortAsc ? cmp : -cmp;
    });

    return data;
  }, [trips, search, statusFilter, sortKey, sortAsc]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else { setSortKey(key); setSortAsc(true); }
  };

  const resetForm = () => {
    setVehicleId("");
    setDriverId("");
    setOrigin("");
    setDestination("");
    setCargoWeight("");
    setEstimatedFuelCost("");
    setError("");
  };

  const openAdd = () => {
    resetForm();
    setDialogOpen(true);
  };

  const handleCreate = async () => {
    setError("");
    if (!vehicleId || !driverId || !origin || !destination) {
      setError("All fields are required");
      return;
    }
    const weight = Number(cargoWeight) || 0;
    if (selectedVehicle && weight > selectedVehicle.maxLoad) {
      setError(`Cargo weight exceeds vehicle capacity of ${selectedVehicle.maxLoad} kg`);
      return;
    }
    const ok = await createTripAndDispatch({
      vehicleId,
      driverId,
      origin,
      destination,
      cargoWeight: weight,
      estimatedFuelCost: Number(estimatedFuelCost) || 0,
      status: "Draft",
      createdAt: new Date().toISOString(),
    });
    if (ok) {
      setDialogOpen(false);
      resetForm();
    }
  };

  const advanceStatus = (trip: Trip) => {
    if (trip.status === "Draft") {
      dispatchTrip(trip.id);
    } else if (trip.status === "Dispatched") {
      const odo = prompt("Enter final odometer reading (km):");
      if (odo) {
        completeTrip(trip.id, Number(odo));
      }
    }
  };

  return (
    <div className="space-y-4">
      {/* Header with search and controls */}
      <div className="flex flex-col gap-3">
        <h1 className="text-2xl font-bold">Trip Dispatcher & Management</h1>
        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search bar ....."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm"><SlidersHorizontal className="h-4 w-4 mr-1" />Filter</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => setStatusFilter("All")}>All Statuses</DropdownMenuItem>
                {(["Draft", "Dispatched", "Completed", "Cancelled"] as TripStatus[]).map((s) => (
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
                  { key: "origin" as const, label: "Origin" },
                  { key: "destination" as const, label: "Destination" },
                  { key: "status" as const, label: "Status" },
                  { key: "cargoWeight" as const, label: "Cargo Weight" },
                ]).map(({ key, label }) => (
                  <DropdownMenuItem key={key} onClick={() => handleSort(key)}>{label} {sortKey === key ? (sortAsc ? "↑" : "↓") : ""}</DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <RoleGuard allowedRoles={['Dispatcher']}>
          <div className="flex justify-end">
            <Button onClick={openAdd}><Plus className="h-4 w-4 mr-1" />New Trip</Button>
          </div>
        </RoleGuard>
      </div>

      {/* Trips Table */}
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">NO</TableHead>
              <TableHead>Trip Fleet Type</TableHead>
              <TableHead>Origin</TableHead>
              <TableHead>Destination</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((trip, idx) => (
              <TableRow key={trip.id}>
                <TableCell className="font-medium text-muted-foreground">{idx + 1}</TableCell>
                <TableCell className="font-medium">{getVehicleName(trip.vehicleId)}</TableCell>
                <TableCell>{trip.origin}</TableCell>
                <TableCell>{trip.destination}</TableCell>
                <TableCell><StatusPill status={trip.status} /></TableCell>
                <TableCell>
                  <RoleGuard allowedRoles={['Dispatcher', 'Fleet Manager']}>
                    <div className="flex gap-1">
                      {(trip.status === "Draft" || trip.status === "Dispatched") && (
                        <Button size="sm" variant="outline" onClick={() => advanceStatus(trip)}>
                          {trip.status === "Draft" ? "Dispatch" : "Complete"}
                        </Button>
                      )}
                      {trip.status === "Draft" && (
                        <Button size="sm" variant="ghost" onClick={() => updateTrip(trip.id, { status: "Cancelled" })}>
                          Cancel
                        </Button>
                      )}
                    </div>
                  </RoleGuard>
                  <RoleGuard allowedRoles={['Safety Officer', 'Financial Analyst']}>
                    <span className="text-xs text-muted-foreground italic">Read Only</span>
                  </RoleGuard>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                  No trips found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* New Trip Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>New Trip</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Select Vehicle:</Label>
              <Select value={vehicleId} onValueChange={setVehicleId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a vehicle" />
                </SelectTrigger>
                <SelectContent>
                  {availableVehicles.map((v) => (
                    <SelectItem key={v.id} value={v.id}>
                      {v.type} - {v.name} ({v.maxLoad} kg)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Cargo Weight (Kg):</Label>
              <Input
                type="number"
                placeholder="Enter cargo weight"
                value={cargoWeight}
                onChange={(e) => setCargoWeight(e.target.value === "" ? "" : Number(e.target.value))}
              />
              {selectedVehicle && Number(cargoWeight) > selectedVehicle.maxLoad && (
                <p className="text-sm text-destructive flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />Exceeds capacity of {selectedVehicle.maxLoad} kg
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Select Driver:</Label>
              <Select value={driverId} onValueChange={setDriverId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a driver" />
                </SelectTrigger>
                <SelectContent>
                  {availableDrivers.map((d) => (
                    <SelectItem key={d.id} value={d.id}>{d.name || "Unnamed Driver"}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Origin Address:</Label>
              <Input value={origin} placeholder="Enter origin address" onChange={(e) => setOrigin(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Destination:</Label>
              <Input value={destination} placeholder="Enter destination" onChange={(e) => setDestination(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Estimated Fuel Cost:</Label>
              <Input
                type="number"
                placeholder="Enter estimated fuel cost"
                value={estimatedFuelCost}
                onChange={(e) => setEstimatedFuelCost(e.target.value === "" ? "" : Number(e.target.value))}
              />
            </div>
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate}>Confirm & Dispatch Trip</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
