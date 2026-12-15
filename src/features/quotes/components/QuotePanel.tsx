import { Card } from '../../../shared/components/Card/Card'
import type { Quote } from '../api/types'
import { QuoteResult } from './QuoteResult'

export function QuotePanel({ quote }: { readonly quote: Quote }) {
  return (
    <Card title="Your quote" prominent>
      <QuoteResult quote={quote} />
    </Card>
  )
}
