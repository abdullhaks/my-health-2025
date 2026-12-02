import { NextFunction, Request, Response } from "express";

export default interface IAiInsightController {
  generateUserHealthInsight(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void>;
  generateDoctorConsultationInsight(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void>;
}
