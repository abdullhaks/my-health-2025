import { NextFunction, Request, Response } from "express";
import { inject, injectable } from "inversify";
import { z } from "zod";
import IAiInsightService, {
  DoctorConsultationInsightInput,
  UserHealthInsightInput,
} from "../../../services/common/interfaces/IAiInsightService";
import { HttpStatusCode } from "../../../utils/enum";
import { createError } from "../../../middlewares/common/errorMiddleware";
import IAiInsightController from "../interfaces/IAiInsightController";

const optionalText = z.string().trim().min(1).max(500).optional();

const userHealthInsightSchema = z
  .object({
    mode: z.enum(["basic", "advanced"]),
    heightCm: z.number().finite().min(30).max(300),
    weightKg: z.number().finite().min(2).max(650),
    age: z.number().int().min(0).max(125),
    gender: z.enum(["female", "male", "non-binary", "prefer-not-to-say"]),
    bloodSugar: z.string().trim().min(1).max(50).optional(),
    bloodPressure: z.string().trim().min(1).max(50).optional(),
    symptoms: optionalText,
    healthConditions: optionalText,
    goal: optionalText,
  })
  .strict();

const doctorConsultationInsightSchema = z
  .object({
    clinicalQuestion: z.string().trim().min(5).max(1000),
    patientSummary: z.string().trim().min(1).max(1500).optional(),
    presentingConcern: z.string().trim().min(1).max(1000).optional(),
    relevantHistory: z.string().trim().min(1).max(1500).optional(),
    examinationFindings: z.string().trim().min(1).max(1500).optional(),
    investigations: z.string().trim().min(1).max(1500).optional(),
    currentMedications: z.string().trim().min(1).max(1000).optional(),
  })
  .strict();

@injectable()
export default class AiInsightController implements IAiInsightController {
  constructor(
    @inject("IAiInsightService") private readonly aiInsightService: IAiInsightService
  ) {}

  async generateUserHealthInsight(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const parsed = userHealthInsightSchema.safeParse(req.body);
      if (!parsed.success) {
        throw createError(
          HttpStatusCode.BAD_REQUEST,
          "Invalid health insight request.",
          "INVALID_AI_INSIGHT_REQUEST"
        );
      }

      const data = await this.aiInsightService.generateUserHealthInsight(
        parsed.data as UserHealthInsightInput
      );
      res.status(HttpStatusCode.OK).json({ data });
    } catch (error) {
      next(error);
    }
  }

  async generateDoctorConsultationInsight(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const parsed = doctorConsultationInsightSchema.safeParse(req.body);
      if (!parsed.success) {
        throw createError(
          HttpStatusCode.BAD_REQUEST,
          "Invalid consultation insight request.",
          "INVALID_AI_INSIGHT_REQUEST"
        );
      }

      const data = await this.aiInsightService.generateDoctorConsultationInsight(
        parsed.data as DoctorConsultationInsightInput
      );
      res.status(HttpStatusCode.OK).json({ data });
    } catch (error) {
      next(error);
    }
  }
}
