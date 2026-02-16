import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Header } from "@/components/dashboard/header";
import { Sidebar } from "@/components/ui/sidebar";
import { ContentCard } from "@/components/ui/dashboard-card";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { WeeklyTest } from "@shared/schema";
import { useLocation, useRoute } from "wouter";
import { toast } from "sonner";
import { Loader2, ChevronRight, ChevronLeft, CheckCircle, AlertTriangle } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

export default function TakeTestPage() {
    const { user } = useAuth();
    const [, params] = useRoute("/tests/:id/take");
    const [, navigate] = useLocation();
    const testId = params ? parseInt(params.id) : 0;

    const [showMobileMenu, setShowMobileMenu] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const [answers, setAnswers] = useState<Record<number, string>>({});
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);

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

    // Fetch test details
    const { data: test, isLoading } = useQuery<WeeklyTest>({
        queryKey: [`/api/tests/${testId}`],
        enabled: !!testId,
    });

    const questions = test?.questions ? (test.questions as any[]) : [];
    const currentQuestion = questions[currentQuestionIndex];

    const handleAnswerSelect = (value: string) => {
        setAnswers(prev => ({
            ...prev,
            [currentQuestionIndex]: value
        }));
    };

    const handleNext = () => {
        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
        }
    };

    const handlePrevious = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(prev => prev - 1);
        }
    };

    // Submit test mutation
    const submitMutation = useMutation({
        mutationFn: async (data: { answers: string[] }) => {
            const response = await fetch(`/api/tests/${testId}/submit`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Failed to submit test');
            }

            return response.json();
        },
        onSuccess: () => {
            toast.success('Test submitted successfully!');
            navigate('/tests');
        },
        onError: (error: Error) => {
            toast.error(`Error: ${error.message}`);
            setIsSubmitting(false);
        },
    });

    const handleSubmit = () => {
        if (Object.keys(answers).length < questions.length) {
            if (!window.confirm("You haven't answered all questions. Are you sure you want to submit?")) {
                return;
            }
        }

        setIsSubmitting(true);

        // Convert answers object to array based on index
        const answersArray = questions.map((_: any, index: number) => answers[index] || "");

        submitMutation.mutate({ answers: answersArray });
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-[#F5F7FA]">
                <Loader2 className="h-8 w-8 animate-spin text-[#1976D2]" />
            </div>
        );
    }

    if (!test) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-[#F5F7FA]">
                <h1 className="text-2xl font-bold text-[#2C3E50]">Test not found</h1>
                <Button className="mt-4" onClick={() => navigate('/tests')}>Go Back</Button>
            </div>
        );
    }

    const isLastQuestion = currentQuestionIndex === questions.length - 1;
    const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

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
                    <div className="max-w-3xl mx-auto">
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <Button
                                    variant="ghost"
                                    className="mb-2 pl-0 hover:bg-transparent"
                                    onClick={() => navigate('/tests')}
                                >
                                    <ChevronLeft className="h-4 w-4 mr-1" /> Back to Tests
                                </Button>
                                <h1 className="text-2xl md:text-3xl font-bold text-[#2C3E50] font-['Inter']">
                                    {test.title}
                                </h1>
                                <p className="text-[#2C3E50]/70">
                                    {test.subject} • {questions.length} Questions
                                </p>
                            </div>
                            <div className="text-right">
                                <div className="text-sm font-medium text-[#2C3E50]">
                                    Question {currentQuestionIndex + 1} of {questions.length}
                                </div>
                            </div>
                        </div>

                        {(user?.role === "teacher" || user?.role === "admin") && (
                            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-6 flex items-center gap-2 text-amber-800">
                                <AlertTriangle className="h-5 w-5" />
                                <span className="font-medium">Preview Mode:</span> You are viewing this test as a teacher/admin. Submission is disabled.
                            </div>
                        )}

                        {/* Progress Bar */}
                        <div className="w-full bg-gray-200 rounded-full h-2.5 mb-8">
                            <div
                                className="bg-[#1976D2] h-2.5 rounded-full transition-all duration-300"
                                style={{ width: `${progress}%` }}
                            ></div>
                        </div>

                        {/* Question Card */}
                        <ContentCard
                            title={`Question ${currentQuestionIndex + 1}`}
                            className="mb-6 border-t-4 border-t-[#1976D2]"
                        >
                            <div className="mb-6">
                                <h3 className="text-lg font-medium text-[#2C3E50] mb-4">
                                    {currentQuestion.question}
                                </h3>

                                <RadioGroup
                                    value={answers[currentQuestionIndex] || ""}
                                    onValueChange={handleAnswerSelect}
                                    className="space-y-3"
                                >
                                    {currentQuestion.options.map((option: string, idx: number) => (
                                        <div key={idx} className="flex items-center space-x-2 p-3 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors">
                                            <RadioGroupItem value={option} id={`option-${idx}`} />
                                            <Label htmlFor={`option-${idx}`} className="flex-1 cursor-pointer font-normal text-[#2C3E50]">
                                                {option}
                                            </Label>
                                        </div>
                                    ))}
                                </RadioGroup>
                            </div>

                            <div className="flex justify-between mt-8 pt-4 border-t border-gray-100">
                                <Button
                                    variant="outline"
                                    onClick={handlePrevious}
                                    disabled={currentQuestionIndex === 0}
                                >
                                    <ChevronLeft className="h-4 w-4 mr-2" /> Previous
                                </Button>

                                {isLastQuestion ? (
                                    <Button
                                        className="bg-green-600 hover:bg-green-700"
                                        onClick={handleSubmit}
                                        disabled={isSubmitting || user?.role === "teacher" || user?.role === "admin"}
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Submitting...
                                            </>
                                        ) : (
                                            <>
                                                {user?.role === "teacher" || user?.role === "admin" ? "Preview Mode (Read Only)" : "Submit Test"} <CheckCircle className="h-4 w-4 ml-2" />
                                            </>
                                        )}
                                    </Button>
                                ) : (
                                    <Button
                                        className="bg-[#1976D2] hover:bg-[#1976D2]/90"
                                        onClick={handleNext}
                                    >
                                        Next <ChevronRight className="h-4 w-4 ml-2" />
                                    </Button>
                                )}
                            </div>
                        </ContentCard>
                    </div>
                </main>
            </div>
        </div>
    );
}
