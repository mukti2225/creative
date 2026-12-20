"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Asterisk, ArrowUpRight } from "lucide-react";
import Link from "next/link";
export default function Login(){
 const [register,setRegister]=useState(false),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 const router=useRouter();
 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();setBusy(true);setError("");const f=new FormData(e.currentTarget);const email=String(f.get("email")),password=String(f.get("password"));
  try{const result=register?await authClient.signUp.email({name:String(f.get("name")),email,password}):await authClient.signIn.email({email,password});
   if(result.error)throw Error(result.error.message||"Tidak dapat masuk.");router.replace("/");router.refresh();
  }catch(e){setError(e instanceof Error?e.message:"Terjadi kesalahan.")}finally{setBusy(false)}
 }
 return <main className="login-shell"><div className="login-art"><div className="logo"><span className="mark"><Asterisk size={32}/></span><div>creative<span className="os">os.</span><small>PERSONAL STUDIO</small></div></div><div><h1>Ruang kerja untuk seluruh proses kreatifmu.</h1><p>Strategi brand, creative brief, dan produksi konten dalam satu tempat.</p></div><span>CreativeOS Personal Studio</span></div><section className="login-main"><form className="login-form" onSubmit={submit}><h1>{register?"Buat akun":"Masuk ke workspace"}</h1><p className="sub">Kelola konten dan brand dari berbagai perangkat.</p>{register&&<label className="field">Nama<input name="name" required maxLength={100} autoComplete="name"/></label>}<label className="field">Email<input type="email" name="email" autoComplete="email" required/></label><label className="field">Password<input type="password" name="password" minLength={10} required autoComplete={register?"new-password":"current-password"}/></label>{error&&<p role="alert" className="error-text">{error}</p>}<button className="primary login-submit" disabled={busy}>{busy?"Memproses…":register?"Daftar":"Masuk"}</button><div className="auth-switch">{register?"Sudah punya akun?":"Belum punya akun?"} <button type="button" className="textbtn" onClick={()=>{setRegister(!register);setError("")}}>{register?"Masuk":"Daftar"}</button></div><Link href="/demo" className="demo-link">Coba demo lokal tanpa database <ArrowUpRight size={15}/></Link></form></section></main>
}
