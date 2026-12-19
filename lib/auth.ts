import { betterAuth } from "better-auth"
import { mongodbAdapter } from "@better-auth/mongo-adapter"
import { MongoClient } from "mongodb"
import { jwt } from "better-auth/plugins"

const databaseUri = process.env.BETTER_AUTH_DB_URI
const databaseName = process.env.BETTER_AUTH_DB_NAME ?? "bechedaw"
const authSecret = process.env.BETTER_AUTH_SECRET
const authUrl = process.env.BETTER_AUTH_URL

if (!databaseUri) {
  throw new Error("BETTER_AUTH_DB_URI is not configured")
}

if (!authSecret) {
  throw new Error("BETTER_AUTH_SECRET is not configured")
}

if (!authUrl) {
  throw new Error("BETTER_AUTH_URL is not configured")
}

const client = new MongoClient(databaseUri)
const db = client.db(databaseName)
const authOrigin = new URL(authUrl).origin

const googleClientId = process.env.GOOGLE_CLIENT_ID
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET

export const auth = betterAuth({
  appName: "Bechedaw.com",
  baseURL: authUrl,
  secret: authSecret,
  user: {
    modelName: "users",
    additionalFields: {
      role: {
        type: ["admin", "user", "seller"],
        required: true,
        defaultValue: "user",
        input: true,
      },
      sellerStatus: {
        type: ["pending", "approved", "rejected"],
        required: false,
        input: false,
      },
      profileImage: {
        type: "string",
        required: false,
        input: true,
      },
      phone: {
        type: "string",
        required: false,
      },
      address: {
        type: "string",
        required: false,
      },
      businessName: {
        type: "string",
        required: false,
        input: false,
      },
      businessDescription: {
        type: "string",
        required: false,
        input: false,
      },
      isBanned: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          if (user.role !== "user" && user.role !== "seller") {
            return false
          }

          if (user.role === "seller") {
            return {
              data: {
                ...user,
                sellerStatus: "pending",
              },
            }
          }

          return { data: user }
        },
      },
      update: {
        before: async (user) => {
          if (
            user.role !== undefined ||
            user.sellerStatus !== undefined ||
            user.isBanned !== undefined
          ) {
            return false
          }
        },
      },
    },
  },
  emailAndPassword: {
    enabled: true,
  },
  ...(googleClientId && googleClientSecret
    ? {
        socialProviders: {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        },
      }
    : {}),
  database: mongodbAdapter(db, {
    client,
  }),
  plugins: [
    jwt({
      jwt: {
        issuer: authOrigin,
        audience: authOrigin,
        definePayload: ({ user }) => ({
          role: user.role,
          ...(user.sellerStatus ? { sellerStatus: user.sellerStatus } : {}),
        }),
      },
    }),
  ],
})
