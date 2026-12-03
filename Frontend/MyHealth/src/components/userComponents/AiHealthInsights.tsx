import { FormEvent, useState } from "react";
import { FaExclamationTriangle, FaHeartbeat, FaInfoCircle, FaSpinner } from "react-icons/fa";
import { checkHealthStatus } from "../../api/user/userApi";
import { UserHealthInsightInput } from "../../interfaces/aiInsight";

type FormState = Omit<UserHealthInsightInput, "heightCm" | "weightKg" | "age" | "gender"> & {
  heightCm: string;
  weightKg: string;
  age: string;
  gender: UserHealthInsightInput["gender"] | "";
};

const initialForm: FormState = {
  heightCm: "",
  weightKg: "",
  age: "",
  gender: "",
  bloodSugar: "",
  bloodPressure: "",
  symptoms: "",
  healthConditions: "",
  goal: "",
  mode: "basic",
};

const errorMessage = (error: unknown): string => {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = (error as { response?: { data?: { error?: { message?: string } } } }).response;
    return response?.data?.error?.message ?? "Unable to generate insights right now.";
  }
  return "Unable to generate insights right now. Please try again.";
};

const AiHealthInsights = () => {
  const [form, setForm] = useState<FormState>(initialForm);
  const [result, setResult] = useState<string>();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(undefined);
    setResult(undefined);
    if (!form.heightCm || !form.weightKg || !form.age || !form.gender) {
      setError("Height, weight, age, and gender are required.");
      return;
    }

    const bloodSugar = form.bloodSugar?.trim();
    const bloodPressure = form.bloodPressure?.trim();
    const symptoms = form.symptoms?.trim();
    const healthConditions = form.healthConditions?.trim();
    const goal = form.goal?.trim();

    const input: UserHealthInsightInput = {
      mode: form.mode,
      heightCm: Number(form.heightCm),
      weightKg: Number(form.weightKg),
      age: Number(form.age),
      gender: form.gender,
      ...(bloodSugar && { bloodSugar }),
      ...(bloodPressure && { bloodPressure }),
      ...(symptoms && { symptoms }),
      ...(healthConditions && { healthConditions }),
      ...(goal && { goal }),
    };

    setLoading(true);
    try {
      const response = await checkHealthStatus(input);
      setResult(response.data);
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4 sm:p-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 text-center">
          <FaHeartbeat className="mx-auto mb-3 text-5xl text-blue-600" />
          <h1 className="text-3xl font-bold text-slate-900">AI Health Insights</h1>
          <p className="mt-2 text-slate-600">Choose a basic status or a more detailed wellness discussion.</p>
        </header>

        <section className="overflow-hidden rounded-2xl bg-white shadow-xl">
          <div className="border-b bg-slate-50 p-4">
            {(["basic", "advanced"] as const).map((mode) => (
              <button key={mode} type="button" onClick={() => setField("mode", mode)} className={`mr-3 rounded-lg px-4 py-2 text-sm font-semibold ${form.mode === mode ? "bg-blue-600 text-white" : "bg-white text-slate-700 ring-1 ring-slate-200"}`}>
                {mode === "basic" ? "Basic status" : "Advanced insights"}
              </button>
            ))}
          </div>
          <div className="border-b border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><FaExclamationTriangle className="mr-2 inline" />General information only—not a diagnosis or treatment plan. Seek urgent care for severe or rapidly worsening symptoms.</div>
          <form onSubmit={submit} className="p-5 sm:p-8">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <label className="text-sm font-medium">Height (cm)<input required min="30" max="300" type="number" value={form.heightCm} onChange={(event) => setField("heightCm", event.target.value)} className="mt-1 w-full rounded-lg border p-3" /></label>
              <label className="text-sm font-medium">Weight (kg)<input required min="2" max="650" type="number" value={form.weightKg} onChange={(event) => setField("weightKg", event.target.value)} className="mt-1 w-full rounded-lg border p-3" /></label>
              <label className="text-sm font-medium">Age<input required min="0" max="125" type="number" value={form.age} onChange={(event) => setField("age", event.target.value)} className="mt-1 w-full rounded-lg border p-3" /></label>
              <label className="text-sm font-medium">Gender<select required value={form.gender} onChange={(event) => setField("gender", event.target.value as FormState["gender"])} className="mt-1 w-full rounded-lg border p-3"><option value="">Select</option><option value="female">Female</option><option value="male">Male</option><option value="non-binary">Non-binary</option><option value="prefer-not-to-say">Prefer not to say</option></select></label>
              <label className="text-sm font-medium">Blood sugar (optional)<input maxLength={50} value={form.bloodSugar} onChange={(event) => setField("bloodSugar", event.target.value)} className="mt-1 w-full rounded-lg border p-3" placeholder="e.g. 95 mg/dL" /></label>
              <label className="text-sm font-medium">Blood pressure (optional)<input maxLength={50} value={form.bloodPressure} onChange={(event) => setField("bloodPressure", event.target.value)} className="mt-1 w-full rounded-lg border p-3" placeholder="e.g. 120/80 mmHg" /></label>
            </div>
            {form.mode === "advanced" && <div className="mt-5 grid gap-5 sm:grid-cols-2"><label className="text-sm font-medium">Symptoms or concerns<textarea maxLength={500} value={form.symptoms} onChange={(event) => setField("symptoms", event.target.value)} rows={4} className="mt-1 w-full rounded-lg border p-3" /></label><label className="text-sm font-medium">Known conditions<textarea maxLength={500} value={form.healthConditions} onChange={(event) => setField("healthConditions", event.target.value)} rows={4} className="mt-1 w-full rounded-lg border p-3" /></label><label className="text-sm font-medium">Wellness goal<textarea maxLength={500} value={form.goal} onChange={(event) => setField("goal", event.target.value)} rows={4} className="mt-1 w-full rounded-lg border p-3" /></label></div>}
            <button disabled={loading} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-bold text-white disabled:opacity-60">{loading ? <FaSpinner className="animate-spin" /> : <FaHeartbeat />}{loading ? "Generating..." : "Generate insights"}</button>
          </form>
        </section>
        {error && <div className="mt-6 rounded-xl border-l-4 border-red-500 bg-red-50 p-4 text-red-800"><FaExclamationTriangle className="mr-2 inline" />{error}</div>}
        {result && <section className="mt-6 rounded-2xl bg-white shadow-xl"><h2 className="rounded-t-2xl bg-emerald-600 p-5 text-xl font-bold text-white">Your health insights</h2><pre className="whitespace-pre-wrap break-words p-5 font-sans text-sm leading-7 text-slate-700 sm:p-8">{result}</pre><p className="border-t bg-slate-50 p-4 text-xs text-slate-600"><FaInfoCircle className="mr-2 inline" />Discuss personal medical decisions with a qualified clinician.</p></section>}
      </div>
    </main>
  );
};

export default AiHealthInsights;
