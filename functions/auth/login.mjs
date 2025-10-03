import middy from "@middy/core"
import { client } from "../../services/db.mjs"
import jwt from "jsonwebtoken"
import jsonBodyParser from "@middy/http-json-body-parser"
import { sendResponse } from "../../utils/responses/sendResponse.mjs"
import validator from "@middy/validator"
import { transpileSchema } from "@middy/validator/transpile"
import { loginSchema } from "../../middlewares/schemas/loginSchema.mjs"
import { errorHandler } from "../../middlewares/errorHandler.mjs"
import { QueryCommand } from "@aws-sdk/client-dynamodb"
import bcrypt from "bcrypt"

const lambdaHandler = async (event) => {
    const { username, password } = event.body

    // Hämta användare via username på GSI2
    const queryUser = new QueryCommand({
        TableName: "QuiztopiaTable",
        IndexName: "GSI2" ,
        KeyConditionExpression: "username = :username",
        ExpressionAttributeValues: {
            ":username": { S: username },
        },
    })

    // Hämtar användardata från DynamoDB
    const response = await client.send(queryUser)

    // Skickar tillbaka
    if (!response.Items || response.Items.length === 0) {
        return sendResponse(401, { message: "Invalid credentials" })
    }

    const user = response.Items[0]

    // Jämför hashat lösen med inmatat lösen
    const passwordMatches = await bcrypt.compare(password, user.password.S)
    if (!passwordMatches) {
        return sendResponse(401, { message: "Invalid credentials"})
    }

    // Hämta userId från DynamoDB, S för att plocka ut strängen
    const userId = user.userId.S

    // Miljövariabel för JWT-secret
    const jwtSecret = process.env.JWT_SECRET
    if (!jwtSecret) {
        console.errror("JWT-SECRET is not defined")
        return sendResponse(500, {message: "Server config error"})
    }
    // Skapar JWT-token
    const token = jwt.sign(
        { userId, username }, 
        jwtSecret,
        { expiresIn: "2h" }
    )

    return sendResponse(200, {
        message: "Successful login",
        token,
    })
}

export const handler = middy ()
    .use(jsonBodyParser())
    .use(validator({ eventSchema: transpileSchema(loginSchema) }))
    .use(errorHandler())
    .handler(lambdaHandler)
