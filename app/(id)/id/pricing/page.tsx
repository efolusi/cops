import { PricingPage } from "@/components/site/pages/pricing-page"
import { PRICING } from "@/lib/site/copy/pricing"
import { pageMetadata } from "@/lib/site/metadata"

export const metadata = pageMetadata("id", "pricing", PRICING.id.meta)

export default function Page() {
  return <PricingPage lang="id" />
}
