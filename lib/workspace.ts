import { z } from "zod";
const id = z.string().min(1).max(100);
const text = z.string().max(20000).default("");
const short = z.string().max(160).default("");
const url = z.string().max(2048).refine(v=>v===""||/^https?:\/\//i.test(v),"URL harus HTTP/HTTPS").default("");
const title = z.string().trim().min(1).max(160);
export const statuses = ["Ide","Brief","Desain","Review","Terjadwal","Published"] as const;
export const formats = ["Single post","Carousel","Reels","Story","Video","Banner","Lainnya"] as const;
export const brandSchema = z.object({id,name:title,color:z.string().regex(/^#[0-9a-f]{6}$/i),description:text,audience:text,tone:text,pillars:text,guideline:text,fonts:short});
const metric=z.coerce.number().int().min(0).max(1000000000).default(0);
export const contentSchema=z.object({id,title,brand:z.string().max(100).default(""),status:z.enum(statuses),format:z.enum(formats),date:z.string().refine(v=>v===""||(/^\d{4}-\d{2}-\d{2}$/.test(v)&&!isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v)).default(""),pillar:short,objective:text,insight:text,concept:text,headline:text,copy:text,cta:text,caption:text,visual:text,asset:url,feedback:text,reach:metric,likes:metric,saves:metric,shares:metric});
export const resourceSchema=z.object({id,title,brand:z.string().max(100).default(""),url,notes:text,storagePath:z.string().max(500).default("")});
export const workspaceSchema=z.object({brands:z.array(brandSchema).max(100),contents:z.array(contentSchema).max(3000),trends:z.array(resourceSchema).max(2000),assets:z.array(resourceSchema).max(2000)}).superRefine((data,ctx)=>{
  for(const k of ["brands","contents","trends","assets"] as const){const ids=data[k].map(x=>x.id);if(new Set(ids).size!==ids.length)ctx.addIssue({code:"custom",path:[k],message:"ID duplikat"});}
  const brandIds=new Set(data.brands.map(b=>b.id));
  for(const k of ["contents","trends","assets"] as const){data[k].forEach((x,i)=>{if(x.brand&&!brandIds.has(x.brand))ctx.addIssue({code:"custom",path:[k,i,"brand"],message:"Brand tidak ditemukan"});});}
});
export const updateSchema=z.object({data:workspaceSchema,version:z.number().int().min(0)});
export type Brand=z.infer<typeof brandSchema>;
export type Content=z.infer<typeof contentSchema>;
export type Resource=z.infer<typeof resourceSchema>;
export type Workspace=z.infer<typeof workspaceSchema>;
export type Status=typeof statuses[number];
export const emptyWorkspace=():Workspace=>({brands:[],contents:[],trends:[],assets:[]});
export const demoWorkspace=():Workspace=>({...emptyWorkspace(),brands:[
  brandSchema.parse({id:"seva",name:"SEVA Operator",color:"#155eef",description:"Sistem manajemen bisnis rental kendaraan.",audience:"Pemilik dan pengelola rental",tone:"Profesional, human, conversational",pillars:"Edukasi, relatable, fitur produk"}),
  brandSchema.parse({id:"flowqu",name:"Flowqu",color:"#6354da",description:"CRM dan workflow untuk bisnis.",audience:"Tim bisnis dan operasional",tone:"Profesional, jelas, praktis",pillars:"Produktivitas, edukasi, solusi"})
]});
