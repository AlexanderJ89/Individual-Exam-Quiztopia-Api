export const addScoreSchema = {
    type: "object",
    properties: {
        body: {
            type: "object",
            required: ["quizId", "score"],
            properties: {
                quizId: { type: "string", minLength: 1 },
                score: { type: "number", minimum: 0 }
            }
        }
    },
    required: ["body"]
}