import middy from "@middy/core"
import { client } from "../../services/db.mjs"
import jsonBodyParser from "@middy/http-json-body-parser"
import validator from "@middy/validator"
import { v4 as uuidv4 } from "uuid"
import { transpileSchema } from "@middy/validator/transpile"
import { signupSchema } from "../../middlewares/schemas/signupSchema.mjs"
import { sendResponse } from "../../utils/responses/sendResponse.mjs"
import { errorHandler } from "../../middlewares/errorHandler.mjs"
import { PutItemCommand, QueryCommand } from "@aws-sdk/client-dynamodb"
import bcrypt from "bcrypt"

const lambdaHandler = async (event) => {
    const { username, password } = event.body

    // Checka om användarnamn redan finns via GSI2
    const queryUsername = new QueryCommand({
        TableName: "QuiztopiaTable",
        IndexName: "GSI2" ,
        KeyConditionExpression: "username = :username",
        ExpressionAttributeValues: {
            ":username": { S: username },
        },
    })

    const existingUser = await client.send(queryUsername)

    // Skickar tillbaka användarnamn redan upptaget
    if (existingUser.Count > 0) {
        return sendResponse(409, { message: "Username already exists"})
    }

    // Använder uuid för att skapa userId
    const userId = uuidv4()

    // Hasha lösen innan det sparas med bcrypt
    const saltRounds = Number(process.env.BRCYPT_ROUNDS) || 10
    const hashedPassword = await bcrypt.hash(password, saltRounds)

    // Spara använder i databasen med PutItem
    const putUserCommand = new PutItemCommand({
        TableName: "QuiztopiaTable",
        Item: {
            pk: { S: `USER#${userId}` },
            sk: { S: "PROFILE" },
            userId: { S: userId },
            username: { S: username },
            password: { S: hashedPassword },
            createdAt: { S: new Date().toISOString() },
        },
    })

    await client.send(putUserCommand)

    return sendResponse(201, { success: true, userId })
}

export const handler = middy ()
    .use(jsonBodyParser())
    .use (validator({ eventSchema: transpileSchema(signupSchema) }))
    .use(errorHandler())
    .handler(lambdaHandler)
