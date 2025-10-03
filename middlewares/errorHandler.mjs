export const errorHandler = () => ({
    onError: async (request) => {
        const error = request.error
        console.error("Global error:", error)

        return {
            statusCode:error.statusCode || 500,
            body: JSON.stringify({
                error: error.name || "InternalServerError",
                message: error.message || "Unexpected error"
            })
        }
    }
})