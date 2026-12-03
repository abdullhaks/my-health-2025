import { FormEvent, PointerEvent, useRef, useState } from "react";
import { FaBrain, FaChevronDown, FaChevronUp, FaGripLines, FaSpinner, FaTimes } from "react-icons/fa";
import { generateConsultationInsight } from "../../api/doctor/doctorApi";
import { DoctorConsultationInsightInput } from "../../interfaces/aiInsight";

type PanelProps = { onClose: () => void };
type Position = { x: number; y: number };

const fields: Array<{ key: keyof Omit<DoctorConsultationInsightInput, "clinicalQuestion">; label: string; placeholder: string }> = [
  { key: "presentingConcern", label: "Presenting concern", placeholder: "Onset, severity, progression" },
  { key: "relevantHistory", label: "Relevant history", placeholder: "Conditions, allergies, risks" },
  { key: "examinationFindings", label: "Findings", placeholder: "Vitals and pertinent findings" },
  { key: "investigations", label: "Investigations", placeholder: "Labs, imaging, results" },
];

const getErrorMessage = (error: unknown) => {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = (error as { response?: { data?: { error?: { message?: string } } } }).response;
    return response?.data?.error?.message ?? "Unable to prepare clinical support right now.";
  }
  return "Unable to prepare clinical support right now.";
};

const DoctorConsultationAssistantPanel = ({ onClose }: PanelProps) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ offsetX: number; offsetY: number } | null>(null);
  const [position, setPosition] = useState<Position>();
  const [collapsed, setCollapsed] = useState(false);
  const [form, setForm] = useState<DoctorConsultationInsightInput>({ clinicalQuestion: "" });
  const [result, setResult] = useState<string>();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  const update = (key: keyof DoctorConsultationInsightInput, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (window.innerWidth < 640 || !panelRef.current) return;
    const rect = panelRef.current.getBoundingClientRect();
    dragRef.current = { offsetX: event.clientX - rect.left, offsetY: event.clientY - rect.top };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const drag = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current || !panelRef.current) return;
    const rect = panelRef.current.getBoundingClientRect();
    setPosition({
      x: Math.max(12, Math.min(event.clientX - dragRef.current.offsetX, window.innerWidth - rect.width - 12)),
      y: Math.max(72, Math.min(event.clientY - dragRef.current.offsetY, window.innerHeight - rect.height - 12)),
    });
  };

  const finishDrag = () => {
    dragRef.current = null;
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const clinicalQuestion = form.clinicalQuestion.trim();
    if (clinicalQuestion.length < 5) {
      setError("Add a focused clinical question before generating support.");
      return;
    }

    setError(undefined);
    setLoading(true);
    try {
      const input: DoctorConsultationInsightInput = {
        clinicalQuestion,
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
    <aside
      ref={panelRef}
      style={position ? { left: position.x, top: position.y } : undefined}
      className={`fixed z-50 w-[calc(100vw-1.5rem)] max-w-[430px] overflow-hidden rounded-[24px] border border-white/30 bg-slate-950/95 text-slate-100 shadow-2xl shadow-slate-950/50 backdrop-blur-xl sm:top-20 sm:right-6 sm:w-[430px] ${position ? "right-auto" : ""}`}
      aria-label="Consultation assistant"
    >
      <style>{`.consultation-copilot-scroll { scrollbar-width: none; -ms-overflow-style: none; } .consultation-copilot-scroll::-webkit-scrollbar { display: none; }`}</style>
      <div
        onPointerDown={startDrag}
        onPointerMove={drag}
        onPointerUp={finishDrag}
        className="flex cursor-grab touch-none items-center gap-3 border-b border-white/10 bg-gradient-to-r from-violet-600/25 to-cyan-400/10 px-4 py-3 active:cursor-grabbing"
      >
        <FaGripLines className="text-slate-400" />
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500 text-white shadow-lg shadow-violet-600/30"><FaBrain /></div>
        <div className="min-w-0 flex-1"><p className="text-sm font-semibold">Consultation copilot</p><p className="text-[11px] text-slate-400">Session-only clinical support</p></div>
        <button type="button" onPointerDown={(event) => event.stopPropagation()} onClick={() => setCollapsed((value) => !value)} className="rounded-lg p-2 text-slate-300 hover:bg-white/10" aria-label={collapsed ? "Expand assistant" : "Collapse assistant"}>{collapsed ? <FaChevronDown /> : <FaChevronUp />}</button>
        <button type="button" onPointerDown={(event) => event.stopPropagation()} onClick={onClose} className="rounded-lg p-2 text-slate-300 hover:bg-white/10" aria-label="Close assistant"><FaTimes /></button>
      </div>

      {!collapsed && <div className="consultation-copilot-scroll max-h-[min(680px,calc(100vh-7rem))] overflow-y-auto p-4">
        <div className="mb-4 rounded-xl border border-amber-300/15 bg-amber-300/10 px-3 py-2 text-xs leading-5 text-amber-100">Do not add identifiers. Verify all generated content against the patient record and local protocol.</div>
        <form onSubmit={submit} className="space-y-3">
          <label className="block text-xs font-medium text-slate-300">Clinical question<textarea required minLength={5} maxLength={1000} value={form.clinicalQuestion} onChange={(event) => update("clinicalQuestion", event.target.value)} rows={3} placeholder="What would you like to review?" className="mt-1.5 w-full resize-none rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20" /></label>
          <div className="grid grid-cols-2 gap-3">{fields.map((field) => <label key={field.key} className="text-xs font-medium text-slate-300">{field.label}<textarea maxLength={field.key === "relevantHistory" || field.key === "examinationFindings" || field.key === "investigations" ? 1500 : 1000} value={form[field.key] ?? ""} onChange={(event) => update(field.key, event.target.value)} rows={3} placeholder={field.placeholder} className="mt-1.5 w-full resize-none rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white outline-none placeholder:text-slate-500 focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20" /></label>)}</div>
          <details className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-slate-300"><summary className="cursor-pointer font-medium">Add more context</summary><div className="mt-3 space-y-3"><label className="block">Patient summary<textarea maxLength={1500} value={form.patientSummary ?? ""} onChange={(event) => update("patientSummary", event.target.value)} rows={2} className="mt-1 w-full resize-none rounded-lg border border-white/10 bg-white/5 p-2 text-xs text-white outline-none" /></label><label className="block">Current medications<textarea maxLength={1000} value={form.currentMedications ?? ""} onChange={(event) => update("currentMedications", event.target.value)} rows={2} className="mt-1 w-full resize-none rounded-lg border border-white/10 bg-white/5 p-2 text-xs text-white outline-none" /></label></div></details>
          <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-900/30 transition hover:from-violet-400 hover:to-indigo-400 disabled:opacity-60">{loading ? <FaSpinner className="animate-spin" /> : <FaBrain />}{loading ? "Synthesizing support..." : "Generate clinical support"}</button>
        </form>
        {error && <p className="mt-3 rounded-lg bg-red-500/15 p-3 text-xs text-red-100">{error}</p>}
        {result && <section className="mt-4 rounded-xl border border-cyan-300/15 bg-cyan-300/[0.06]"><div className="border-b border-white/10 px-3 py-2 text-xs font-semibold text-cyan-100">Clinical support draft</div><pre className="max-h-64 overflow-y-auto whitespace-pre-wrap break-words p-3 font-sans text-xs leading-5 text-slate-200">{result}</pre></section>}
      </div>}
    </aside>
  );
};

export default DoctorConsultationAssistantPanel;
