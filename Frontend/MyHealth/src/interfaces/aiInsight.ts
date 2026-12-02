export type HealthInsightMode = "basic" | "advanced";

export interface UserHealthInsightInput {
  mode: HealthInsightMode;
  heightCm: number;
  weightKg: number;
  age: number;
  gender: "female" | "male" | "non-binary" | "prefer-not-to-say";
  bloodSugar?: string;
  bloodPressure?: string;
  symptoms?: string;
  healthConditions?: string;
  goal?: string;
}

export interface DoctorConsultationInsightInput {
  clinicalQuestion: string;
  patientSummary?: string;
  presentingConcern?: string;
  relevantHistory?: string;
  examinationFindings?: string;
  investigations?: string;
  currentMedications?: string;
}

export interface HealthInsightResponse {
  data: string;
}
