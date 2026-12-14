import IDoctorAuthService from "../interfaces/IDoctorAuthServices";
import { Response } from "express";
import IUserRepository from "../../../repositories/interfaces/IUserRepository";
import IDoctorRepository from "../../../repositories/interfaces/IDoctorRepository";
import IOtpRepository from "../../../repositories/interfaces/IOtpRepository";
import { IUser } from "../../../dto/userDTO";
import { inject, injectable } from "inversify";
import bcrypt from "bcryptjs";
import generateOtp from "../../../utils/helpers";
import { generateRandomPassword } from "../../../utils/helpers";
import nodemailer from "nodemailer";
import OtpModel from "../../../models/otp";
import RecoveryPasswordModel from "../../../models/recoveryPassword";
import { generateOtpMail } from "../../../utils/generateOtpMail";
import dotenv from "dotenv";
import crypto from "crypto";
import { z } from "zod";
import {
  generateAccessToken,
  generateDoctorPasswordResetToken,
  generateRefreshToken,
  verifyDoctorPasswordResetToken,
  verifyRefreshToken,
} from "../../../utils/jwt";
import { generateRecoveryPasswordMail } from "../../../utils/generateRecoveyPassword";
import { IResponseDTO } from "../../../dto/commonResponseDto";
import {
  getSignedImageURL,
  uploadFileToS3,
} from "../../../middlewares/common/uploadS3";
import { IDoctor } from "../../../dto/doctorDTO";
import { HttpException } from "../../../utils/http.exception";
import { HttpStatusCode } from "../../../utils/enum";

dotenv.config();

// const transporter = nodemailer.createTransport({
//   service: "Gmail",
//   auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
// });



const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: false,
  auth: {
    user: process.env.SMTP_MAIL,
    pass: process.env.SMTP_PASSWORD,
  },
  tls: {
    rejectUnauthorized: false,
  },
});


interface IParsed {
  title?: string;
  certificate?: {
    buffer: Buffer;
    originalname: string;
    mimetype: string;
  };
}

interface ICertificates {
  graduationCertificate: {
    buffer: Buffer;
    originalname: string;
    mimetype: string;
  };
  registrationCertificate: {
    buffer: Buffer;
    originalname: string;
    mimetype: string;
  };
  verificationId: {
    buffer: Buffer;
    originalname: string;
    mimetype: string;
  };
  profile: {
    buffer: Buffer;
    originalname: string;
    mimetype: string;
  };
}

@injectable()
export default class DoctorAuthService implements IDoctorAuthService {
  constructor(
    @inject("IDoctorRepository") private _doctorRepository: IDoctorRepository,
    @inject("IOtpRepository") private _otpRepository: IOtpRepository
  ) {}

  async login(
    doctorData: Partial<IDoctor>
  ): Promise<{
    message: string;
    doctor: IDoctor;
    accessToken?: string;
    refreshToken?: string;
    mailData?: any;
  }> {

    if (!doctorData.email || !doctorData.password) {
      throw new HttpException(HttpStatusCode.BAD_REQUEST, 'Please provide all required fields');
      
    }

    const existingDoctor = await this._doctorRepository.findOne({
      email: doctorData.email,
    });



    console.log("existingDoctor",existingDoctor);

    if (!existingDoctor) {
      console.log("no doctor found");
          throw new HttpException(HttpStatusCode.BAD_REQUEST, 'Invalid credentials', 'INVALID_CREDENTIALS');
    }

    const isPasswordValid = await bcrypt.compare(
      doctorData.password,
      existingDoctor.password
    );
    if (!isPasswordValid) {
      console.log("isPasswordValid");

     throw new HttpException(HttpStatusCode.BAD_REQUEST, 'Invalid credentials', 'INVALID_CREDENTIALS');
    }

    if (existingDoctor.isBlocked) {
      console.log("isBlocked");

     throw new HttpException(HttpStatusCode.BAD_REQUEST, 'blocked', 'BLOCKED_CREDENTIALS');

      // return {
      //   doctor: existingDoctor,
      //   message: "doctor is blocked",
      // };

    }

    if (!existingDoctor.isVerified) {
      const otp = generateOtp();
      // await this.sendMail(existingDoctor.email, otp);

       const otpRecord = new OtpModel({
          email: existingDoctor.email,
          otp: otp,
          createdAt: Date.now(),
          expiresAt: Date.now() + 5 * 60 * 1000, // OTP valid for 5 minutes
        });
      
        await otpRecord.save(); 
      
        let mailData = {
            app: 'MyHealth',
            logo:"https://myhealth-app-storage.s3.ap-south-1.amazonaws.com/app-images/applogoblue.png",
            heading : 'Your OTP for verification',
            email: existingDoctor.email,
            mainMsg: 'Use the following One-Time Password (OTP) to verify your account:',
            cred: otp,
            secMsg: 'This OTP is valid for 2 minutes. If you did not request this, please ignore this email.',
            date:new Date().toLocaleDateString()
          };

      console.log("isVerified");
      
    //  throw new HttpException(HttpStatusCode.BAD_REQUEST, 'not otp verified', 'UNAUTHORIZED_CREDENTIALS');

      return {
        doctor: existingDoctor,
        message: "doctor not verified, OTP sent",
        mailData: mailData
      };

    }

    if (existingDoctor.adminVerified == 0) {
      console.log("NONVERIFIED_CREDENTIALS");

     throw new HttpException(HttpStatusCode.BAD_REQUEST, 'not admin verified', 'NONVERIFIED_CREDENTIALS');

      // return {
      //   doctor: existingDoctor,
      //   message: `doctor credential not verified.`,
      // };
    }

    if (existingDoctor.adminVerified == 3) {
      console.log("rejected");

      await this._doctorRepository.delete(existingDoctor._id.toString());

      return {
        doctor: existingDoctor,
        message: `doctor credential rejected.${existingDoctor.rejectionReason}`,
      };
    }

    const accessToken = generateAccessToken({
      id: existingDoctor._id.toString(),
      role: "doctor",
    });
    const refreshToken = generateRefreshToken({
      id: existingDoctor._id.toString(),
      role: "doctor",
    });



    const { password, ...doctorWithoutPassword } = existingDoctor.toObject();

    if (doctorWithoutPassword.profile) {
      doctorWithoutPassword.profile = await getSignedImageURL(
        doctorWithoutPassword.profile
      );
    }

    return {
      message: "Login successful",
      doctor: doctorWithoutPassword,
      accessToken,
      refreshToken,
    };


  }

  async sendMail(email: string, otp: string): Promise<void> {
    const otpRecord = new OtpModel({
      email,
      otp,
      createdAt: Date.now(),
      expiresAt: Date.now() + 5 * 60 * 1000,
    });
    await otpRecord.save();

    const expirationTime = "2 minutes";
    const mailOptions = generateOtpMail(email, otp, expirationTime);
    await transporter.sendMail(mailOptions);
  };

  

async signup(
  doctor: Partial<IDoctor>,
  certificates: ICertificates,
  parsedSpecializations: IParsed[]
): Promise<{ message: string; doctor: IDoctor; mailData: any }> {

  console.log("doctor in signup process is", doctor);
  console.log("certificates in signup process is", certificates);
  console.log("parsedSpecializations in signup process is", parsedSpecializations);

  if (!certificates.graduationCertificate || !certificates.registrationCertificate || !certificates.verificationId || !certificates.profile) {
    throw new Error("All required certificates and profile are mandatory");
  }

  const existingUser = await this._doctorRepository.findOne({
    email: doctor.email,
  });

  if (existingUser) {
    if (existingUser.adminVerified == 3) {
      await this._doctorRepository.delete(existingUser._id.toString());
    } else {
      throw new Error("User already exists");
    }
  }

  const graduationCertUrl = await uploadFileToS3(
    certificates.graduationCertificate.buffer,
    certificates.graduationCertificate.originalname,
    "doctors/graduation-certificates",
    certificates.graduationCertificate.mimetype
  );

  const profileUrl = await uploadFileToS3(
    certificates.profile.buffer,
    certificates.profile.originalname,
    "doctors/profiles", // Fixed path
    certificates.profile.mimetype
  );

  const registrationCertUrl = await uploadFileToS3(
    certificates.registrationCertificate.buffer,
    certificates.registrationCertificate.originalname,
    "doctors/registration-certificates",
    certificates.registrationCertificate.mimetype
  );

  const verificationIdUrl = await uploadFileToS3(
    certificates.verificationId.buffer,
    certificates.verificationId.originalname,
    "doctors/verification-ids", // Fixed casing
    certificates.verificationId.mimetype
  );

  // Handle specializations certificates if present
  const specializationsWithUrls = await Promise.all(
    parsedSpecializations.map(async (spec, index) => {
      if (spec.certificate) {
        const specCertUrl = await uploadFileToS3(
          spec.certificate.buffer,
          spec.certificate.originalname,
          `doctors/specializations/${index}`,
          spec.certificate.mimetype
        );
        return { title: spec.title, certificate: specCertUrl.uniqueFileName };
      }
      return { title: spec.title };
    })
  );

  if (doctor.password) {
    const salt = await bcrypt.genSalt(10);
    doctor.password = await bcrypt.hash(doctor.password, salt);
  }

     const newDoctor = {
      fullName: doctor.fullName,
      email: doctor.email,
      password: doctor.password,
      graduation: doctor.graduation,
      graduationCertificate: graduationCertUrl.uniqueFileName,
      category: doctor.category,
      registerNo: doctor.registerNo,
      registrationCertificate: registrationCertUrl.uniqueFileName,
      verificationId: verificationIdUrl.uniqueFileName,
      profile:profileUrl.uniqueFileName
    };

    const response = await this._doctorRepository.create(newDoctor);

    const otp = generateOtp();

  if (!doctor.email) {
    throw new Error("Doctor email is required");
  }
  // await this.sendMail(doctor.email, otp);

     const otpRecord = new OtpModel({
          email: doctor.email,
          otp: otp,
          createdAt: Date.now(),
          expiresAt: Date.now() + 5 * 60 * 1000, // OTP valid for 5 minutes
        });
      
        await otpRecord.save(); 
      
        let mailData = {
            app: 'MyHealth',
            logo:"https://myhealth-app-storage.s3.ap-south-1.amazonaws.com/app-images/applogoblue.png",
            heading : 'Your OTP for verification',
            email: doctor.email,
            mainMsg: 'Use the following One-Time Password (OTP) to verify your account:',
            cred: otp,
            secMsg: 'This OTP is valid for 2 minutes. If you did not request this, please ignore this email.',
            date:new Date().toLocaleDateString()
          };


  console.log("step 1")
  return {
    message: "Signup successful. OTP sent to email.",
    doctor: response,
    mailData
  };
};



  async verifyOtp(email: string, otp: string): Promise<{ message: string }> {
    const otpRecord = await this._otpRepository.findLatestOtpByEmail(email);

    if (!otpRecord) {
      throw new HttpException(HttpStatusCode.BAD_REQUEST, 'Invalid otp', 'INVALID_CREDENTIALS');
    }

    const isOtpValid = otpRecord.otp === otp;
    if (!isOtpValid) {
      throw new HttpException(HttpStatusCode.BAD_REQUEST, 'Invalid otp', 'INVALID_CREDENTIALS');
    }

    const validateUser = await this._doctorRepository.verifyDoctor(email);


    return { message: "OTP verified successfully" };
  }

async resentOtp(email: string): Promise<{ message: string, mailData: any }> {
    if (!email) {
      throw new Error("Email is required");
    }

    const user = await this._doctorRepository.findByEmail(email);
    if (!user) {
      throw new Error("User not found");
    }

    if (user.isVerified) {
      throw new Error("User is already verified");
    }

    const otp = generateOtp();

    // Save OTP to DB
    const otpRecord = new OtpModel({
      email,
      otp,
      createdAt: Date.now(),
      expiresAt: Date.now() + 5 * 60 * 1000, // 5 minutes
    });

    await otpRecord.save();

    // Send OTP email
    // const expirationTime = "2 minutes";
    // const mailOptions = generateOtpMail(email, otp, expirationTime);

    try {
      // await transporter.sendMail(mailOptions);

       let mailData = {
            app: 'MyHealth',
            logo:"https://myhealth-app-storage.s3.ap-south-1.amazonaws.com/app-images/applogoblue.png",
            heading : 'Your OTP for verification',
            email: email,
            mainMsg: 'Use the following One-Time Password (OTP) to verify your account:',
            cred: otp,
            secMsg: 'This OTP is valid for 2 minutes. If you did not request this, please ignore this email.',
            date:new Date().toLocaleDateString()
          };

      return { message: "OTP resent to your email", mailData: mailData  };

    } catch (err) {
      console.error("Error sending OTP:", err);
      throw new Error("Failed to send OTP");
    }
  };



  async refreshToken(refreshToken: string): Promise<IResponseDTO> {
    if (!refreshToken) {
      throw new Error("refresh token not found");
    }

    const verified = verifyRefreshToken(refreshToken);


    if (!verified) {
      throw new Error("Invalid refresh token");
    }

    const accessToken = generateAccessToken({
      id: verified.id,
      role: verified.role,
    });


    return { accessToken };
  }

  private _resolveClientBaseUrl(clientOrigin?: string): string {
    const allowedOrigins = [
      process.env.CLIENT_URL,
      "https://www.myhealthcarelive.in",
      "https://myhealthcarelive.in",
      "https://myhealth.abdullhakalamban.online",
      "https://www.myhealth.abdullhakalamban.online",
      "https://my-health-2025.vercel.app",
      "http://localhost:5173",
      "http://127.0.0.1:5173",
    ]
      .filter(Boolean)
      .map((origin) => String(origin).replace(/\/+$/, ""));

    const normalizedOrigin = clientOrigin
      ? clientOrigin.replace(/\/+$/, "")
      : "";

    if (normalizedOrigin && allowedOrigins.includes(normalizedOrigin)) {
      return normalizedOrigin;
    }

    return (
      (process.env.CLIENT_URL || "https://www.myhealthcarelive.in").replace(
        /\/+$/,
        ""
      )
    );
  }

  private _buildPasswordFingerprint(passwordHash: string): string {
    return crypto
      .createHash("sha256")
      .update(passwordHash)
      .digest("hex")
      .slice(0, 16);
  }

  async forgotPassword(
    email: string,
    clientOrigin?: string
  ): Promise<{
    message: string;
    email: string;
    resetLink: string;
    expiresAt: string;
    mailData: any;
  }> {
    const trimmedEmail = (email || "").trim();
    const emailValidation = z.string().email("Invalid email address").safeParse(trimmedEmail);
    if (!emailValidation.success) {
      throw new HttpException(
        HttpStatusCode.BAD_REQUEST,
        "Please provide a valid email address"
      );
    }

    const doctor = await this._doctorRepository.findByEmail(trimmedEmail);
    if (!doctor) {
      throw new HttpException(
        HttpStatusCode.NOT_FOUND,
        "No doctor account found with this email address"
      );
    }

    const pwdHash = this._buildPasswordFingerprint(doctor.password);
    const token = generateDoctorPasswordResetToken({
      id: doctor._id.toString(),
      email: doctor.email,
      pwdHash,
    });

    const baseUrl = this._resolveClientBaseUrl(clientOrigin);
    const resetLink = `${baseUrl}/doctor/resetPassword?token=${encodeURIComponent(
      token
    )}&email=${encodeURIComponent(doctor.email)}`;

    const requestedAt = new Date();
    const expiresAtDate = new Date(requestedAt.getTime() + 3 * 60 * 60 * 1000);
    const requestedAtText = requestedAt.toUTCString();
    const expiresAtText = expiresAtDate.toUTCString();

    const mailData = {
      app: "My Health Care Live",
      logo: "https://myhealth-app-storage.s3.ap-south-1.amazonaws.com/app-images/applogoblue.png",
      heading: "Doctor Password Reset Request - My Health Care Live",
      email: doctor.email,
      mainMsg: `Hello Dr. ${doctor.fullName}, we received a password reset request for your Doctor account on My Health Care Live (${doctor.email}) at ${requestedAtText}. Open the magic link below to set a new password (valid for 3 hours, until ${expiresAtText}):`,
      cred: resetLink,
      secMsg: `Platform: My Health Care Live (${baseUrl}) | Account: ${doctor.email} | Request Time: ${requestedAtText} | Link Validity: 3 hours (expires ${expiresAtText}). If you did not request this password reset, please ignore this email.`,
      date: requestedAt.toLocaleDateString(),
    };

    return {
      message: "Password reset magic link generated successfully",
      email: doctor.email,
      resetLink,
      expiresAt: expiresAtDate.toISOString(),
      mailData,
    };
  }

  async verifyResetToken(token: string): Promise<{
    valid: boolean;
    email: string;
    fullName: string;
    expiresAt: string;
  }> {
    if (!token || typeof token !== "string") {
      throw new HttpException(
        HttpStatusCode.BAD_REQUEST,
        "Password reset token is required"
      );
    }

    const decoded = verifyDoctorPasswordResetToken(token);
    if (!decoded) {
      throw new HttpException(
        HttpStatusCode.BAD_REQUEST,
        "This password reset link is invalid or has expired."
      );
    }

    const doctor = await this._doctorRepository.findByEmail(decoded.email);
    if (!doctor) {
      throw new HttpException(
        HttpStatusCode.NOT_FOUND,
        "Doctor account not found."
      );
    }

    const currentFingerprint = this._buildPasswordFingerprint(doctor.password);
    if (decoded.pwdHash !== currentFingerprint) {
      throw new HttpException(
        HttpStatusCode.BAD_REQUEST,
        "This password reset link has already been used or is no longer valid."
      );
    }

    return {
      valid: true,
      email: doctor.email,
      fullName: doctor.fullName,
      expiresAt: decoded.exp
        ? new Date(decoded.exp * 1000).toISOString()
        : "",
    };
  }

  async resetPassword(
    token: string,
    newPassword: string,
    confirmPassword: string,
    clientOrigin?: string
  ): Promise<{
    success: boolean;
    message: string;
    email: string;
    mailData: any;
  }> {
    if (!token || typeof token !== "string") {
      throw new HttpException(
        HttpStatusCode.BAD_REQUEST,
        "Password reset token is required"
      );
    }

    const passwordSchema = z
      .object({
        newPassword: z
          .string()
          .min(8, "Password must be at least 8 characters")
          .regex(/[a-z]/, "Password must contain at least one lowercase letter")
          .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
          .regex(/\d/, "Password must contain at least one digit")
          .regex(
            /[@$!%*?&#]/,
            "Password must include at least one special character"
          ),
        confirmPassword: z.string(),
      })
      .refine((data) => data.newPassword === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
      });

    const parsed = passwordSchema.safeParse({ newPassword, confirmPassword });
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || "Invalid password";
      throw new HttpException(HttpStatusCode.BAD_REQUEST, firstIssue);
    }

    const decoded = verifyDoctorPasswordResetToken(token);
    if (!decoded) {
      throw new HttpException(
        HttpStatusCode.BAD_REQUEST,
        "This password reset link is invalid or has expired."
      );
    }

    const doctor = await this._doctorRepository.findByEmail(decoded.email);
    if (!doctor) {
      throw new HttpException(
        HttpStatusCode.NOT_FOUND,
        "Doctor account not found."
      );
    }

    const currentFingerprint = this._buildPasswordFingerprint(doctor.password);
    if (decoded.pwdHash !== currentFingerprint) {
      throw new HttpException(
        HttpStatusCode.BAD_REQUEST,
        "This password reset link has already been used or is no longer valid."
      );
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(parsed.data.newPassword, salt);

    const updatedDoctor = await this._doctorRepository.update(
      doctor._id.toString(),
      {
        password: hashedPassword,
        updatedAt: new Date(),
      }
    );

    if (!updatedDoctor) {
      throw new HttpException(
        HttpStatusCode.INTERNAL_SERVER_ERROR,
        "Failed to update password. Please try again."
      );
    }

    const baseUrl = this._resolveClientBaseUrl(clientOrigin);
    const loginUrl = `${baseUrl}/doctor/login`;
    const changedAt = new Date();
    const changedAtText = changedAt.toUTCString();

    const mailData = {
      app: "My Health Care Live",
      logo: "https://myhealth-app-storage.s3.ap-south-1.amazonaws.com/app-images/applogoblue.png",
      heading: "Password Changed Successfully - My Health Care Live",
      email: doctor.email,
      mainMsg: `Hello Dr. ${doctor.fullName}, your password for your My Health Care Live Doctor account (${doctor.email}) was successfully updated on ${changedAtText}.`,
      cred: `Password Changed Successfully — Sign in at ${loginUrl}`,
      secMsg: `Platform: My Health Care Live (${baseUrl}) | Account: ${doctor.email} | Changed At: ${changedAtText}. If you did not perform this password change, please contact My Health Care Live support immediately.`,
      date: changedAt.toLocaleDateString(),
    };

    return {
      success: true,
      message: "Password changed successfully",
      email: doctor.email,
      mailData,
    };
  }
}
