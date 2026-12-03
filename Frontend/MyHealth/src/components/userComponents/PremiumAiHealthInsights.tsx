import { FormEvent, useState } from "react";
import { FaCheckCircle, FaStar } from "react-icons/fa";
import { FaArrowRight, FaBrain, FaHeartPulse, FaShieldHeart, FaSpinner } from "react-icons/fa6";
import { checkHealthStatus } from "../../api/user/userApi";
import { UserHealthInsightInput } from "../../interfaces/aiInsight";

type FormState = Omit<UserHealthInsightInput, "heightCm" | "weightKg" | "age" | "gender"> & {
  heightCm: string;
  weightKg: string;
  age: string;
  gender: UserHealthInsightInput["gender"] | "";
};

const initialForm: FormState = { mode: "basic", heightCm: "", weightKg: "", age: "", gender: "", bloodSugar: "", bloodPressure: "", symptoms: "", healthConditions: "", goal: "" };

const getErrorMessage = (error: unknown) => {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = (error as { response?: { data?: { error?: { message?: string } } } }).response;
    return response?.data?.error?.message ?? "We could not prepare your insights right now. Please try again.";
  }
  return "We could not prepare your insights right now. Please try again.";
};

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => <label className="block text-sm font-semibold text-slate-700"><span className="mb-2 block">{label}</span>{children}</label>;
const fieldClass = "w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10";

const PremiumAiHealthInsights = () => {
  const [form, setForm] = useState<FormState>(initialForm);
  const [result, setResult] = useState<string>();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.heightCm || !form.weightKg || !form.age || !form.gender) {
      setError("Add your height, weight, age, and gender to continue.");
      return;
    }
    setError(undefined);
    setResult(undefined);
    const bloodSugar = form.bloodSugar?.trim();
    const bloodPressure = form.bloodPressure?.trim();
    const symptoms = form.symptoms?.trim();
    const healthConditions = form.healthConditions?.trim();
    const goal = form.goal?.trim();
    const input: UserHealthInsightInput = { mode: form.mode, heightCm: Number(form.heightCm), weightKg: Number(form.weightKg), age: Number(form.age), gender: form.gender, ...(bloodSugar && { bloodSugar }), ...(bloodPressure && { bloodPressure }), ...(symptoms && { symptoms }), ...(healthConditions && { healthConditions }), ...(goal && { goal }) };
    setLoading(true);
    try {
      const response = await checkHealthStatus(input);
      setResult(response.data);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#f6fbfa] px-4 py-8 text-slate-900 sm:px-6 lg:px-10">
      <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden"><div className="absolute -top-40 left-1/2 h-[34rem] w-[34rem] -translate-x-1/2 rounded-full bg-teal-300/20 blur-3xl" /><div className="absolute right-0 top-1/3 h-80 w-80 rounded-full bg-cyan-300/20 blur-3xl" /></div>
      <div className="relative z-10 mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div><div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white/80 px-3 py-1.5 text-xs font-bold tracking-wide text-teal-700 shadow-sm"><FaStar />PERSONAL HEALTH INTELLIGENCE</div><h1 className="max-w-2xl text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">Understand your health, <span className="text-teal-600">with more clarity.</span></h1><p className="mt-3 max-w-xl text-base leading-7 text-slate-600">A private wellness check-in that turns your vital details into calm, practical next steps.</p></div>
          <div className="grid grid-cols-2 gap-3 text-sm"><div className="rounded-2xl border border-white bg-white/80 px-4 py-3 shadow-sm"><FaShieldHeart className="mb-2 text-lg text-teal-600" /><p className="font-semibold">Private by design</p><p className="mt-1 text-xs text-slate-500">Only what you choose to share.</p></div><div className="rounded-2xl border border-white bg-white/80 px-4 py-3 shadow-sm"><FaHeartPulse className="mb-2 text-lg text-rose-500" /><p className="font-semibold">Not medical advice</p><p className="mt-1 text-xs text-slate-500">A helpful starting point.</p></div></div>
        </header>

        <div className="grid gap-6 xl:grid-cols-[1.15fr_.85fr]">
          <section className="overflow-hidden rounded-[28px] border border-white/80 bg-white/90 shadow-[0_24px_60px_-35px_rgba(15,118,110,.45)] backdrop-blur">
            <div className="border-b border-slate-100 p-5 sm:p-7"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm font-bold text-slate-900">Your wellness check-in</p><p className="mt-1 text-sm text-slate-500">Complete the essentials first. Advanced context is optional.</p></div><div className="inline-flex rounded-xl bg-slate-100 p-1"><button type="button" onClick={() => setField("mode", "basic")} className={`rounded-lg px-3 py-2 text-xs font-bold transition ${form.mode === "basic" ? "bg-white text-teal-700 shadow-sm" : "text-slate-500"}`}>Essential</button><button type="button" onClick={() => setField("mode", "advanced")} className={`rounded-lg px-3 py-2 text-xs font-bold transition ${form.mode === "advanced" ? "bg-teal-600 text-white shadow-sm" : "text-slate-500"}`}>In-depth</button></div></div></div>
            <form onSubmit={submit} className="p-5 sm:p-7"><div className="grid gap-4 sm:grid-cols-2"><Field label="Height"><div className="relative"><input required min="30" max="300" type="number" value={form.heightCm} onChange={(event) => setField("heightCm", event.target.value)} placeholder="167" className={fieldClass} /><span className="absolute right-4 top-3.5 text-xs font-semibold text-slate-400">cm</span></div></Field><Field label="Weight"><div className="relative"><input required min="2" max="650" type="number" value={form.weightKg} onChange={(event) => setField("weightKg", event.target.value)} placeholder="65" className={fieldClass} /><span className="absolute right-4 top-3.5 text-xs font-semibold text-slate-400">kg</span></div></Field><Field label="Age"><input required min="0" max="125" type="number" value={form.age} onChange={(event) => setField("age", event.target.value)} placeholder="32" className={fieldClass} /></Field><Field label="Gender"><select required value={form.gender} onChange={(event) => setField("gender", event.target.value as FormState["gender"])} className={fieldClass}><option value="">Choose an option</option><option value="female">Female</option><option value="male">Male</option><option value="non-binary">Non-binary</option><option value="prefer-not-to-say">Prefer not to say</option></select></Field><Field label="Blood sugar · optional"><input maxLength={50} value={form.bloodSugar} onChange={(event) => setField("bloodSugar", event.target.value)} placeholder="e.g. 95 mg/dL" className={fieldClass} /></Field><Field label="Blood pressure · optional"><input maxLength={50} value={form.bloodPressure} onChange={(event) => setField("bloodPressure", event.target.value)} placeholder="e.g. 120/80 mmHg" className={fieldClass} /></Field></div>
              {form.mode === "advanced" && <div className="mt-5 rounded-2xl border border-teal-100 bg-teal-50/50 p-4"><div className="mb-4 flex items-center gap-2 text-sm font-bold text-teal-900"><FaBrain className="text-teal-600" />Help us personalize the discussion</div><div className="grid gap-4 sm:grid-cols-2"><Field label="Symptoms or concerns"><textarea maxLength={500} value={form.symptoms} onChange={(event) => setField("symptoms", event.target.value)} rows={4} placeholder="What has been on your mind?" className={`${fieldClass} resize-none`} /></Field><Field label="Known conditions"><textarea maxLength={500} value={form.healthConditions} onChange={(event) => setField("healthConditions", event.target.value)} rows={4} placeholder="Only if you wish to share" className={`${fieldClass} resize-none`} /></Field><Field label="Wellness goal"><textarea maxLength={500} value={form.goal} onChange={(event) => setField("goal", event.target.value)} rows={3} placeholder="e.g. build a sustainable routine" className={`${fieldClass} resize-none`} /></Field></div></div>}
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center"><button disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-slate-900/15 transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60">{loading ? <FaSpinner className="animate-spin" /> : <FaStar />}{loading ? "Creating your overview..." : "Generate my insights"}<FaArrowRight /></button><p className="text-xs leading-5 text-slate-500">For general wellness information only. For urgent symptoms, contact emergency services or a qualified clinician.</p></div>
            </form>
          </section>

          <section className="overflow-hidden rounded-[28px] border border-white bg-white/95 shadow-[0_24px_60px_-35px_rgba(15,118,110,.32)]"><div className="flex items-center justify-between border-b border-teal-100 bg-gradient-to-r from-teal-50 to-cyan-50 px-6 py-5"><div><p className="text-sm font-bold text-slate-900">Your insight brief</p><p className="mt-1 text-xs text-slate-500">Generated just for this check-in</p></div><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-cyan-500 text-white shadow-lg shadow-teal-500/20"><FaBrain /></div></div>{error && <div className="m-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}{result ? <pre className="max-h-[680px] overflow-y-auto whitespace-pre-wrap break-words p-6 font-sans text-sm leading-7 text-slate-700">{result}</pre> : <div className="flex min-h-[420px] flex-col justify-between p-6"><div className="space-y-4"><div className="h-2 w-24 rounded-full bg-teal-400" /><div className="h-6 w-3/4 rounded-md bg-slate-100" /><div className="h-4 w-full rounded-md bg-slate-100" /><div className="h-4 w-5/6 rounded-md bg-slate-100" /><div className="h-24 rounded-2xl border border-teal-100 bg-teal-50/60" /></div><div className="rounded-2xl border border-teal-100 bg-teal-50 p-4"><div className="flex items-center gap-2 text-sm font-bold text-teal-800"><FaCheckCircle />Clear next steps, not scary answers</div><p className="mt-2 text-xs leading-5 text-teal-700">Your report will focus on your wellness priorities, practical habits, and useful topics to discuss with a professional.</p></div></div>}</section>
        </div>
      </div>
    </main>
  );
};

export default PremiumAiHealthInsights;
