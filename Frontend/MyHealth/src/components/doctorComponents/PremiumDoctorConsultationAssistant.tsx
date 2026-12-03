import { FormEvent, useState } from "react";
import { FaCheckCircle, FaSpinner, FaStar } from "react-icons/fa";
import { FaArrowRight, FaBrain, FaNotesMedical, FaShieldHeart } from "react-icons/fa6";
import { generateConsultationInsight } from "../../api/doctor/doctorApi";
import { DoctorConsultationInsightInput } from "../../interfaces/aiInsight";

const fields: Array<{ key: keyof Omit<DoctorConsultationInsightInput, "clinicalQuestion">; label: string; hint: string; maxLength: number }> = [
  { key: "patientSummary", label: "Patient summary", hint: "De-identified context only", maxLength: 1500 },
  { key: "presentingConcern", label: "Presenting concern", hint: "Onset, severity, progression", maxLength: 1000 },
  { key: "relevantHistory", label: "Relevant history", hint: "Conditions, allergies, risk factors", maxLength: 1500 },
  { key: "examinationFindings", label: "Examination findings", hint: "Vitals and pertinent positives/negatives", maxLength: 1500 },
  { key: "investigations", label: "Investigations", hint: "Labs, imaging, or other findings", maxLength: 1500 },
  { key: "currentMedications", label: "Current medications", hint: "Medicines and adherence", maxLength: 1000 },
];

const inputClass = "mt-2 w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/10";

const getErrorMessage = (error: unknown) => {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = (error as { response?: { data?: { error?: { message?: string } } } }).response;
    return response?.data?.error?.message ?? "Unable to prepare clinical support right now.";
  }
  return "Unable to prepare clinical support right now.";
};

const PremiumDoctorConsultationAssistant = () => {
  const [form, setForm] = useState<DoctorConsultationInsightInput>({ clinicalQuestion: "" });
  const [result, setResult] = useState<string>();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const update = (key: keyof DoctorConsultationInsightInput, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const clinicalQuestion = form.clinicalQuestion.trim();
    if (clinicalQuestion.length < 5) { setError("Add a focused clinical question before generating support."); return; }
    setError(undefined); setResult(undefined); setLoading(true);
    try {
      const input: DoctorConsultationInsightInput = { clinicalQuestion, ...(form.patientSummary?.trim() && { patientSummary: form.patientSummary.trim() }), ...(form.presentingConcern?.trim() && { presentingConcern: form.presentingConcern.trim() }), ...(form.relevantHistory?.trim() && { relevantHistory: form.relevantHistory.trim() }), ...(form.examinationFindings?.trim() && { examinationFindings: form.examinationFindings.trim() }), ...(form.investigations?.trim() && { investigations: form.investigations.trim() }), ...(form.currentMedications?.trim() && { currentMedications: form.currentMedications.trim() }) };
      const response = await generateConsultationInsight(input); setResult(response.data);
    } catch (requestError) { setError(getErrorMessage(requestError)); } finally { setLoading(false); }
  };

  return <main className="min-h-full bg-[#f7f8ff] px-4 py-8 sm:px-7 lg:px-10"><div className="mx-auto max-w-7xl"><header className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end"><div><div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white px-3 py-1.5 text-xs font-bold tracking-wide text-violet-700 shadow-sm"><FaStar />CLINICAL DECISION SUPPORT</div><h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">A focused second set <span className="text-violet-600">of clinical eyes.</span></h1><p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">Organize the consultation context, surface evidence gaps, and prepare a clinician-reviewed support draft.</p></div><div className="flex gap-3"><div className="rounded-2xl border border-white bg-white px-4 py-3 shadow-sm"><FaShieldHeart className="mb-2 text-violet-600" /><p className="text-sm font-bold">Session-led</p><p className="mt-1 text-xs text-slate-500">Nothing is saved here.</p></div><div className="rounded-2xl border border-white bg-white px-4 py-3 shadow-sm"><FaNotesMedical className="mb-2 text-indigo-600" /><p className="text-sm font-bold">Clinician-reviewed</p><p className="mt-1 text-xs text-slate-500">Never a diagnosis.</p></div></div></header><div className="grid gap-6 xl:grid-cols-[1.15fr_.85fr]"><section className="rounded-[28px] border border-white bg-white p-5 shadow-[0_24px_60px_-35px_rgba(91,33,182,.3)] sm:p-7"><div className="mb-6 rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900">Use de-identified context only. Verify all output against the patient record, current evidence, and your local protocol.</div><form onSubmit={submit}><label className="block text-sm font-bold text-slate-800">Clinical question<textarea required minLength={5} maxLength={1000} rows={4} value={form.clinicalQuestion} onChange={(event) => update("clinicalQuestion", event.target.value)} placeholder="What would you like help framing or reviewing?" className={inputClass} /></label><div className="mt-5 grid gap-4 sm:grid-cols-2">{fields.map((field) => <label key={field.key} className="block text-sm font-bold text-slate-700">{field.label}<span className="ml-1 text-xs font-normal text-slate-400">{field.hint}</span><textarea maxLength={field.maxLength} rows={4} value={form[field.key] ?? ""} onChange={(event) => update(field.key, event.target.value)} placeholder={field.hint} className={inputClass} /></label>)}</div><button disabled={loading} className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-slate-900/15 transition hover:bg-violet-700 disabled:opacity-60">{loading ? <FaSpinner className="animate-spin" /> : <FaBrain />}{loading ? "Synthesizing support..." : "Generate clinical support"}<FaArrowRight /></button></form></section><section className="overflow-hidden rounded-[28px] border border-white bg-white shadow-[0_24px_60px_-35px_rgba(91,33,182,.3)]"><div className="flex items-center justify-between border-b border-violet-100 bg-gradient-to-r from-violet-50 to-indigo-50 px-6 py-5"><div><p className="text-sm font-bold text-slate-900">Clinical support draft</p><p className="mt-1 text-xs text-slate-500">A structured prompt for your clinical judgment</p></div><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 text-white shadow-lg shadow-violet-500/20"><FaBrain /></div></div>{error && <div className="m-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}{result ? <pre className="max-h-[710px] overflow-y-auto whitespace-pre-wrap break-words p-6 font-sans text-sm leading-7 text-slate-700">{result}</pre> : <div className="flex min-h-[470px] flex-col justify-between p-6"><div className="space-y-4"><div className="h-2 w-24 rounded-full bg-violet-400" /><div className="h-6 w-4/5 rounded-md bg-slate-100" /><div className="h-4 w-full rounded-md bg-slate-100" /><div className="h-4 w-5/6 rounded-md bg-slate-100" /><div className="h-28 rounded-2xl border border-violet-100 bg-violet-50/70" /></div><div className="rounded-2xl border border-violet-100 bg-violet-50 p-4"><div className="flex items-center gap-2 text-sm font-bold text-violet-800"><FaCheckCircle />Structured support, not prescriptive answers</div><p className="mt-2 text-xs leading-5 text-violet-700">The draft can surface red flags, evidence gaps, targeted questions, and documentation points for your review.</p></div></div>}</section></div></div></main>;
};

export default PremiumDoctorConsultationAssistant;
