import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import {
  HomeIcon,
  BellIcon,
  BookOpenIcon,
  BookIcon,
  CalendarIcon,
  PlusIcon,
  UsersIcon,
  LogOutIcon,
  X,
  Menu,
  FileCheck2,
  GraduationCap
} from "lucide-react";

interface SidebarProps {
  isMobile: boolean;
  showMobileMenu: boolean;
  setShowMobileMenu: (show: boolean) => void;
}

export function Sidebar({ isMobile, showMobileMenu, setShowMobileMenu }: SidebarProps) {
  const { user, logoutMutation } = useAuth();
  const [location] = useLocation();

  const isActive = (path: string) => {
    return location === path;
  };

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const closeMobileMenu = () => {
    if (isMobile) {
      setShowMobileMenu(false);
    }
  };

  // Close mobile menu on route change
  useEffect(() => {
    closeMobileMenu();
  }, [location]);

  // Base styles common for all links
  const linkBaseClass = "flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all duration-200 group";
  // Active link styles
  const activeLinkClass = "text-sidebar-primary-foreground bg-sidebar-primary shadow-sm font-medium";
  // Inactive link styles
  const inactiveLinkClass = "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground";

  const sidebarClass = cn(
    "bg-sidebar-background w-64 min-h-screen shadow-xl z-20 flex flex-col border-r border-sidebar-border",
    isMobile ? "fixed transition-transform duration-300 ease-in-out" : "sticky top-0 h-screen"
  );

  const mobileTransformClass = isMobile && !showMobileMenu ? "-translate-x-full" : "translate-x-0";

  const links = [
    {
      path: "/",
      label: "Dashboard",
      icon: <HomeIcon className="h-5 w-5" />,
      roles: ["student", "teacher", "admin", "parent"],
    },
    {
      path: "/tests",
      label: "Weekly Tests",
      icon: <FileCheck2 className="h-5 w-5" />,
      roles: ["student", "teacher", "admin", "parent"],
    },
    {
      path: "/announcements",
      label: "Announcements",
      icon: <BellIcon className="h-5 w-5" />,
      roles: ["student", "teacher", "admin", "parent"],
    },
    {
      path: "/assignments",
      label: "Assignments",
      icon: <BookOpenIcon className="h-5 w-5" />,
      roles: ["student", "teacher", "admin"],
    },
    {
      path: "/materials",
      label: "Study Materials",
      icon: <BookIcon className="h-5 w-5" />,
      roles: ["student", "teacher", "admin"],
    },
    {
      path: "/schedule",
      label: "Schedule",
      icon: <CalendarIcon className="h-5 w-5" />,
      roles: ["student", "teacher", "admin"],
    },
    {
      path: "/create",
      label: "Create Content",
      icon: <PlusIcon className="h-5 w-5" />,
      roles: ["teacher", "admin"],
    },
    {
      path: "/users",
      label: "User Management",
      icon: <UsersIcon className="h-5 w-5" />,
      roles: ["admin"],
    },
  ];

  return (
    <div className={cn(sidebarClass, mobileTransformClass)}>
      <div className="p-6 border-b border-sidebar-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <GraduationCap className="h-8 w-8 text-sidebar-primary" />
          <span className="text-xl font-bold font-['Inter'] text-sidebar-foreground tracking-tight">E-Learner</span>
        </div>
        {isMobile && (
          <button
            onClick={closeMobileMenu}
            className="md:hidden p-1 rounded-md hover:bg-sidebar-accent text-sidebar-foreground"
          >
            <X className="h-6 w-6" />
          </button>
        )}
      </div>

      <nav className="p-4 flex-1 overflow-y-auto">
        <div className="mb-2 px-4 text-xs font-semibold text-sidebar-foreground/40 uppercase tracking-wider">
          Menu
        </div>
        <ul className="space-y-1">
          {links
            .filter((link) => user && link.roles.includes(user.role))
            .map((link) => (
              <li key={link.path}>
                <Link href={link.path}>
                  <a
                    className={cn(
                      linkBaseClass,
                      isActive(link.path) ? activeLinkClass : inactiveLinkClass
                    )}
                    onClick={closeMobileMenu}
                  >
                    {link.icon}
                    <span>{link.label}</span>
                  </a>
                </Link>
              </li>
            ))}

          <li className="pt-4 mt-4 border-t border-sidebar-border">
            <button
              onClick={handleLogout}
              className={cn(linkBaseClass, inactiveLinkClass, "w-full")}
              disabled={logoutMutation.isPending}
            >
              <LogOutIcon className="h-5 w-5" />
              <span>{logoutMutation.isPending ? "Logging out..." : "Logout"}</span>
            </button>
          </li>
        </ul>
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center p-2 rounded-lg bg-sidebar-accent/50">
          <div className="h-8 w-8 rounded-full bg-sidebar-primary flex items-center justify-center text-sidebar-primary-foreground font-bold mr-3">
            {user?.name?.charAt(0) || "U"}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-medium text-sidebar-foreground truncate">{user?.name}</p>
            <p className="text-xs text-sidebar-foreground/60 capitalize truncate">{user?.role}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function MobileMenuButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="md:hidden p-2 rounded-md text-sidebar-foreground hover:bg-sidebar-accent"
    >
      <Menu className="h-6 w-6" />
    </button>
  );
}
