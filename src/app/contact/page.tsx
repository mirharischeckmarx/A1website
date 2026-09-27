"use client";

import {
  useState,
  useEffect,
  useRef,
  useSyncExternalStore,
  FormEvent,
  Suspense,
  useCallback,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  CONTACT_LIMITS,
  CONTACT_TOPICS,
  validateContact,
  type ContactFieldErrors,
} from "@/lib/security/validate";
import {
  offices,
  PRIMARY_EMAIL,
  PRIMARY_PHONE,
  OFFICE_HOURS,
  telHref,
} from "@/data/offices";
import { STATS } from "@/data/site";

const ContactGlobe = dynamic(
  () => import("@/components/three/ContactGlobe"),
  { ssr: false, loading: () => null },
);
const NetworkMap = dynamic(
  () => import("@/components/ui/NetworkMap"),
  { ssr: false, loading: () => null },
);

/* ── Office data (single source of truth: src/data/offices.ts) ── */
const OFFICE_EMAIL = PRIMARY_EMAIL;

/** Phone number: tel: link for confirmed numbers, plain text for placeholders. */
function PhoneText({
  phone,
  placeholder,
  className,
}: {
  phone: string;
  placeholder: boolean;
  className?: string;
}) {
  if (placeholder) return <span className={className}>{phone}</span>;
  return (
    <a href={telHref(phone)} className={className}>
      {phone}
    </a>
  );
}

/* ── Email fallback: pre-filled message to the central inbox ── */
function buildMailto(f: { name: string; email: string; company: string; phone: string; topic: string; message: string }) {
  const subject = `Website enquiry${f.topic ? `: ${f.topic}` : ""}${f.name ? ` from ${f.name}` : ""}`;
  const lines = [
    f.message,
    "—",
    `Name: ${f.name}`,
    `Email: ${f.email}`,
    f.company && `Company: ${f.company}`,
    f.phone && `Phone: ${f.phone}`,
  ].filter(Boolean);
  return `mailto:${OFFICE_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
}

/* ── Timezone → nearest office (read once on the client) ── */
function detectOfficeFromTimezone(): number {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const offset = new Date().getTimezoneOffset();
    if (tz.startsWith("Asia/") && offset <= -300) return 0; // India
    if (tz.startsWith("Asia/Dubai") || tz.startsWith("Asia/Riyadh") || offset === -240) return 1; // UAE
    if (tz.startsWith("Africa/Johannesburg") || tz.startsWith("Africa/Harare")) return 2; // SA
    if (tz.startsWith("Africa/Nairobi") || tz.startsWith("Africa/Kampala")) return 3; // Kenya
    if (tz.startsWith("America/")) return 4; // USA
  } catch {
    // Fall through to default (India HQ)
  }
  return 0;
}
const noopSubscribe = () => () => {};
const serverOffice = () => 0;

type SubmitStatus = "idle" | "submitting" | "success" | "error";
type FieldName = "name" | "email" | "company" | "phone" | "topic" | "message" | "consent";

const EMPTY_FORM = {
  name: "",
  email: "",
  company: "",
  phone: "",
  topic: "",
  message: "",
  consent: false,
  website: "", // honeypot — must stay empty
};

export default function ContactPage() {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [submitError, setSubmitError] = useState("");
  const [errors, setErrors] = useState<ContactFieldErrors>({});
  const [pickedOffice, setPickedOffice] = useState<number | null>(null);
  const [focusOffice, setFocusOffice] = useState<number | undefined>(undefined);
  const renderedAt = useRef(0);
  const statusRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  // Smart office detection: nearest office from the visitor's timezone,
  // read as an external value (no setState-in-effect). A user click overrides it.
  const detectedOffice = useSyncExternalStore(
    noopSubscribe,
    detectOfficeFromTimezone,
    serverOffice,
  );
  const activeOffice = pickedOffice ?? detectedOffice;

  // Time-on-form spam check: remember when the form first mounted.
  useEffect(() => {
    renderedAt.current = Date.now();
  }, []);

  // Move focus to the success / error message so screen readers announce it.
  useEffect(() => {
    if (status === "success" || status === "error") statusRef.current?.focus();
  }, [status]);

  const handleOfficeSelect = useCallback((idx: number) => {
    setPickedOffice(idx);
  }, []);

  // When user clicks an office card — tell the globe to focus on it
  const handleOfficeClick = useCallback((idx: number) => {
    setPickedOffice(idx);
    setFocusOffice(idx);
    // Reset so the same office can be re-clicked
    setTimeout(() => setFocusOffice(undefined), 100);
  }, []);

  const update = <K extends keyof typeof EMPTY_FORM>(key: K, value: (typeof EMPTY_FORM)[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (key in errors) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key as FieldName];
        return next;
      });
    }
  };

  const focusFirstInvalid = (errs: ContactFieldErrors) => {
    const order: FieldName[] = ["name", "email", "company", "phone", "topic", "message", "consent"];
    const first = order.find((f) => errs[f]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === "submitting") return;
    const result = validateContact(formData);
    if (!result.ok) {
      setErrors(result.errors);
      focusFirstInvalid(result.errors);
      return;
    }
    setErrors({});
    setSubmitError("");
    setStatus("submitting");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          elapsedMs: Date.now() - renderedAt.current,
        }),
      });
      const payload = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        fieldErrors?: ContactFieldErrors;
      };
      if (res.ok && payload.ok) {
        setStatus("success");
        setFormData(EMPTY_FORM);
        return;
      }
      if (payload.fieldErrors) {
        setErrors(payload.fieldErrors);
        focusFirstInvalid(payload.fieldErrors);
        setStatus("idle");
        return;
      }
      setSubmitError(
        payload.error ?? "Something went wrong sending your message. Please try again.",
      );
      setStatus("error");
    } catch {
      setSubmitError(
        "We couldn't reach our server. Check your connection and try again, or email info@a1tecno.com.",
      );
      setStatus("error");
    }
  };

  const fieldProps = (name: FieldName) => ({
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `c-${name}-error` : undefined,
  });

  const fieldError = (name: FieldName) =>
    errors[name] ? (
      <span id={`c-${name}-error`} className="text-red-400 text-xs mt-1 block">
        {errors[name]}
      </span>
    ) : null;

  const inputBase =
    "w-full bg-[#080c18] border border-[#1a2340] focus:border-[#A100FF] text-white px-4 py-3.5 text-sm outline-none transition-all duration-300 placeholder:text-[#7f8db0] rounded-none";

  return (
    <>
      {/* ══════════════════════════════════════════════════════
          MAIN SECTION — Globe left, Form right
      ══════════════════════════════════════════════════════ */}
      <section className="relative min-h-screen bg-[#030818] overflow-hidden">
        {/* Background effects */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse at 30% 50%, rgba(10,30,80,0.4) 0%, transparent 60%)",
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse at 80% 20%, rgba(161,0,255,0.05) 0%, transparent 50%)",
          }}
        />

        {/* Top nav spacer */}
        <div className="h-16" />

        <div className="relative z-10 max-w-[1920px] mx-auto px-6 md:px-12 lg:px-16 py-12 lg:py-0">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 lg:gap-8 min-h-[calc(100vh-4rem)] items-center">
            {/* ── LEFT: Globe + Active office ── */}
            <div className="lg:col-span-7 relative">
              {/* Globe */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1.2, ease: [0.25, 0.1, 0, 1] }}
                className="relative h-[420px] sm:h-[500px] lg:h-[650px]"
              >
                {/* Glow behind globe */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div
                    className="w-[500px] h-[500px] rounded-full"
                    style={{
                      background:
                        "radial-gradient(circle, rgba(10,120,100,0.2) 0%, rgba(0,170,130,0.08) 35%, rgba(161,0,255,0.03) 55%, transparent 70%)",
                      filter: "blur(40px)",
                    }}
                  />
                </div>

                <Suspense fallback={null}>
                  <ContactGlobe onSelectOffice={handleOfficeSelect} focusOffice={focusOffice} />
                </Suspense>
              </motion.div>

              {/* Active office info card — floating over the globe bottom */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeOffice}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="absolute bottom-8 left-6 right-6 sm:left-auto sm:right-auto sm:bottom-12 sm:left-8 max-w-sm z-20"
                >
                  <div className="bg-[#0a1025]/90 backdrop-blur-xl border border-[#1a2a55] p-5 rounded-lg">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-2 h-2 rounded-full bg-[#A100FF] animate-pulse" />
                      <span className="text-[#B84DFF] text-xs font-semibold uppercase tracking-[0.15em]">
                        {offices[activeOffice].label}
                      </span>
                    </div>
                    <p className="text-white text-lg font-bold">
                      {offices[activeOffice].region} —{" "}
                      {offices[activeOffice].short}
                    </p>
                    <p className="text-[#8b9bb8] text-xs mt-1 leading-relaxed">
                      {offices[activeOffice].address}
                    </p>
                    <div className="flex gap-4 mt-3 text-xs text-[#8b9bb8]">
                      <span>
                        T:{" "}
                        <PhoneText
                          phone={offices[activeOffice].phone}
                          placeholder={offices[activeOffice].placeholderPhones}
                          className="hover:text-[#B84DFF] transition-colors"
                        />
                      </span>
                      <span>
                        M:{" "}
                        <PhoneText
                          phone={offices[activeOffice].mobile}
                          placeholder={offices[activeOffice].placeholderPhones}
                          className="hover:text-[#B84DFF] transition-colors"
                        />
                      </span>
                    </div>
                    <a
                      href={`mailto:${offices[activeOffice].email}`}
                      className="inline-block mt-1 py-1.5 text-xs text-[#8b9bb8] hover:text-[#B84DFF] transition-colors"
                    >
                      E: {offices[activeOffice].email}
                    </a>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Globe caption */}
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-2 z-10">
                <span className="text-[#8b9bb8] text-xs uppercase tracking-[0.2em]">
                  Drag to explore &middot; {offices.length} offices worldwide
                </span>
              </div>
            </div>

            {/* ── RIGHT: Form + Contact details ── */}
            <div className="lg:col-span-5 py-8 lg:py-20">
              <motion.div className="hero-fade" style={{ animationDelay: "0.15s" }}>
                {/* GET IN TOUCH header */}
                <div className="mb-8">
                  <span className="text-[#B84DFF] text-xs uppercase tracking-[0.3em] font-semibold">
                    Get In Touch
                  </span>
                  <h1 className="text-3xl md:text-4xl font-bold text-white mt-3 leading-tight">
                    Contact A1 Technology
                  </h1>
                  <h2 className="text-xl md:text-2xl font-semibold text-white mt-2 leading-tight">
                    Send Us a{" "}
                    <span className="text-[#B84DFF]">Message</span>
                  </h2>
                  <p className="text-[#8b9bb8] text-sm mt-3 leading-relaxed">
                    Fill out the form and our cybersecurity team will reply
                    within one business day.
                  </p>
                </div>

                {/* Form */}
                <AnimatePresence mode="wait">
                  {status === "success" ? (
                    <motion.div
                      key="success"
                      ref={statusRef}
                      tabIndex={-1}
                      role="status"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-[#0a1025] border border-[#1a2a55] p-10 text-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-[#A100FF]"
                    >
                      <div className="w-16 h-16 mx-auto mb-5 rounded-full border-2 border-[#A100FF] flex items-center justify-center">
                        <span className="text-[#B84DFF] text-2xl" aria-hidden="true">
                          &#10003;
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-white mb-2">
                        Message Sent
                      </h3>
                      <p className="text-[#8b9bb8] text-sm">
                        Thank you. Our team will reply within one business day.
                      </p>
                      <button
                        type="button"
                        onClick={() => setStatus("idle")}
                        className="mt-6 text-[#B84DFF] text-sm underline underline-offset-4 hover:text-white transition-colors"
                      >
                        Send another message
                      </button>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="form"
                      ref={formRef}
                      onSubmit={handleSubmit}
                      noValidate
                      aria-busy={status === "submitting"}
                      className="space-y-4"
                    >
                      {status === "error" && (
                        <div
                          ref={statusRef}
                          tabIndex={-1}
                          role="alert"
                          className="border border-red-500/40 bg-red-500/10 text-red-300 text-sm p-4 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                        >
                          <p>{submitError}</p>
                          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
                            <a
                              href={buildMailto(formData)}
                              className="inline-flex items-center gap-2 px-4 py-2 bg-[#A100FF] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#8a00dd] transition-colors"
                            >
                              Send by email instead
                            </a>
                            <button
                              type="submit"
                              className="text-white text-sm font-semibold underline underline-offset-4 hover:text-[#B84DFF] transition-colors"
                            >
                              Try again
                            </button>
                          </div>
                          <p className="mt-2 text-xs text-red-200/80">
                            &ldquo;Send by email&rdquo; opens your email app with your message already filled in.
                          </p>
                        </div>
                      )}

                      {/* Honeypot — hidden from people and assistive tech; bots tend to fill it */}
                      <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
                        <label htmlFor="c-website">Website</label>
                        <input
                          id="c-website"
                          name="website"
                          type="text"
                          tabIndex={-1}
                          autoComplete="off"
                          value={formData.website}
                          onChange={(e) => update("website", e.target.value)}
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="c-name" className="text-[#8b9bb8] text-xs uppercase tracking-wider mb-1.5 block font-medium">
                            Your Name *
                          </label>
                          <input
                            id="c-name"
                            type="text"
                            placeholder="Full name"
                            autoComplete="name"
                            required
                            maxLength={CONTACT_LIMITS.name.max}
                            value={formData.name}
                            onChange={(e) => update("name", e.target.value)}
                            className={inputBase}
                            {...fieldProps("name")}
                          />
                          {fieldError("name")}
                        </div>
                        <div>
                          <label htmlFor="c-email" className="text-[#8b9bb8] text-xs uppercase tracking-wider mb-1.5 block font-medium">
                            Work Email *
                          </label>
                          <input
                            id="c-email"
                            type="email"
                            placeholder="you@company.com"
                            autoComplete="email"
                            inputMode="email"
                            required
                            maxLength={CONTACT_LIMITS.email.max}
                            value={formData.email}
                            onChange={(e) => update("email", e.target.value)}
                            className={inputBase}
                            {...fieldProps("email")}
                          />
                          {fieldError("email")}
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="c-company" className="text-[#8b9bb8] text-xs uppercase tracking-wider mb-1.5 block font-medium">
                            Company
                          </label>
                          <input
                            id="c-company"
                            type="text"
                            placeholder="Your company"
                            autoComplete="organization"
                            maxLength={CONTACT_LIMITS.company.max}
                            value={formData.company}
                            onChange={(e) => update("company", e.target.value)}
                            className={inputBase}
                            {...fieldProps("company")}
                          />
                          {fieldError("company")}
                        </div>
                        <div>
                          <label htmlFor="c-phone" className="text-[#8b9bb8] text-xs uppercase tracking-wider mb-1.5 block font-medium">
                            Phone
                          </label>
                          <input
                            id="c-phone"
                            type="tel"
                            placeholder="+1 555 000 0000"
                            autoComplete="tel"
                            inputMode="tel"
                            maxLength={CONTACT_LIMITS.phone.max}
                            value={formData.phone}
                            onChange={(e) => update("phone", e.target.value)}
                            className={inputBase}
                            {...fieldProps("phone")}
                          />
                          {fieldError("phone")}
                        </div>
                      </div>
                      <div>
                        <label htmlFor="c-topic" className="text-[#8b9bb8] text-xs uppercase tracking-wider mb-1.5 block font-medium">
                          Subject
                        </label>
                        <select
                          id="c-topic"
                          value={formData.topic}
                          onChange={(e) => update("topic", e.target.value)}
                          className={`${inputBase} ${!formData.topic ? "text-[#7f8db0]" : ""}`}
                          {...fieldProps("topic")}
                        >
                          <option value="">
                            What do you need support with?
                          </option>
                          {CONTACT_TOPICS.map((topic) => (
                            <option key={topic} value={topic}>
                              {topic}
                            </option>
                          ))}
                        </select>
                        {fieldError("topic")}
                      </div>
                      <div>
                        <label htmlFor="c-message" className="text-[#8b9bb8] text-xs uppercase tracking-wider mb-1.5 block font-medium">
                          Message *
                        </label>
                        <textarea
                          id="c-message"
                          placeholder="Tell us about your requirements..."
                          rows={4}
                          required
                          maxLength={CONTACT_LIMITS.message.max}
                          value={formData.message}
                          onChange={(e) => update("message", e.target.value)}
                          className={`${inputBase} resize-none`}
                          {...fieldProps("message")}
                        />
                        {fieldError("message")}
                      </div>
                      <div>
                        <div className="flex items-start gap-3">
                          <input
                            id="c-consent"
                            type="checkbox"
                            required
                            checked={formData.consent}
                            onChange={(e) => update("consent", e.target.checked)}
                            className="mt-1 accent-[#A100FF]"
                            {...fieldProps("consent")}
                          />
                          <label
                            htmlFor="c-consent"
                            className="text-[#8b9bb8] text-xs leading-relaxed"
                          >
                            I agree to the processing of my personal data by A1
                            Technology to respond to my enquiry, in accordance with
                            the{" "}
                            <Link href="/terms" className="text-white underline underline-offset-2 hover:text-[#B84DFF]">
                              Terms &amp; Conditions
                            </Link>{" "}
                            and{" "}
                            <Link href="/privacy" className="text-white underline underline-offset-2 hover:text-[#B84DFF]">
                              Privacy Statement
                            </Link>
                            . *
                          </label>
                        </div>
                        {fieldError("consent")}
                      </div>
                      <button
                        type="submit"
                        disabled={status === "submitting"}
                        className="w-full py-4 bg-[#A100FF] hover:bg-[#8800dd] disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-bold uppercase tracking-[0.15em] transition-all duration-300 hover:shadow-[0_0_30px_rgba(161,0,255,0.3)]"
                      >
                        {status === "submitting" ? "Sending…" : "Send Message"}
                      </button>
                    </motion.form>
                  )}
                </AnimatePresence>

                {/* ── CONTACT US details ── */}
                <div className="mt-10 pt-8 border-t border-[#1a2340]">
                  <span className="text-[#B84DFF] text-xs uppercase tracking-[0.3em] font-semibold">
                    Contact Us
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-5">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <svg
                          className="w-4 h-4 text-[#B84DFF]"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={1.5}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"
                          />
                        </svg>
                        <span className="text-[#8b9bb8] text-xs uppercase tracking-wider font-medium">
                          Phone
                        </span>
                      </div>
                      <a
                        href={telHref(PRIMARY_PHONE)}
                        className="text-white text-sm hover:text-[#B84DFF] transition-colors"
                      >
                        {PRIMARY_PHONE}
                      </a>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <svg
                          className="w-4 h-4 text-[#B84DFF]"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={1.5}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"
                          />
                        </svg>
                        <span className="text-[#8b9bb8] text-xs uppercase tracking-wider font-medium">
                          Email
                        </span>
                      </div>
                      <a
                        href={`mailto:${PRIMARY_EMAIL}`}
                        className="text-white text-sm hover:text-[#B84DFF] transition-colors"
                      >
                        {PRIMARY_EMAIL}
                      </a>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <svg
                          className="w-4 h-4 text-[#B84DFF]"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={1.5}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                        <span className="text-[#8b9bb8] text-xs uppercase tracking-wider font-medium">
                          Hours
                        </span>
                      </div>
                      <span className="text-white text-sm">
                        {OFFICE_HOURS} (GST)
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          OUR GLOBAL OFFICES — Bottom strip
      ══════════════════════════════════════════════════════ */}
      <section className="bg-[#040a1a] border-t border-[#0f1a35] py-16">
        <div className="max-w-[1920px] mx-auto px-6 md:px-12 lg:px-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <span className="text-[#B84DFF] text-xs uppercase tracking-[0.3em] font-semibold">
              Our Global Offices
            </span>
            <h2 className="text-2xl md:text-3xl font-bold text-white mt-2">
              {offices.length} Offices Across {STATS.countries} Countries
            </h2>
          </motion.div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {offices.map((office, i) => {
              const isActive = activeOffice === i;
              return (
              <motion.div
                key={office.city}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className={`relative transition-all duration-400 group rounded-lg overflow-hidden ${
                  isActive
                    ? "bg-[#0c1530] border border-[rgba(161,0,255,0.35)]"
                    : "bg-[#080e22] border border-[#0f1a35] hover:border-[#1a2a55]"
                }`}
              >
                {/* Active glow */}
                {isActive && (
                  <div className="absolute inset-0 bg-gradient-to-b from-[rgba(161,0,255,0.06)] to-transparent pointer-events-none" />
                )}

                {/* Selectable part — shows this office on the globe */}
                <h3 className="relative z-10">
                <button
                  type="button"
                  onClick={() => handleOfficeClick(i)}
                  aria-pressed={isActive}
                  className="relative z-10 block w-full text-left px-6 pt-6 pb-2 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#A100FF] focus-visible:-outline-offset-2 rounded-t-lg"
                >
                  {/* Location pin icon */}
                  <span
                    aria-hidden="true"
                    className={`w-10 h-10 rounded-full flex items-center justify-center mb-4 transition-colors ${
                      isActive
                        ? "bg-[rgba(161,0,255,0.15)] border border-[rgba(161,0,255,0.3)]"
                        : "bg-[#0c1530] border border-[#1a2a40] group-hover:border-[#2a3a60]"
                    }`}
                  >
                    <svg
                      className={`w-4 h-4 transition-colors ${
                        isActive
                          ? "text-[#B84DFF]"
                          : "text-[#8b9bb8] group-hover:text-white"
                      }`}
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                    </svg>
                  </span>

                  <span
                    className={`block text-xs font-mono font-bold uppercase tracking-wider ${
                      isActive ? "text-[#B84DFF]" : "text-[#8b9bb8]"
                    }`}
                  >
                    [{office.countryCode}]
                  </span>
                  <span
                    className={`block text-base font-bold mt-1 transition-colors ${
                      isActive
                        ? "text-white"
                        : "text-[#8a9aba] group-hover:text-white"
                    }`}
                  >
                    {office.short}
                  </span>
                  <span className="block text-[#8b9bb8] text-xs mt-1 leading-relaxed">
                    {office.region}
                  </span>
                </button>
                </h3>

                {/* Contact links — kept outside the button */}
                <div className="relative z-10 px-6 pb-6">
                  <PhoneText
                    phone={office.phone}
                    placeholder={office.placeholderPhones}
                    className="text-[#8b9bb8] text-xs block hover:text-[#B84DFF] transition-colors"
                  />
                  <a
                    href={`mailto:${office.email}`}
                    className="text-[#8b9bb8] text-xs mt-1 block break-all hover:text-[#B84DFF] transition-colors"
                  >
                    {office.email}
                  </a>
                </div>

                {/* Active indicator bar */}
                {isActive && (
                  <motion.div
                    layoutId="officeIndicator"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#A100FF] to-transparent"
                  />
                )}
              </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          GLOBAL NETWORK — Live light show map
      ══════════════════════════════════════════════════════ */}
      <section className="relative bg-[#030818] border-t border-[#0f1a35] overflow-hidden">
        {/* Header */}
        <div className="max-w-[1920px] mx-auto px-6 md:px-12 lg:px-16 pt-16 pb-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4"
          >
            <div>
              <span className="text-[#B84DFF] text-xs uppercase tracking-[0.3em] font-semibold">
                Our Network
              </span>
              <h2 className="text-2xl md:text-3xl font-bold text-white mt-2">
                Global Security <span className="text-[#B84DFF]">Operations</span>
              </h2>
              <p className="text-[#8b9bb8] text-sm mt-2 max-w-lg">
                An illustrative view of how our offices in India, the UAE, South Africa,
                Kenya and the USA work together to support clients across regions.
              </p>
            </div>
            <div className="flex gap-6">
              {[
                { val: STATS.countries, label: "Countries" },
                { val: "1 day", label: "Reply time (business)" },
                { val: "Mon–Fri", label: "Office hours" },
              ].map((s) => (
                <div key={s.label} className="text-right">
                  <span className="text-[#B84DFF] text-xl font-bold block">{s.val}</span>
                  <span className="text-[#8b9bb8] text-xs uppercase tracking-wider">{s.label}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Map canvas */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.5 }}
          className="relative w-full h-[400px] md:h-[500px]"
        >
          <Suspense fallback={null}>
            <NetworkMap />
          </Suspense>
        </motion.div>
      </section>

      {/* ══════════════════════════════════════════════════════
          BOTTOM CTA
      ══════════════════════════════════════════════════════ */}
      <section className="bg-[#030818] pt-16 pb-8 border-t border-[#0f1a35]">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-2xl md:text-3xl font-bold text-white">
              Ready to Secure Your{" "}
              <span className="text-[#B84DFF]">Future</span>?
            </h2>
            <p className="text-[#8b9bb8] text-sm mt-4 max-w-lg mx-auto leading-relaxed">
              Our certified security engineers can help you design a security
              posture tailored to your organisation.
            </p>
            <div className="flex flex-wrap justify-center gap-4 mt-8">
              <Link href="/services" className="cyber-btn cyber-btn-filled">
                Explore Services
              </Link>
              <Link href="/cases" className="cyber-btn">
                View Case Studies
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
