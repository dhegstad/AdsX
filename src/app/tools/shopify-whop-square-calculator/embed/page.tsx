import {createPageMetadata} from "@/lib/seo/metadata";
import Calculator from "../calculator";
import {path} from "../costs";

export const metadata=createPageMetadata({
  title:"Shopify vs Whop vs Square calculator", path, noIndex:true,
  description:"Compare US platform and card costs in dollars.",
});

export default function Page(){
  return <main className="bg-[#0b0f0e] text-white">
    <h1 className="p-4 text-xl font-bold">Shopify vs Whop vs Square · USD</h1>
    <Calculator embed/>
  </main>;
}
