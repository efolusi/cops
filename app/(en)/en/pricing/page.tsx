import { PricingPage } from "@/components/site/pages/pricing-page"
import { PRICING } from "@/lib/site/copy/pricing"
import { pageMetadata } from "@/lib/site/metadata"

export const metadata = pageMetadata("en", "pricing", PRICING.en.meta)

export default function Page() {
  return <PricingPage lang="en" />
}
