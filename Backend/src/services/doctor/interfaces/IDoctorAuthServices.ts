import { IResponseDTO } from "../../../dto/commonResponseDto";
import { IDoctor } from "../../../dto/doctorDTO";

interface IParsed {
  title?: string;
  certificate?: {
    buffer: Buffer;
    originalname: string;
    mimetype: string;
  };
}

interface ICertificates {
  registrationCertificate:
    | {
        buffer: Buffer;
        originalname: string;
        mimetype: string;
      }
    | undefined;
  graduationCertificate:
    | {
        buffer: Buffer;
        originalname: string;
        mimetype: string;
      }
    | undefined;
  verificationId:
    | {
        buffer: Buffer;
        originalname: string;
        mimetype: string;
      }
    | undefined;
}

export default interface IDoctorAuthService {
  login(
    doctorData: Partial<IDoctor>
  ): Promise<{
    message: string;
    doctor: IDoctor;
    accessToken?: string;
    refreshToken?: string;
    mailData?: any;
  }>;
  sendMail(email: string, otp: string): Promise<void>;
  refreshToken(refreshToken: string): Promise<IResponseDTO>;
  signup(
    doctor: Partial<IDoctor>,
    certificates: ICertificates,
    parsedSpecializations: IParsed[]
  ): Promise<{ message: string; doctor: IDoctor; }>;
  verifyOtp(email: string, otp: string): Promise<{ message: string }>;
  resentOtp(email: string): Promise<{ message: string }>;
  forgotPassword(
    email: string,
    clientOrigin?: string
  ): Promise<{
    message: string;
    email: string;
    resetLink: string;
    expiresAt: string;
    mailData: any;
  }>;
  verifyResetToken(token: string): Promise<{
    valid: boolean;
    email: string;
    fullName: string;
    expiresAt: string;
  }>;
  resetPassword(
    token: string,
    newPassword: string,
    confirmPassword: string,
    clientOrigin?: string
  ): Promise<{
    success: boolean;
    message: string;
    email: string;
    mailData: any;
  }>;
}
