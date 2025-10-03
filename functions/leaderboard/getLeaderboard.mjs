import middy from "@middy/core"
import { client } from "../../services/db.mjs"
import { sendResponse } from "../../utils/responses/sendResponse.mjs"
import { QueryCommand } from "@aws-sdk/client-dynamodb"
import { errorHandler } from "../../middlewares/errorHandler.mjs"

const lambdaHandler = async (event) => {
    const quizId = event.pathParameters?.quizId

    if (!quizId) {
        return sendResponse(400, {
            success: false,
            error: "QuizId is missing",
        })
    }

    // Hämta alla scores för ett quiz från GSI1
    // ScanIndex hjälper sortera högsta poäng först, fallande ordning (desc)
    const queryCommand = new QueryCommand({
        TableName: "QuiztopiaTable",
        IndexName: "GSI1",
        KeyConditionExpression: "GSI1PK = :leaderboardKey",
        ExpressionAttributeValues: {
            ":leaderboardKey": { S: `LEADERBOARD#${quizId}` },
        },
        ScanIndexForward: false,
    })

    const result = await client.send(queryCommand)

    // Gör om DynamoDb-items till läsbar array med userid, username och score
    // Hämtar strängvärde med .S och konverterar score till nummer 
    const leaderboard = (result.Items || []).map((item) => ({
        userId: item.userId.S,
        username: item.username?.S || "Unknown",
        score: Number(item.score.N),
    }))

    return sendResponse(200, {
        success: true,
        leaderboard,
    })
}

export const handler = middy ()
    .use(errorHandler())
    .handler(lambdaHandler)