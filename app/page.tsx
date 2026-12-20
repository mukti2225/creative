import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth, authConfigured } from "@/lib/auth";
import Workspace from "@/components/workspace";
export const dynamic="force-dynamic";
export default async function Home(){
  if(!process.env.DATABASE_URL||!process.env.BETTER_AUTH_SECRET||!process.env.BETTER_AUTH_URL)redirect("/login?setup=1");
  const session=await getAuth().api.getSession({headers:await headers()});
  if(!session)redirect("/login");
  return <Workspace name={session.user.name} demo={false}/>;
}
