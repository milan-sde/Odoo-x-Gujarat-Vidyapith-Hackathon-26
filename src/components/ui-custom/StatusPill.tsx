import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface StatusPillProps {
    status: string;
    variantMap?: Record<string, string>;
    className?: string;
}

const defaultVariants: Record<string, string> = {
    // Vehicles
    'Available': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    'On Trip': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    'In Shop': 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    'Retired': 'bg-muted text-muted-foreground border-border',
    // Drivers
    'On Duty': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    'Suspended': 'bg-destructive/20 text-destructive border-destructive/30',
    'Off Duty': 'bg-muted text-muted-foreground border-border',
    // Trips
    'Draft': 'bg-muted text-muted-foreground border-border',
    'Dispatched': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    'Completed': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    'Cancelled': 'bg-destructive/20 text-destructive border-destructive/30',
};

export const StatusPill: React.FC<StatusPillProps> = ({ status, variantMap, className }) => {
    const variants = { ...defaultVariants, ...variantMap };
    return (
        <Badge className={cn("font-medium", variants[status], className)}>
            {status}
        </Badge>
    );
};
