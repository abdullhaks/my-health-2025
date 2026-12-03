import { FormEvent, useState } from "react";
import { FaExclamationTriangle, FaNotesMedical, FaSpinner } from "react-icons/fa";
import { generateConsultationInsight } from "../../api/doctor/doctorApi";
import { DoctorConsultationInsightInput } from "../../interfaces/aiInsight";

const fields: Array<{ key: keyof Omit<DoctorConsultationInsightInput, "clinicalQuestion">; label: string; placeholder: string }> = [
  { key: "patientSummary", label: "Patient summary", placeholder: "De-identified age group, relevant background, and care setting" },
  { key: "presentingConcern", label: "Presenting concern", placeholder: "Chief concern, onset, and progression" },
  { key: "relevantHistory", label: "Relevant history", placeholder: "Comorbidities, allergies, family or social history" },
  { key: "examinationFindings", label: "Examination findings", placeholder: "Vitals and pertinent positive/negative findings" },
  { key: "investigations", label: "Investigations", placeholder: "Available lab, imaging, or other results" },
  { key: "currentMedications", label: "Current medications", placeholder: "Medication list and adherence information" },
];

const getErrorMessage = (error: unknown) => {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = (error as { response?: { data?: { error?: { message?: string } } } }).response;
    return response?.data?.error?.message ?? "Unable to generate consultation support right now.";
  }
  return "Unable to generate consultation support right now.";
};

const DoctorConsultationAssistant = () => {
  const [form, setForm] = useState<DoctorConsultationInsightInput>({ clinicalQuestion: "" });
  const [result, setResult] = useState<string>();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  const update = (key: keyof DoctorConsultationInsightInput, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(undefined);
    setResult(undefined);
    if (form.clinicalQuestion.trim().length < 5) {
      setError("Add a focused clinical question of at least five characters.");
      return;
    }

    setLoading(true);
    try {
      const input: DoctorConsultationInsightInput = {
        clinicalQuestion: form.clinicalQuestion.trim(),
        ...(form.patientSummary?.trim() && { patientSummary: form.patientSummary.trim() }),
        ...(form.presentingConcern?.trim() && { presentingConcern: form.presentingConcern.trim() }),
        ...(form.relevantHistory?.trim() && { relevantHistory: form.relevantHistory.trim() }),
        ...(form.examinationFindings?.trim() && { examinationFindings: form.examinationFindings.trim() }),
        ...(form.investigations?.trim() && { investigations: form.investigations.trim() }),
        ...(form.currentMedications?.trim() && { currentMedications: form.currentMedications.trim() }),
      };
      const response = await generateConsultationInsight(input);
      setResult(response.data);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-full bg-gradient-to-br from-slate-50 via-violet-50 to-purple-100 p-4 sm:p-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8"><div className="flex items-center gap-3"><FaNotesMedical className="text-4xl text-purple-700" /><div><h1 className="text-3xl font-bold text-slate-900">Consultation Assistant</h1><p className="mt-1 text-slate-600">Structured clinical decision support for your consultation workflow.</p></div></div></header>
        <div className="mb-6 rounded-xl border-l-4 border-amber-500 bg-amber-50 p-4 text-sm text-amber-900"><FaExclamationTriangle className="mr-2 inline" />Use only de-identified clinical context. This assistant does not diagnose or prescribe; verify every suggestion against the patient record, local protocol, and current evidence.</div>
        <form onSubmit={submit} className="rounded-2xl bg-white p-5 shadow-xl sm:p-8">
          <label className="block text-sm font-semibold text-slate-800">Clinical question<textarea required minLength={5} maxLength={1000} value={form.clinicalQuestion} onChange={(event) => update("clinicalQuestion", event.target.value)} rows={3} placeholder="What would you like help framing or reviewing?" className="mt-2 w-full rounded-lg border p-3" /></label>
          <div className="mt-5 grid gap-5 md:grid-cols-2">{fields.map((field) => <label key={field.key} className="text-sm font-medium text-slate-700">{field.label}<textarea maxLength={field.key === "patientSummary" || field.key === "relevantHistory" || field.key === "examinationFindings" || field.key === "investigations" ? 1500 : 1000} value={form[field.key] ?? ""} onChange={(event) => update(field.key, event.target.value)} rows={4} placeholder={field.placeholder} className="mt-1 w-full rounded-lg border p-3" /></label>)}</div>
          <button disabled={loading} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-purple-700 px-6 py-3 font-bold text-white hover:bg-purple-800 disabled:opacity-60">{loading ? <FaSpinner className="animate-spin" /> : <FaNotesMedical />}{loading ? "Preparing support..." : "Generate consultation support"}</button>
        </form>
        {error && <div className="mt-6 rounded-xl border-l-4 border-red-500 bg-red-50 p-4 text-red-800"><FaExclamationTriangle className="mr-2 inline" />{error}</div>}
        {result && <section className="mt-6 rounded-2xl bg-white shadow-xl"><h2 className="rounded-t-2xl bg-purple-700 p-5 text-xl font-bold text-white">Clinical decision support draft</h2><pre className="whitespace-pre-wrap break-words p-5 font-sans text-sm leading-7 text-slate-700 sm:p-8">{result}</pre></section>}
      </div>
    </main>
  );
};

export default DoctorConsultationAssistant;
