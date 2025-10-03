import { client } from "../services/db.mjs";
import { GetItemCommand, QueryCommand } from "@aws-sdk/client-dynamodb";

export const getCompleteQuiz = async (userId, quizId) => {
    // Hämta metadata för quiz
    const getQuizCommand = new GetItemCommand({
        TableName: "QuiztopiaTable",
        Key: {
            pk: { S: `USER#${userId}`},
            sk: { S: `QUIZ#${quizId}`},
        },
    })

    const quizResult = await client.send(getQuizCommand)

    if (!quizResult.Item) {
        return null
    }

    // Hämta frågor
    const queryQuestionsCommand = new QueryCommand({
        TableName: "QuiztopiaTable",
        KeyConditionExpression: "pk = :quizPk AND begins_with(sk, :questionPrefix)",
        ExpressionAttributeValues: {
            ":quizPk": { S: `QUIZ#${quizId}` },
            ":questionPrefix": { S: "QUESTION" },
        },
    })

    const questionsResult = await client.send(queryQuestionsCommand)

    const questions = questionsResult.Items.map((item) => ({
        question: item.question.S,
        answer: item.answer.S,
        location: {
            longitude: item.location.M.longitude.S,
            latitude: item.location.M.latitude.S,
        },
    }))

    return {
        quizId,
        userId,
        name: quizResult.Item.name.S,
        username: quizResult.Item.username?.S || null,
        questions,
    }
}