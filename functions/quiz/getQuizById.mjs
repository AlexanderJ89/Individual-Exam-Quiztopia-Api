import middy from "@middy/core"
import { sendResponse } from "../../utils/responses/sendResponse.mjs"
import { getCompleteQuiz } from "../../helpers/getCompleteQuiz.mjs"
import { errorHandler } from "../../middlewares/errorHandler.mjs"

const lambdaHandler = async (event) => {
    // userId och quizId i url
    const userId = event.pathParameters?.userId
    const quizId = event.pathParameters?.quizId

    if (!userId || !quizId) {
        return sendResponse(400, {
            success: false,
            error: "UserId or quizId is missing"
        })
    }

    const quiz = await getCompleteQuiz(userId, quizId)

    if (!quiz) {
        return sendResponse(404, {
            success: false,
            error: "Quiz not found",
        })
    }

    return sendResponse(200, {
        success: true,
        quiz,
    })
}

export const handler = middy ()
    .use(errorHandler())
    .handler(lambdaHandler)