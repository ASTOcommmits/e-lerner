import { useAuth } from "@/hooks/use-auth";
import { StudentDashboard } from "@/components/dashboard/student-dashboard";
import { TeacherDashboard } from "@/components/dashboard/teacher-dashboard";
import { AdminDashboard } from "@/components/dashboard/admin-dashboard";
import { ParentDashboard } from "@/components/dashboard/parent-dashboard";
import { Sidebar } from "@/components/ui/sidebar";
import { Header } from "@/components/dashboard/header";
import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";

export default function HomePage() {
  const { user, isLoading } = useAuth();
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);

    return () => {
      window.removeEventListener("resize", checkMobile);
    };
  }, []);

  const toggleMobileMenu = () => {
    setShowMobileMenu(!showMobileMenu);
  };

  const renderDashboard = () => {
    if (!user) return null;

    switch (user.role) {
      case "teacher":
        return <TeacherDashboard />;
      case "student":
        return <StudentDashboard />;
      case "admin":
        return <AdminDashboard />;
      case "parent":
        return <ParentDashboard />;
      default:
        return <div>Unknown role</div>;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#F5F7FA]">
        <Loader2 className="h-8 w-8 animate-spin text-[#1976D2]" />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#F5F7FA]">
      <Header toggleMobileMenu={toggleMobileMenu} />

      <div className="flex flex-1">
        <Sidebar
          isMobile={isMobile}
          showMobileMenu={showMobileMenu}
          setShowMobileMenu={setShowMobileMenu}
        />

        <main className="flex-1 p-4 md:p-6 overflow-y-auto">
          {renderDashboard()}
        </main>
      </div>
    </div>
  );
}
