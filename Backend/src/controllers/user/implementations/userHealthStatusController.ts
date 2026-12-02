import { inject, injectable } from "inversify";
import { Request, Response } from "express";
import { HttpStatusCode } from "../../../utils/enum";
import IUserHealthStatusController from "../interfaces/IUserHealthStatusController";
import { MESSAGES } from "../../../utils/messages";

@injectable()
export default class UserHealthStatusController implements IUserHealthStatusController {
  constructor(
    // @inject("IUserHealthStatusService") private _healthStatusService: IUserHealthStatusService
  ) {}

  async checkHealthStatus(req: Request, res: Response): Promise<void> {
    try {
      res.status(HttpStatusCode.NOT_IMPLEMENTED).json({
        message: "This controller has been replaced by the shared AI insight service.",
      });
    } catch (err) {
      console.error("Error health status checkup with AI:", err);
      res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
        message: MESSAGES.server.serverError,
      });
    }
  }
}
