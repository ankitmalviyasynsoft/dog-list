import { UserModel, type UserRole } from "../models/User.model";
import { AppError } from "../utils/appError";
import { generateCsrfToken, signAccessToken } from "../utils/jwt";
import { verifyPassword } from "../utils/password";

export interface AuthUserDto {
  id: string;
  email: string;
  role: UserRole;
}

export const authService = {
  async login(email: string, password: string): Promise<{
    user: AuthUserDto;
    accessToken: string;
    csrfToken: string;
  }> {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await UserModel.findOne({ email: normalizedEmail })
      .select("+passwordHash")
      .lean();

    if (!user) {
      throw AppError.unauthorized("Invalid email or password");
    }

    const passwordMatches = await verifyPassword(password, user.passwordHash);
    if (!passwordMatches) {
      throw AppError.unauthorized("Invalid email or password");
    }

    const userDto: AuthUserDto = {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
    };

    const accessToken = signAccessToken({
      sub: userDto.id,
      email: userDto.email,
      role: userDto.role,
    });
    const csrfToken = generateCsrfToken();

    return { user: userDto, accessToken, csrfToken };
  },

  async getCurrentUser(userId: string): Promise<AuthUserDto> {
    const user = await UserModel.findById(userId).lean();
    if (!user) {
      throw AppError.unauthorized("User session is no longer valid");
    }

    return {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
    };
  },
};
