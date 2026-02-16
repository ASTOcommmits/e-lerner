
import { insertWeeklyTestSchema } from "./shared/schema";
import { z } from "zod";

const testPayload = {
    title: "Test Weekly Test",
    subject: "Math",
    description: "A simple test",
    teacherId: 1, // Simulated teacher ID
    dueDate: new Date(), // Or string iso
    resultsPublished: false,
    questions: [
        {
            question: "What is 2+2?",
            options: ["3", "4", "5", "6"],
            correctAnswer: "4"
        }
    ]
};

try {
    console.log("Attempting to parse payload...");
    const validated = insertWeeklyTestSchema.parse(testPayload);
    console.log("Validation Successful!", validated);
} catch (error) {
    console.error("Validation Failed!", error);
    if (error instanceof z.ZodError) {
        console.error(JSON.stringify(error.errors, null, 2));
    }
}
