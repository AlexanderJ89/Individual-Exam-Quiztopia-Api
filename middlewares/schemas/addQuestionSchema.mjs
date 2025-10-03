export const addQuestionSchema = {
    type: "object",
    properties: {
        body: {
            type: "object",
            required: ["quizId", "question", "answer", "location"],
            properties: {
                quizId: { type: "string" },
                question: { type: "string", minLength: 1 },
                answer: { type: "string", minLength: 1 },
                location: { 
                    type: "object",
                    required: ["longitude", "latitude"],
                    properties: {
                        longitude: { type: "string" },
                        latitude: { type: "string" }
                    }
                }
            }
        }
    },
    required: ["body"]
}