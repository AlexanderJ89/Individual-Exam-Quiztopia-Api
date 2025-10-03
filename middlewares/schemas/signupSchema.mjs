export const signupSchema = {
    type: "object",
    properties: {
        body: {
            type: "object",
            required: ["username", "password"],
            properties: {
                username: { type: "string", maxLength: 50 },
                password: { type: "string", minLength: 6 }
            }
        }
    }
}