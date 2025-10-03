export const sendResponse = async (statusCode, data) => {
    return {
        statusCode,
        body: JSON.stringify(data),
    }
}