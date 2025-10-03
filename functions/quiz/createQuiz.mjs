import middy from "@middy/core"
import jsonBodyParser from "@middy/http-json-body-parser"
import { client } from "../../services/db.mjs"
import { sendResponse } from "../../utils/responses/sendResponse.mjs"
import { PutItemCommand } from "@aws-sdk/client-dynamodb"
import { v4 as uuidv4 } from "uuid"
import validator from "@middy/validator"
import { transpileSchema } from "@middy/validator/transpile"
import { createQuizSchema } from "../../middlewares/schemas/createQuizSchema.mjs"
import { errorHandler } from "../../middlewares/errorHandler.mjs"

const lambdaHandler = async (event) => {

    // Hämta userId och username från token via min authorizer-funktion
    // Måste lägga till lambda när man använder enableSimpleResponses: true och payloadVersion: 2.0.
    const userId = event.requestContext.authorizer?.lambda?.userId
    const username = event.requestContext.authorizer?.lambda?.username

    if (!userId || !username) {
        return sendResponse(401, {
            success: false,
            error: "Unauthorized",
        })
    }

    // Plocka ut namn på quiz från body
    const { name }= event.body

    // Skapa unikt quizId
    const quizId = uuidv4()

    // spara quiz i DynamoDb med putItemCommand
    const putQuizCommand = new PutItemCommand({
        TableName: "QuiztopiaTable",
        Item: {
            pk: { S: `USER#${userId}` },
            sk: { S: `QUIZ#${quizId}` },
            userId: { S: userId },
            quizId: { S: quizId },
            name: { S: name },
            username: { S: username },
            questions: { L: [] },
            createdAt: { S: new Date().toISOString() },
            GSI1PK: { S: "QUIZ" },
            GSI1SK: { S: `USER#${userId}#QUIZ#${quizId}` }
        }
    })

    await client.send(putQuizCommand)

    return sendResponse(200, {
        success: true,
        quizId,
    })
}

export const handler = middy ()
    .use(jsonBodyParser())
    .use(validator({ eventSchema: transpileSchema(createQuizSchema) }))
    .use(errorHandler())
    .handler(lambdaHandler)
