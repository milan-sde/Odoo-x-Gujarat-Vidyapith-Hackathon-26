import { useAuth } from "@/contexts/AuthContext";
import { ROLE_LABELS, type AppRole } from "@/types/auth";
import { NavLink } from "@/components/NavLink";
import { useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Truck, MapPin, Wrench, Fuel, Users, BarChart3, LogOut,
} from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar,
} from "@/components/ui/sidebar";
import { ROLE_ROUTES } from "@/lib/role-permissions";


const allNavItems = [
  { title: "Command Center", url: "/dashboard", icon: LayoutDashboard },
  { title: "Vehicle Registry", url: "/vehicles", icon: Truck },
  { title: "Trip Dispatcher", url: "/trips", icon: MapPin },
  { title: "Maintenance", url: "/maintenance", icon: Wrench },
  { title: "Expenses & Fuel", url: "/expenses", icon: Fuel },
  { title: "Drivers", url: "/drivers", icon: Users },
  { title: "Analytics", url: "/analytics", icon: BarChart3 },
];

export function AppSidebar() {
  const { user, signOut } = useAuth();
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const navigate = useNavigate();

  const role = user?.role;
  const allowedRoutes = role ? ROLE_ROUTES[role] : [];
  const navItems = allNavItems.filter((item) => allowedRoutes.includes(item.url));

  const handleLogout = async () => {
    await signOut();
    navigate("/login");
  };

  return (
    <Sidebar collapsible="icon">
      <div className="flex items-center gap-2 px-4 py-5 border-b border-sidebar-border">
        <Truck className="h-7 w-7 text-sidebar-primary shrink-0" />
        {!collapsed && (
          <span className="text-lg font-bold text-sidebar-primary-foreground tracking-tight">
            FleetFlow
          </span>
        )}
      </div>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton
                    asChild
                    isActive={location.pathname === item.url}
                    tooltip={item.title}
                  >
                    <NavLink
                      to={item.url}
                      end
                      activeClassName="bg-sidebar-accent text-sidebar-accent-foreground"
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <div className="mt-auto border-t border-sidebar-border p-3">
        {!collapsed && user && (
          <div className="mb-2 px-1">
            <p className="text-xs text-sidebar-foreground truncate">{user.name}</p>
            <p className="text-xs text-sidebar-foreground/60 truncate">
              {user.role ? ROLE_LABELS[user.role] : "No role"}
            </p>
          </div>
        )}
        <SidebarMenuButton onClick={handleLogout} tooltip="Logout">
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </SidebarMenuButton>
      </div>
    </Sidebar>
  );
}
