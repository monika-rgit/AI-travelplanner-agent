/**
 * Editorial "How It Works" section explaining the architecture cleanly
 * for users and college project demonstrations.
 */

const STEPS = [
  {
    number: '01.',
    title: 'Share your trip constraints',
    description:
      'Enter your starting location, destination, total budget in Indian Rupees, number of days, travellers, travel style, and food preference. The form validates all required inputs before sending a request.',
  },
  {
    number: '02.',
    title: 'AI plans with your budget in mind',
    description:
      'Our backend sends your requirements securely to Google Gemini with a travel-planning instruction and structured output schema—keeping API credentials strictly on the server.',
  },
  {
    number: '03.',
    title: 'Review, copy, or print your plan',
    description:
      'Receive an organized itinerary with morning, afternoon, and evening schedules, itemized INR estimates, honest budget alerts if funds are tight, local food picks, and one-click print or copy options.',
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="border-t border-slate-200 bg-slate-50 py-14 print:hidden"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-medium text-[#0f4c4c]">Behind the Planner</p>
          <h2 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-slate-900">
            How it works
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {STEPS.map((step) => (
            <div key={step.number} className="border-t border-slate-300 pt-5">
              <p className="font-mono text-xs font-semibold tabular-nums text-[#0f4c4c]">
                {step.number}
              </p>
              <h3 className="mt-2 font-display text-xl font-semibold text-slate-900">
                {step.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
