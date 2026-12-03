"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createAuthClient } from "@neondatabase/auth";

const auth = createAuthClient(process.env.NEXT_PUBLIC_NEON_AUTH_URL!);

export default function AdminHomePage() {
  const router = useRouter();
  const [status, setStatus] = useState("Checking your administrator session…");
  const [email, setEmail] = useState("");

  useEffect(() => {
    let active = true;
    auth.getSession().then(({ data }) => {
      if (!active) return;
      const user = data?.user as { email: string; role?: string; roles?: string[] } | undefined;
      if (!user) {
        router.replace("/admin/login");
        return;
      }
      const isAdmin = user.role === "admin" || user.roles?.includes("admin");
      if (!isAdmin) {
        setStatus("This account does not have administrator access.");
        return;
      }
      setEmail(user.email);
      setStatus("Administrator signed in.");
    }).catch(() => {
      if (active) router.replace("/admin/login");
    });
    return () => { active = false; };
  }, [router]);

  async function signOut() {
    await auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  }

  return <main style={{minHeight:"100vh",background:"#f7f8f3",fontFamily:"Arial,sans-serif",padding:24,color:"#173e2d"}}>
    <div style={{maxWidth:900,margin:"40px auto",background:"#fff",padding:32,borderRadius:10,border:"1px solid #e5e9df"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:16,flexWrap:"wrap"}}>
        <div><small style={{letterSpacing:2,fontWeight:800,color:"#7c985b"}}>MASTERCARE ENTERPRISE</small><h1 style={{margin:"10px 0",fontSize:30}}>Admin portal</h1></div>
        <button onClick={signOut} style={{border:"1px solid #dce5d7",background:"#f7faf4",color:"#173e2d",padding:"11px 16px",borderRadius:5,fontWeight:700}}>Sign out</button>
      </div>
      <p style={{color:"#68766c",lineHeight:1.7}}>{status}</p>
      {email && <p style={{fontSize:13,color:"#526257"}}>Signed in as <strong>{email}</strong></p>}
      <div style={{marginTop:24,padding:18,background:"#f4f7ef",borderRadius:6,fontSize:13,lineHeight:1.7,color:"#667468"}}>
        Your administrator sign-in is connected. Product and order management screens are not yet added.
      </div>
    </div>
  </main>;
}
