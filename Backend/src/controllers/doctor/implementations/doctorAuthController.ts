import { NextFunction, Request, Response } from "express";
import IDoctorAuthController from "../interfaces/IDoctorAuthController";
import { inject, injectable } from "inversify";
import IDoctorAuthService from "../../../services/doctor/interfaces/IDoctorAuthServices";
import { HttpStatusCode } from "../../../utils/enum";
import { MESSAGES } from "../../../utils/messages";
import { HttpException } from "../../../utils/http.exception";
import { getCookieOptions, getClearCookieOptions } from "../../../utils/cookieHelper";

interface MulterFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

type MulterFiles = {
  [fieldname: string]: MulterFile[];
};

@injectable()
export default class DoctorAuthController implements IDoctorAuthController {
  constructor(
    @inject("IDoctorAuthService") private _doctorAuthService: IDoctorAuthService
  ) {}

  async doctorLogin(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;
      console.log("email and password is",email,password);
      const result = await this._doctorAuthService.login({
        email,
        password,
      });

          console.log("result doctor is",result);

      if (!result) {
        res
          .status(HttpStatusCode.BAD_REQUEST)
          .json({ msg: "Envalid credentials" });
        return;
      }

     

      res.cookie("refreshToken", result.refreshToken, getCookieOptions());

      res.cookie("accessToken", result.accessToken, getCookieOptions());

      res.cookie("doctorEmail", result.doctor.email, getCookieOptions());

      res
        .status(HttpStatusCode.OK)
        .json({ message: result.message, doctor: result.doctor, mailData: result.mailData  });
    } catch (error: unknown) {
        if (error instanceof HttpException) {
       res.status(error.status).json({
        message: error.message,          
        code: error.code || null,       
      });

      return
    }

    console.error("Login error:", error);
    res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      message: "Something went wrong. Please try again later.",
    });
      }
  };

   async doctorLogout(req: Request, res: Response): Promise<void> {
  try {
    res.clearCookie('refreshToken', getClearCookieOptions());

    res.clearCookie('accessToken', getClearCookieOptions());

    res.clearCookie('doctorEmail', getClearCookieOptions());

    res.status(HttpStatusCode.OK).json({ message: 'Logout successful' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({ message: MESSAGES.server.serverError });
  }
};




async doctorSignup(req: Request, res: Response): Promise<void> { 
  try {
    const { fullName, email, password, graduation, category, registerNo } = req.body;

    const parsedSpecializations: {
      title: string;
      certificate?: MulterFile;
    }[] = [];

    let i = 0;
    while (req.body[`specializations[${i}][title]`]) {
      parsedSpecializations.push({
        title: req.body[`specializations[${i}][title]`],
        certificate: (req.files as MulterFiles)?.[
          `specializations[${i}][certificate]`
        ]?.[0],
      });
      i++;
    }

    const doctor = {
      fullName,
      email,
      password,
      graduation,
      category,
      registerNo,
    };

    const registrationCertificateFile = (req.files as MulterFiles)?.registrationCertificate?.[0];
    const graduationCertificateFile = (req.files as MulterFiles)?.graduationCertificate?.[0];
    const verificationIdFile = (req.files as MulterFiles)?.verificationId?.[0];
    const profileFile = (req.files as MulterFiles)?.profile?.[0];

    const certificates = {
      registrationCertificate: registrationCertificateFile
        ? {
            buffer: registrationCertificateFile.buffer,
            originalname: registrationCertificateFile.originalname,
            mimetype: registrationCertificateFile.mimetype,
          }
        : undefined,
      graduationCertificate: graduationCertificateFile
        ? {
            buffer: graduationCertificateFile.buffer,
            originalname: graduationCertificateFile.originalname,
            mimetype: graduationCertificateFile.mimetype,
          }
        : undefined,
      verificationId: verificationIdFile
        ? {
            buffer: verificationIdFile.buffer,
            originalname: verificationIdFile.originalname,
            mimetype: verificationIdFile.mimetype,
          }
        : undefined,
      profile: profileFile
        ? {
            buffer: profileFile.buffer,
            originalname: profileFile.originalname,
            mimetype: profileFile.mimetype,
          }
        : undefined,
    };

    const response = await this._doctorAuthService.signup(
      doctor,
      certificates,
      parsedSpecializations
    );

    console.log('signup response ', response);

    res.status(HttpStatusCode.CREATED).json(response); // Use service's full response {message, doctor}
  } catch (error) {
    console.error("Doctor signup controller error:", error); // Improved logging
    res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({ message: MESSAGES.server.serverError });
  }
};




  async verifyOtp(req: Request, res: Response): Promise<void> {
    try {
      const { otp, email } = req.body;


      const otpRecord = await this._doctorAuthService.verifyOtp(email, otp);
      res.status(HttpStatusCode.OK).json({ otp, email });
    } catch (error: unknown) {
    
    
        if (error instanceof HttpException) {
    
          res.status(error.status).json({ message: error.message, code: error.code });
          return;
        }
    
        res.status(HttpStatusCode.INTERNAL_SERVER_ERROR)
           .json({ message: MESSAGES.server.serverError });
      }
  }

  async resentOtp(req: Request, res: Response): Promise<void> {
    try {
      const { email } = req.query;
      if (!email || typeof email !== "string") {
        res
          .status(HttpStatusCode.BAD_REQUEST)
          .json({ msg: "Email is required" });
        throw new Error("Email is required");
      }

      const result = await this._doctorAuthService.resentOtp(email);
      res.status(HttpStatusCode.OK).json(result);
    } catch (error) {
      console.error(error);
      res
        .status(HttpStatusCode.INTERNAL_SERVER_ERROR)
        .json({ message: MESSAGES.server.serverError });
    }
  }

  async refreshToken(req: Request, res: Response): Promise<void> {
    try {
         const { refreshToken } = req.cookies;
   
         if (!refreshToken) {

           res
             .status(HttpStatusCode.FORBIDDEN)
             .json({ msg: "refresh token not found" });
           return;
         }
   
         const result = await this._doctorAuthService.refreshToken(refreshToken);
   
   
         if (!result) {
           res
             .status(HttpStatusCode.UNAUTHORIZED)
             .json({ msg: "Refresh token expired" });
           return;
         }
   
         const { accessToken } = result;
   
   
         res.cookie("accessToken", accessToken, getCookieOptions());
   
         res.status(HttpStatusCode.OK).json(result);
    } catch (error) {
      console.log(error);
      res 
        .status(HttpStatusCode.INTERNAL_SERVER_ERROR)
        .json({ message: MESSAGES.server.serverError });
    }
  }

  async forgotPassword(req: Request, res: Response): Promise<void> {
    try {
      const email =
        typeof req.body?.email === "string"
          ? req.body.email
          : typeof req.query?.email === "string"
            ? req.query.email
            : "";

      const originHeader =
        typeof req.headers.origin === "string" ? req.headers.origin : undefined;

      const result = await this._doctorAuthService.forgotPassword(
        email,
        originHeader
      );
      res.status(HttpStatusCode.OK).json(result);
    } catch (error: unknown) {
      if (error instanceof HttpException) {
        res.status(error.status).json({
          message: error.message,
          code: error.code || null,
        });
        return;
      }

      console.error("Doctor forgotPassword error:", error);
      res
        .status(HttpStatusCode.INTERNAL_SERVER_ERROR)
        .json({ message: MESSAGES.server.serverError });
    }
  }

  async verifyResetToken(req: Request, res: Response): Promise<void> {
    try {
      const token =
        typeof req.query?.token === "string" ? req.query.token : "";

      const result = await this._doctorAuthService.verifyResetToken(token);
      res.status(HttpStatusCode.OK).json(result);
    } catch (error: unknown) {
      if (error instanceof HttpException) {
        res.status(error.status).json({
          message: error.message,
          code: error.code || null,
        });
        return;
      }

      console.error("Doctor verifyResetToken error:", error);
      res
        .status(HttpStatusCode.INTERNAL_SERVER_ERROR)
        .json({ message: MESSAGES.server.serverError });
    }
  }

  async resetPassword(req: Request, res: Response): Promise<void> {
    try {
      const { token, newPassword, confirmPassword } = req.body || {};
      const originHeader =
        typeof req.headers.origin === "string" ? req.headers.origin : undefined;

      const result = await this._doctorAuthService.resetPassword(
        token,
        newPassword,
        confirmPassword,
        originHeader
      );

      res.status(HttpStatusCode.OK).json(result);
    } catch (error: unknown) {
      if (error instanceof HttpException) {
        res.status(error.status).json({
          message: error.message,
          code: error.code || null,
        });
        return;
      }

      console.error("Doctor resetPassword error:", error);
      res
        .status(HttpStatusCode.INTERNAL_SERVER_ERROR)
        .json({ message: MESSAGES.server.serverError });
    }
  }

  // async getRefreshToken(
  //   req: Request,
  //   res: Response
  // ): Promise<void> {
  //   try {
  //     const refreshToken = req.cookies.refreshToken;
  //     res.status(HttpStatusCode.OK).json(refreshToken);
  //   } catch (error) {
  //     console.log(error);
  //     res
  //       .status(HttpStatusCode.INTERNAL_SERVER_ERROR)
  //       .json({ message: MESSAGES.server.serverError });
  //   }
  // }
}
