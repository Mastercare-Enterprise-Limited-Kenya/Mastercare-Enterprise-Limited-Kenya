"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createAuthClient } from "@neon/auth";

const auth = createAuthClient(process.env.NEXT_PUBLIC_NEON_AUTH_URL!);
const ADMIN_EMAIL = "dantewebz@gmail.com";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    auth.getSession().then(({ data }) => {
      if (active && data?.user) router.replace("/admin");
    }).catch(() => {
      // A signed-out visitor stays on the login page.
    });
    return () => { active = false; };
  }, [router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const result = await auth.signIn.email({ email: email.trim(), password });
      if (result.error) {
        setError(result.error.message || "The email or password is incorrect.");
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Unable to sign in right now. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main style={{minHeight:"100vh",display:"grid",gridTemplateColumns:"minmax(0,1fr) minmax(320px,480px)",background:"#f7f8f3",fontFamily:"Arial,sans-serif"}}>
      <section style={{background:"linear-gradient(145deg,#102f22,#1b5138)",color:"#fff",padding:"clamp(28px,7vw,88px)",display:"flex",flexDirection:"column",justifyContent:"space-between"}}>
        <div>
          <div style={{fontWeight:800,letterSpacing:2,fontSize:13}}>MASTERCARE <span style={{color:"#c5dc9a"}}>ENTERPRISE</span></div>
          <div style={{marginTop:"18vh",maxWidth:520}}>
            <div style={{color:"#c5dc9a",fontSize:11,fontWeight:700,letterSpacing:3}}>ADMINISTRATION PORTAL</div>
            <h1 style={{fontSize:"clamp(38px,5vw,64px)",lineHeight:1.05,letterSpacing:-2,margin:"18px 0"}}>Manage your business with confidence.</h1>
            <p style={{color:"#d0dfd2",lineHeight:1.8,fontSize:15}}>Secure access for the Mastercare team.</p>
          </div>
        </div>
        <div style={{color:"#c4d4c7",fontSize:11}}>Mastercare Enterprise Limited · Kenya</div>
      </section>
      <section style={{display:"grid",placeItems:"center",padding:24}}>
        <div style={{width:"100%",maxWidth:370,background:"#fff",padding:"clamp(24px,5vw,42px)",borderRadius:12,boxShadow:"0 18px 60px #173e2d12",border:"1px solid #e7ebe4"}}>
          <div style={{color:"#7c985b",fontSize:10,fontWeight:800,letterSpacing:2}}>WELCOME BACK</div>
          <h2 style={{color:"#102f22",fontSize:29,margin:"10px 0 8px"}}>Admin sign in</h2>
          <p style={{color:"#77837a",fontSize:13,lineHeight:1.6,margin:"0 0 28px"}}>Enter your administrator credentials to continue.</p>
          <form onSubmit={handleSubmit}>
            <label htmlFor="admin-email" style={{display:"block",fontSize:12,fontWeight:700,color:"#34453a",marginBottom:8}}>Email address</label>
            <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} style={{width:"100%",height:46,border:"1px solid #dfe6dc",borderRadius:6,padding:"0 12px",fontSize:14,marginBottom:18,boxSizing:"border-box"}} />
            <label htmlFor="admin-password" style={{display:"block",fontSize:12,fontWeight:700,color:"#34453a",marginBottom:8}}>Password</label>
            <input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} style={{width:"100%",height:46,border:"1px solid #dfe6dc",borderRadius:6,padding:"0 12px",fontSize:14,marginBottom:18,boxSizing:"border-box"}} />
            {error && <p role="alert" style={{background:"#fff1ef",color:"#a33327",padding:11,borderRadius:5,fontSize:12,lineHeight:1.5}}>{error}</p>}
            <button type="submit" disabled={busy} style={{width:"100%",height:48,border:0,borderRadius:6,background:busy?"#78917f":"#173e2d",color:"#fff",fontSize:13,fontWeight:800,cursor:busy?"wait":"pointer",marginTop:8}}>{busy?"Signing in…":"Sign in securely"}</button>
          </form>
          <p style={{fontSize:11,color:"#8a958d",lineHeight:1.6,marginTop:22}}>Administrator access only. If you do not have a password yet, the account owner must complete the password setup before signing in.</p>
        </div>
      </section>
      <style>{`@media(max-width:760px){main{grid-template-columns:1fr!important}main>section:first-child{display:none!important}main>section:last-child{min-height:100vh}}`}</style>
    </main>
  );
}
