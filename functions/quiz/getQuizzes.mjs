import { QueryCommand } from "@aws-sdk/client-dynamodb"
import { client } from "../../services/db.mjs"
import middy from "@middy/core"
import { sendResponse } from "../../utils/responses/sendResponse.mjs"
import { errorHandler } from "../../middlewares/errorHandler.mjs"

const lambdaHandler = async (event) => {
    // Hämtar alla skapade quiz via Global Secondary Index GSI1
    const command = new QueryCommand({
        TableName: "QuiztopiaTable",
        IndexName: "GSI1",
        KeyConditionExpression: "GSI1PK = :quiz",
        ExpressionAttributeValues: {
            ":quiz": { S: "QUIZ" },
        },
    })

    const result = await client.send(command)

    const quizzes = result.Items.map(item => ({
        quizId: item.quizId.S,
        name: item.name?.S || null,
        userId: item.userId.S,
        username: item.username?.S || null
    }))

    return sendResponse(200, {
        success: true,
        quizzes,
    })
}

export const handler = middy ()
    .use(errorHandler())
    .handler(lambdaHandler)