export type UserHealthInsightInput = {
  mode: "basic" | "advanced";
  heightCm: number;
  weightKg: number;
  age: number;
  gender: "female" | "male" | "non-binary" | "prefer-not-to-say";
  bloodSugar?: string;
  bloodPressure?: string;
  symptoms?: string;
  healthConditions?: string;
  goal?: string;
};

export type DoctorConsultationInsightInput = {
  clinicalQuestion: string;
  patientSummary?: string;
  presentingConcern?: string;
  relevantHistory?: string;
  examinationFindings?: string;
  investigations?: string;
  currentMedications?: string;
};

export default interface IAiInsightService {
  generateUserHealthInsight(input: UserHealthInsightInput): Promise<string>;
  generateDoctorConsultationInsight(
    input: DoctorConsultationInsightInput
  ): Promise<string>;
}
