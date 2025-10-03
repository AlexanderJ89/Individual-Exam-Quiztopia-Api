import middy from "@middy/core"
import jsonBodyParser from "@middy/http-json-body-parser"
import { client } from "../../services/db.mjs"
import { sendResponse } from "../../utils/responses/sendResponse.mjs"
import { PutItemCommand } from "@aws-sdk/client-dynamodb"
import { errorHandler } from "../../middlewares/errorHandler.mjs"
import validator from "@middy/validator"
import { transpileSchema } from "@middy/validator/transpile"
import { addScoreSchema } from "../../middlewares/schemas/addScoreSchema.mjs"

const lambdaHandler = async (event) => {
    // Hämta userId och username från token via min authorizer-funktion
    const userId = event.requestContext.authorizer?.lambda?.userId
    const username = event.requestContext.authorizer?.lambda?.username

    // Hämta quizId och score som matas in från användaren
    const { quizId, score } = event.body

    if (!userId || !username) {
        return sendResponse(401, {
            success: false,
            error: "Unauthorized or missing user info",
        })
    }

    // Padda poäng till 5 siffor för att kunna sortera korrekt som strängar
    const paddedScore = String(score).padStart(5, "0")

    // Spara poäng i DynamoDB
    const putScoreCommand = new PutItemCommand({
        TableName: "QuiztopiaTable",
        Item: {
            pk: { S: `QUIZ#${quizId}` },
            sk: { S: `SCORE#${userId}` },
            quizId: { S: quizId },
            userId: { S: userId },
            username: { S: username },
            score: { N: score.toString() },
            createdAt: { S: new Date().toISOString() },
            GSI1PK: { S: `LEADERBOARD#${quizId}` },
            GSI1SK: { S: `SCORE#${paddedScore}#USER#${userId}` },
        },
    })

    await client.send(putScoreCommand)

    return sendResponse(200, {
        success: true,
        message: "Added score to leaderboard",
    })
}

export const handler = middy ()
    .use(jsonBodyParser())
    .use(validator({ eventSchema: transpileSchema(addScoreSchema) }))
    .use(errorHandler())
    .handler(lambdaHandler)