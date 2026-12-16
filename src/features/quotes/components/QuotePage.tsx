import { useState } from 'react'
import { Card } from '../../../shared/components/Card/Card'
import type { PaymentPlan } from '../../payment-plans'
import { usePlanOptions } from '../hooks/usePlanOptions'
import { useQuote } from '../hooks/useQuote'
import { OptionsForm, type Purchase } from './OptionsForm'
import { PanelSlot } from './PanelSlot'
import { PlanOptions } from './PlanOptions'
import { QuotePanel } from './QuotePanel'

export function QuotePage() {
  const options = usePlanOptions()
  const quote = useQuote()
  // The amount the options were asked for. A quote is for that amount, even if the field changes afterwards.
  const [purchase, setPurchase] = useState<Purchase>()
  // The start date is not part of the options, so a quote takes it as it is when an option is selected.
  const [startDate, setStartDate] = useState('')
  // How many times "See options" was used. Each use shows a new options panel and moves the page to it.
  const [lookups, setLookups] = useState(0)
  // The plan a quote was asked for.
  const [selected, setSelected] = useState<string>()
  // The user is typing another amount: what is on screen is for the old one.
  const [outdated, setOutdated] = useState(false)

  function seeOptions(asked: Purchase) {
    setPurchase(asked)
    setLookups((count) => count + 1)
    setSelected(undefined)
    setOutdated(false)
    quote.reset()
    options.request(asked.amount)
  }

  function select(asked: Purchase, plan: PaymentPlan) {
    setSelected(plan.code)
    quote.request({
      amount: asked.amount,
      plan: plan.code,
      startDate: startDate === '' ? undefined : startDate,
    })
  }

  // When the options cannot be loaded, the form says why and there is no panel to show.
  const showOptions = purchase !== undefined && (options.loading || options.plans !== undefined)
  // A quote that works gets its own panel, and the page moves to it. A quote that fails does not: the page stays
  // where it is and the error shows above the button that was pressed.
  const shownQuote = selected === undefined ? undefined : quote.quote

  return (
    <>
      <Card title="Get a quote">
        <p>Tell us about the purchase to see the payment plans you can choose from.</p>
        <OptionsForm
          loading={options.loading}
          error={options.error}
          startDate={startDate}
          onStartDateChange={setStartDate}
          onSubmit={seeOptions}
          onAmountEdit={() => setOutdated(true)}
        />
      </Card>
      {showOptions && (
        <PanelSlot key={`options-${lookups}`} last={!shownQuote} outdated={outdated}>
          <PlanOptions
            loading={options.loading}
            plans={options.plans}
            quoting={
              selected === undefined
                ? undefined
                : { code: selected, loading: quote.loading, error: quote.error?.explanation }
            }
            onSelect={(plan) => select(purchase, plan)}
          />
        </PanelSlot>
      )}
      {shownQuote && (
        <PanelSlot key={`quote-${quote.answers}`} last outdated={outdated || quote.loading}>
          <QuotePanel
            quote={shownQuote}
            // The quote names its plan by code. People know it by the name the options showed.
            planName={options.plans?.find((plan) => plan.code === shownQuote.plan)?.name ?? shownQuote.plan}
          />
        </PanelSlot>
      )}
    </>
  )
}
