import middy from "@middy/core"
import { client } from "../../services/db.mjs"
import { sendResponse } from "../../utils/responses/sendResponse.mjs"
import { DeleteItemCommand, QueryCommand } from "@aws-sdk/client-dynamodb"
import { errorHandler } from "../../middlewares/errorHandler.mjs"

const lambdaHandler = async (event) => {
    // Hämta user id precis som i min createQuiz
    // Hämta quizId från url
    const userId = event.requestContext.authorizer?.lambda?.userId
    const quizId = event.pathParameters?.quizId

    if (!userId || !quizId) {
        return sendResponse(400, {
            success: false,
            error: "Missing userId or quizId",
        })
    }

    // Delete för att ta bort quiz-metadata
    const deleteQuizCommand = new DeleteItemCommand({
        TableName: "QuiztopiaTable",
        Key: {
            pk: { S: `USER#${userId}` },
            sk: { S: `QUIZ#${quizId}` },
        },
    })

    await client.send(deleteQuizCommand)

    // Hämta frågor som finns på quiz
    const queryQuestionsCommand = new QueryCommand({
        TableName: "QuiztopiaTable",
        KeyConditionExpression: "pk = :quizPk AND begins_with(sk, :questionPrefix)",
        ExpressionAttributeValues: {
            ":quizPk": { S: `QUIZ#${quizId}` },
            ":questionPrefix": { S: "QUESTION" },
        },
    })

    const questionResult = await client.send(queryQuestionsCommand)

    const questionItems = questionResult.Items || []

    // Loopa igenom och ta bort varje fråga
    for (const item of questionItems) {
        const deleteQuestionCommand = new DeleteItemCommand({
            TableName: "QuiztopiaTable",
            Key: {
                pk: item.pk,
                sk: item.sk,
            },
        })

        await client.send(deleteQuestionCommand)
    }

    return sendResponse(200, {
        success: true,
        message: "Quiz and questions deleted",
    })
}

export const handler = middy ()
    .use(errorHandler())
    .handler(lambdaHandler)