import { Card } from '../../../shared/components/Card/Card'
import type { Quote } from '../api/types'
import { QuoteResult } from './QuoteResult'

export function QuotePanel({ quote, planName }: { readonly quote: Quote; readonly planName: string }) {
  return (
    <Card title="Your quote" prominent>
      <QuoteResult quote={quote} planName={planName} />
    </Card>
  )
}
