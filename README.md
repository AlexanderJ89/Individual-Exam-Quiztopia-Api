# Quiztopia API

Quiztopia är ett serverless API för att skapa platsbaserade quiz som en del av en interaktiv stadsvandring. Användare kan skapa quiz, svara på frågor och tävla mot varandra på en leaderboard. Byggt med AWS Lambda, DynamoDB, JWT och Serverless Framework.

"I detta skolprojekt har jag JWT-secret och antal bcrypt-rundor direkt i serverless.yml för enkelhetens skull. I en riktig produktion hade jag använt miljövariabler via .env eller AWS Secrets Manager för att hålla känsliga uppgifter säkra."

---

## Funktionalitet

### Öppna endpoints (ingen inloggning krävs):
- `POST /signup` – Skapa konto
- `POST /login` – Logga in
- `GET /quizzes` – Hämta alla quiz
- `GET /quizzes/{quizId}` – Hämta specifikt quiz med frågor
- `GET /quizzes/{quizId}/leaderboard` – Hämta topplista för ett quiz (**kräver ej inloggning**)

### Skyddade endpoints (kräver JWT):
- `POST /quizzes` – Skapa nytt quiz
- `POST /quizzes/{quizId}/questions` – Lägg till fråga på quiz
- `DELETE /quizzes/{quizId}` – Ta bort quiz (endast egna)
- `POST /quizzes/{quizId}/score` – Registrera poäng för användare

## Autentisering (JWT)

Efter att du loggat in via `POST /login` får du en JWT-token i svaret.  
Denna token används för att autentisera dig mot skyddade endpoints.

Under fliken `Headers` ska du lägga till detta:

Authorization: Bearer <din_token>

---

## Postman Collection

I projektets rotmapp finns en Postman-collection-fil:

[Quiztopia API Postman Collection](./Quiztopia-api.postman_collection1.json)

Importera den i Postman för att enkelt kunna testa alla API-anrop med förifyllda exempelvärden.

---

## Teknisk stack

-  **Serverless Framework**
-  **AWS Lambda + API Gateway**
-  **Middy (middleware)**
-  **JSON Web Tokens (JWT)**
-  **DynamoDB**
-  **Authorizer Lambda (JWT-baserad)**

---