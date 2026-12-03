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

const optionalText = (maxLength: number) =>
  z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    z.string().trim().min(1).max(maxLength).optional()
  );

const userHealthInsightSchema = z
  .object({
    mode: z.enum(["basic", "advanced"]),
    heightCm: z.number().finite().min(30).max(300),
    weightKg: z.number().finite().min(2).max(650),
    age: z.number().int().min(0).max(125),
    gender: z.enum(["female", "male", "non-binary", "prefer-not-to-say"]),
    bloodSugar: optionalText(50),
    bloodPressure: optionalText(50),
    symptoms: optionalText(500),
    healthConditions: optionalText(500),
    goal: optionalText(500),
  })
  .strict();

const doctorConsultationInsightSchema = z
  .object({
    clinicalQuestion: z.string().trim().min(5).max(1000),
    patientSummary: optionalText(1500),
    presentingConcern: optionalText(1000),
    relevantHistory: optionalText(1500),
    examinationFindings: optionalText(1500),
    investigations: optionalText(1500),
    currentMedications: optionalText(1000),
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
