import { Response, Request } from "express";
import { SignupDto, LoginDto } from "../dto/auth.dto";
import { db } from "../config/db";
import { userTable } from "../db/schema";
import { eq } from "drizzle-orm";
import { AppError } from "../global/error";
import { HashingProvider } from "../global/hashing";
import { generateToken } from "../global/jwt/jwt";

export class AuthController {
  constructor(private readonly hashingProvider: HashingProvider) {}

  async signup(req: Request, res: Response) {
    try {
      // receive signup request
      const signupRequest = req.body as SignupDto;
      const email = signupRequest.email.trim();
      const username = signupRequest.username.trim();

      // check if the email already exists
      const [existingUserEmail] = await db
        .select()
        .from(userTable)
        .where(eq(userTable.email, email));

      if (existingUserEmail) {
        throw AppError.conflict({
          message: "Email already exists ",
          details: `A user with email: ${email} was found`,
        });
      }

      const [existingUsername] = await db
        .select()
        .from(userTable)
        .where(eq(userTable.username, username));

      if (existingUsername) {
        throw AppError.conflict({
          message: "Username already exist",
        });
      }

      //  hash the user password
      const hashedPassword = await this.hashingProvider.hashPassword({
        password: signupRequest.password,
      });

      // save the user
      const userInsert: typeof userTable.$inferInsert = {
        password: hashedPassword,
        email: email,
        username: username,
      };

      const [savedUser] = await db
        .insert(userTable)
        .values(userInsert)
        .returning({
          id: userTable.id,
          username: userTable.username,
          email: userTable.email,
          createdAt: userTable.createdAt,
        });

      // return message
      return {
        message: "You Have Successfully Signed Up",
        data: savedUser,
      };
    } catch (error) {
      console.error({ error });

      if (error instanceof AppError) {
        throw error;
      }

      throw AppError.internalServerError({
        message: "something went wrong, try again later",
      });
    }
  }

  async login(req: Request, res: Response) {
    try {
      // receive the login request
      const loginRequest = req.body as LoginDto;

      // check if user exists
      const [existingEmail] = await db
        .select()
        .from(userTable)
        .where(eq(userTable.email, loginRequest.email));

      if (!existingEmail) {
        throw AppError.notFound({
          message: "Invalid Credentials",
        });
      }

      // compare password
      const isPasswordCorrect = await this.hashingProvider.comparePasswords({
        password: loginRequest.password,
        hashedPassword: existingEmail.password,
      });

      if (!isPasswordCorrect) {
        throw AppError.badRequest({
          message: "Invalid Credentials",
        });
      }

      // give user access by generating access token
      const { accessToken } = generateToken({
        userId: existingEmail.id,
        role: existingEmail.role,
      });

      //   return message
      return {
        message: "Login Successful",
        accessToken: accessToken,
      };
    } catch (error) {
      console.error({ error });

      if (error instanceof AppError) {
        throw error;
      }

      throw AppError.internalServerError({
        message: "something went wrong, try again later",
      });
    }
  }
}
