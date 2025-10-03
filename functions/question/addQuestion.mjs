import middy from "@middy/core"
import { client } from "../../services/db.mjs"
import { sendResponse } from "../../utils/responses/sendResponse.mjs"
import { PutItemCommand } from "@aws-sdk/client-dynamodb"
import { v4 as uuidv4 } from "uuid"
import jsonBodyParser from "@middy/http-json-body-parser"
import validator from "@middy/validator"
import { transpileSchema } from "@middy/validator/transpile"
import { addQuestionSchema } from "../../middlewares/schemas/addQuestionSchema.mjs"
import { errorHandler } from "../../middlewares/errorHandler.mjs"
import { getCompleteQuiz } from "../../helpers/getCompleteQuiz.mjs"

const lambdaHandler = async (event) => {
    const userId = event.requestContext.authorizer?.lambda?.userId

    if (!userId) {
        return sendResponse(401, {
            success: false,
            error: "Unauthorized",
        })
    }

    const { quizId, question, answer, location } = event.body
    const questionId = uuidv4()

    const putQuestionCommand = new PutItemCommand({
        TableName: "QuiztopiaTable",
        Item: {
            pk: { S: `QUIZ#${quizId}` },
            sk: { S: `QUESTION#${questionId}` },
            questionId: { S: questionId },
            quizId: { S: quizId },
            question: { S: question },
            answer: { S: answer },
            location: {
                M: {
                    longitude: { S: location.longitude },
                    latitude: { S: location.latitude }
                }
            },
            createdAt: { S: new Date().toISOString() }
        }
    })

    await client.send(putQuestionCommand)

    // Hämta quiz och frågor från min hjälpfunktion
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
    .use(jsonBodyParser())
    .use(validator({ eventSchema: transpileSchema(addQuestionSchema) }))
    .use(errorHandler())
    .handler(lambdaHandler)