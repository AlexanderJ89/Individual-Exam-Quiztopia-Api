export const createQuizSchema = {
    type: "object",
    properties: {
        body: {
            type: "object",
            required: ["name"],
            properties: {
                name: { type: "string", minLength: 1, maxLength: 100 },
            }
        }
    }
}