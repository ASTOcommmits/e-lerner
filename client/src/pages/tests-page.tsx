import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Header } from "@/components/dashboard/header";
import { Sidebar } from "@/components/ui/sidebar";
import { ContentCard } from "@/components/ui/dashboard-card";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { WeeklyTest, TestSubmission } from "@shared/schema";
import { format } from "date-fns";
import { FileCheck2, Search, Filter, Plus, ChevronRight, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export default function TestsPage() {
    const { user } = useAuth();
    const [, navigate] = useLocation();
    const [showMobileMenu, setShowMobileMenu] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const queryClient = useQueryClient();

    // Check if we're on mobile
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

    // Toggle mobile menu
    const toggleMobileMenu = () => {
        setShowMobileMenu(!showMobileMenu);
    };

    // Fetch tests
    const { data: tests, isLoading } = useQuery<WeeklyTest[]>({
        queryKey: ["/api/tests"],
    });

    // Fetch student progress to see which tests are taken
    // Only for students
    const { data: studentProgress } = useQuery<TestSubmission[]>({
        queryKey: [`/api/student/${user?.id}/progress`],
        enabled: user?.role === "student",
    });

    // Publish results mutation
    const publishMutation = useMutation({
        mutationFn: async (id: number) => {
            const response = await fetch(`/api/tests/${id}/publish`, {
                method: 'POST',
            });
            if (!response.ok) {
                throw new Error('Failed to publish results');
            }
            return response.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/tests"] });
            toast.success('Results published successfully');
        },
        onError: () => {
            toast.error('Failed to publish results');
        },
    });

    const handlePublish = (id: number) => {
        if (window.confirm('Are you sure you want to publish results for this test?')) {
            publishMutation.mutate(id);
        }
    };

    // Filter tests
    const filteredTests = tests
        ? tests
            .filter((test: WeeklyTest) =>
                test.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                test.subject.toLowerCase().includes(searchTerm.toLowerCase())
            )
            .sort((a: WeeklyTest, b: WeeklyTest) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        : [];

    const isTestTaken = (testId: number) => {
        if (!studentProgress) return false;
        return studentProgress.some((p: TestSubmission) => p.testId === testId);
    };

    const getTestScore = (testId: number) => {
        if (!studentProgress) return null;
        const progress = studentProgress.find((p: TestSubmission) => p.testId === testId);
        return progress ? progress.score : null;
    };

    const getTestTotalScore = (testId: number) => {
        if (!studentProgress) return null;
        const progress = studentProgress.find((p: TestSubmission) => p.testId === testId);
        return progress ? progress.totalScore : null;
    };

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
                    <div className="mb-6">
                        <h1 className="text-2xl md:text-3xl font-bold text-[#2C3E50] font-['Inter']">
                            Weekly Tests
                        </h1>
                        <p className="text-[#2C3E50]/70">
                            Access your weekly assessments and track your performance
                        </p>
                    </div>

                    {/* Search and Actions */}
                    <div className="flex flex-col md:flex-row gap-4 mb-6">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#2C3E50]/60 h-5 w-5" />
                            <Input
                                placeholder="Search tests by title or subject..."
                                className="pl-10"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        {(user?.role === "teacher" || user?.role === "admin") && (
                            <Button
                                className="bg-[#1976D2] hover:bg-[#1976D2]/90"
                                onClick={() => navigate("/create")}
                            >
                                <Plus className="h-5 w-5 mr-2" />
                                Create Test
                            </Button>
                        )}
                    </div>

                    {/* Tests List */}
                    <div className="grid gap-6">
                        {isLoading ? (
                            <div className="flex justify-center p-8">
                                <Loader2 className="h-8 w-8 animate-spin text-[#1976D2]" />
                            </div>
                        ) : filteredTests.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-64 bg-white rounded-lg shadow p-6">
                                <FileCheck2 className="h-16 w-16 text-[#1976D2]/30 mb-4" />
                                <h3 className="text-xl font-medium text-[#2C3E50] mb-2">No tests found</h3>
                                <p className="text-[#2C3E50]/70 text-center max-w-md">
                                    {searchTerm
                                        ? "No tests match your search criteria."
                                        : "There are no weekly tests available at this time."}
                                </p>
                            </div>
                        ) : (
                            filteredTests.map((test: WeeklyTest) => {
                                const taken = user?.role === 'student' ? isTestTaken(test.id) : false;
                                const score = user?.role === 'student' ? getTestScore(test.id) : null;
                                const totalScore = user?.role === 'student' ? getTestTotalScore(test.id) : null;

                                return (
                                    <ContentCard
                                        key={test.id}
                                        title={test.title}
                                        className="border border-gray-100 transition-all hover:shadow-md"
                                    >
                                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className="text-xs font-semibold bg-[#1976D2]/10 text-[#1976D2] px-2 py-1 rounded-full uppercase tracking-wide">
                                                        {test.subject}
                                                    </span>
                                                    <span className="text-xs text-[#2C3E50]/60">
                                                        Due: {format(new Date(test.dueDate), "MMM d, yyyy h:mm a")}
                                                    </span>
                                                    {test.resultsPublished && (
                                                        <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full flex items-center gap-1">
                                                            <CheckCircle className="h-3 w-3" /> Results Published
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-[#2C3E50]/80 mb-2">
                                                    {test.questions.length} Questions
                                                </p>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                {user?.role === "student" && (
                                                    <>
                                                        {taken ? (
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-green-600 font-medium flex items-center gap-1">
                                                                    <CheckCircle className="h-5 w-5" /> Completed
                                                                </span>
                                                                {test.resultsPublished && score !== null ? (
                                                                    <span className="text-lg font-bold text-[#1976D2]">
                                                                        {score}/{totalScore}
                                                                    </span>
                                                                ) : (
                                                                    <span className="text-sm text-gray-500 italic">
                                                                        Score pending
                                                                    </span>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <Button
                                                                className="bg-[#1976D2] hover:bg-[#1976D2]/90"
                                                                onClick={() => navigate(`/tests/${test.id}/take`)}
                                                                disabled={new Date(test.dueDate) < new Date()}
                                                            >
                                                                {new Date(test.dueDate) < new Date() ? "Expired" : "Take Test"}
                                                                <ChevronRight className="h-4 w-4 ml-1" />
                                                            </Button>
                                                        )}
                                                    </>
                                                )}

                                                {(user?.role === "teacher" || user?.role === "admin") && (
                                                    <div className="flex gap-2">
                                                        {!test.resultsPublished && (
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => handlePublish(test.id)}
                                                                disabled={publishMutation.isPending}
                                                            >
                                                                Publish Results
                                                            </Button>
                                                        )}
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="text-[#2C3E50]"
                                                            onClick={() => navigate(`/tests/${test.id}/take`)}
                                                        >
                                                            View Details
                                                        </Button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </ContentCard>
                                );
                            })
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
}
