import swaggerJsdoc from "swagger-jsdoc";

export const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: "3.0.3",
    info: { title: "Chat Room API", version: "1.0.0" },
    components: { securitySchemes: { cookieAuth: { type: "apiKey", in: "cookie", name: "token" } } },
    security: [{ cookieAuth: [] }]
  },
  apis: ["./src/routes/**/*.ts", "./src/controllers/**/*.ts"]
});
