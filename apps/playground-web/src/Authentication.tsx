import { useEffect, useRef, useState } from "react";
import { Button, Field, Stack, Text } from "@luma/web";
import { Eye, EyeOff, SunMedium, ArrowRight, CircleCheck } from "lucide-react";
import "./Authentication.css";

function Daybreak() {
  return (
    <div className="daybreak" aria-hidden="true">
      <div className="daybreak-brand">
        <SunMedium size={32} /> Luma
      </div>
      <div className="daybreak-caption">
        A fresh start
        <br />
        for today’s work.
      </div>
      <svg viewBox="0 0 640 520" preserveAspectRatio="xMidYMax slice">
        <circle cx="402" cy="244" r="106" fill="var(--paper)" />
        {Array.from({ length: 22 }, (_, i) => (
          <path
            key={i}
            d="M402 110V70"
            transform={`rotate(${i * 10 - 105} 402 244)`}
            stroke="var(--paper)"
            strokeWidth={4}
            strokeLinecap="round"
          />
        ))}
        <path
          fill="var(--background-selected)"
          d="M0 330 Q130 140 347 298 T640 274 V520H0Z"
        />
        <path fill="var(--brand)" d="M0 403 C320 432 410 184 640 210V520H0Z" />
        {Array.from({ length: 13 }, (_, i) => (
          <path
            key={i}
            d={`M-10 ${432 + i * 10} C240 ${455 + i * 13} 450 ${210 + i * 22} 660 ${239 + i * 18}`}
            fill="none"
            stroke="var(--on)"
            opacity=".38"
            strokeWidth="2"
            strokeLinecap="round"
          />
        ))}
      </svg>
    </div>
  );
}
export function Authentication() {
  const [phase, set] = useState<"form" | "pending" | "done">("form");
  const [visible, reveal] = useState(false);
  const [errors, validate] = useState({ email: "", password: "" });
  const heading = useRef<HTMLHeadingElement>(null);
  const pending = phase === "pending";
  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(() => set("done"), 1100);
    return () => clearTimeout(timer);
  }, [pending]);
  useEffect(() => {
    if (phase === "done") heading.current?.focus();
  }, [phase]);
  return (
    <div className="signin">
      <Daybreak />
      <Stack gap={28} className="signin-body">
        <Stack gap={8}>
          {phase === "done" && <CircleCheck size={36} color="var(--success)" />}
          <h1 ref={heading} tabIndex={-1}>
            {phase === "done" ? "You’re signed in" : "Sign in"}
          </h1>
          <p>
            {phase === "done"
              ? "This demo is complete. Your details were discarded."
              : "Enter your email and password to open your workspace."}
          </p>
        </Stack>
        {phase === "done" ? (
          <Button
            onPress={() => {
              set("form");
              requestAnimationFrame(() =>
                document.getElementById("signin-email")?.focus(),
              );
            }}
          >
            Reset demo
          </Button>
        ) : (
          <form
            autoComplete="off"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (pending) return;
              const form = e.currentTarget;
              const [email, password] = form.querySelectorAll("input");
              const next = {
                email: email.validity.valid
                  ? ""
                  : "Enter a valid email address.",
                password:
                  password.value.length >= 8
                    ? ""
                    : "Use at least 8 characters.",
              };
              validate(next);
              if (next.email || next.password) {
                (next.email ? email : password).focus();
                return;
              }
              form.reset();
              reveal(false);
              set("pending");
            }}
          >
            <Stack gap={20}>
              <Field
                id="signin-email"
                aria-label="Email"
                label="Email"
                type="email"
                autoComplete="off"
                placeholder="you@example.com"
                required
                disabled={pending}
                error={errors.email}
                onChange={() => validate((prev) => ({ ...prev, email: "" }))}
              />
              <div className="signin-secret">
                <Field
                  label="Password"
                  aria-label="Password"
                  type={visible ? "text" : "password"}
                  autoComplete="off"
                  required
                  placeholder="At least 8 characters"
                  disabled={pending}
                  error={errors.password}
                  onChange={() =>
                    validate((prev) => ({ ...prev, password: "" }))
                  }
                />
                <Button
                  variant="quiet"
                  aria-label={visible ? "Hide password" : "Show password"}
                  disabled={pending}
                  onPress={() => reveal(!visible)}
                >
                  {visible ? <EyeOff size={18} /> : <Eye size={18} />}
                </Button>
              </div>
              <Button size="large" loading={pending} type="submit">
                {pending ? "Signing in…" : "Sign in"}
                {!pending && <ArrowRight size={18} />}
              </Button>
              <Text
                kind="body-sm"
                role="status"
                style={{ color: "var(--mute)" }}
              >
                {pending
                  ? "Checking demo details…"
                  : "Use sample details. This demo doesn’t send or save them."}
              </Text>
            </Stack>
          </form>
        )}
      </Stack>
    </div>
  );
}
