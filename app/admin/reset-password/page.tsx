"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth/client";

export default function AdminResetPasswordPage() {
  const [email, setEmail] = useState("dantewebz@gmail.com");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [step, setStep] = useState<"email" | "reset" | "done">("email");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function sendCode(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError(""); setMessage("");
    try {
      const result = await authClient.emailOtp.requestPasswordReset({ email });
      if (result.error) throw result.error;
      setStep("reset");
      setMessage("A password reset code has been sent. Check your inbox and spam folder.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the reset code.");
    } finally { setBusy(false); }
  }

  async function savePassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError(""); setMessage("");
    try {
      const checked = await authClient.emailOtp.checkVerificationOtp({
        email, otp, type: "forget-password"
      });
      if (checked.error) throw checked.error;
      if (!checked.data?.success) throw new Error("That code is incorrect or has expired. Request a new one.");
      const result = await authClient.emailOtp.resetPassword({ email, otp, password });
      if (result.error) throw result.error;
      setStep("done");
      setMessage("Your password has been updated. You can now sign in.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reset the password.");
    } finally { setBusy(false); }
  }

  return (
    <main style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:24,background:"#f5f7f8",fontFamily:"Arial,sans-serif"}}>
      <section style={{width:"100%",maxWidth:440,background:"#fff",padding:28,borderRadius:16,boxShadow:"0 12px 40px rgba(0,0,0,.08)"}}>
        <p style={{fontSize:12,fontWeight:700,letterSpacing:2,color:"#64748b"}}>MASTERCARE ADMIN</p>
        <h1 style={{fontSize:26,margin:"8px 0 10px"}}>Set your password</h1>
        {step === "email" && <form onSubmit={sendCode}>
          <p>We’ll email a one-time reset code to your admin inbox.</p>
          <label style={{display:"block",fontSize:14,margin:"18px 0 6px"}}>Admin email</label>
          <input type="email" required value={email} onChange={e=>setEmail(e.target.value)} style={{boxSizing:"border-box",width:"100%",padding:12,border:"1px solid #cbd5e1",borderRadius:8}} />
          <button disabled={busy} style={{width:"100%",padding:13,marginTop:18,border:0,borderRadius:8,background:"#123b32",color:"#fff",fontWeight:700}}>{busy?"Sending…":"Email me a reset code"}</button>
        </form>}
        {step === "reset" && <form onSubmit={savePassword}>
          <p>Enter the code sent to <b>{email}</b>, then choose a new password.</p>
          <label style={{display:"block",fontSize:14,margin:"18px 0 6px"}}>Email code</label>
          <input inputMode="numeric" autoComplete="one-time-code" required value={otp} onChange={e=>setOtp(e.target.value)} style={{boxSizing:"border-box",width:"100%",padding:12,border:"1px solid #cbd5e1",borderRadius:8}} />
          <label style={{display:"block",fontSize:14,margin:"14px 0 6px"}}>New password (at least 8 characters)</label>
          <input type="password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)} style={{boxSizing:"border-box",width:"100%",padding:12,border:"1px solid #cbd5e1",borderRadius:8}} />
          <button disabled={busy} style={{width:"100%",padding:13,marginTop:18,border:0,borderRadius:8,background:"#123b32",color:"#fff",fontWeight:700}}>{busy?"Saving…":"Set new password"}</button>
          <button type="button" onClick={()=>{setStep("email");setOtp("");setError("");setMessage("");}} style={{width:"100%",padding:12,marginTop:8,border:0,background:"transparent"}}>Request another code</button>
        </form>}
        {step === "done" && <p>Your password is ready. <a href="/admin/" style={{color:"#146c52",fontWeight:700}}>Go to admin sign-in</a>.</p>}
        {message && <p role="status" style={{color:"#166534",fontSize:14,marginTop:16}}>{message}</p>}
        {error && <p role="alert" style={{color:"#b91c1c",fontSize:14,marginTop:16}}>{error}</p>}
        {step !== "done" && <p style={{marginTop:22,fontSize:14}}><a href="/admin/" style={{color:"#146c52"}}>← Back to admin sign-in</a></p>}
      </section>
    </main>
  );
}
