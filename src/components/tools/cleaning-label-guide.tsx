"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

import {
  getCleaningLabelGuidance,
  type CleaningJob,
  type CleaningSurface,
} from "@/lib/cleaning-label-guide";

const surfaces = [
  { value: "floor", label: "Floor" },
  { value: "bowl", label: "Food or water bowl" },
  { value: "litter-box", label: "Litter box" },
] satisfies { value: CleaningSurface; label: string }[];

const jobs = [
  { value: "routine", label: "Routine cleaning" },
  { value: "mess", label: "Clean a pet mess" },
  { value: "disinfect", label: "Disinfect" },
] satisfies { value: CleaningJob; label: string }[];

const selectClass =
  "mt-1 min-h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-base text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const textLink =
  "rounded-sm font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export function CleaningLabelGuide() {
  return (
    <section
      id="cleaning-label-guide"
      tabIndex={-1}
      aria-labelledby="cleaning-label-guide-heading"
      className="mb-8 scroll-mt-24 rounded-xl border bg-card p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:p-6"
    >
      <h2 id="cleaning-label-guide-heading" className="text-xl font-bold sm:text-2xl">
        Cleaning Label Guide for Pet Homes
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Pick what you&apos;re cleaning and why, then compare the checklist with the exact label on
        your bottle. This guide does not rate products as safe or tell you when an exposed pet
        can be treated at home.
      </p>

      <aside aria-label="Suspected cleaner exposure" className="mt-4 rounded-lg border border-amber-500/60 bg-amber-50 p-3 text-sm leading-relaxed text-amber-950 dark:bg-amber-950/40 dark:text-amber-100">
        <p>
          <strong>Already exposed?</strong> If you suspect poisoning, call your veterinarian or
          an animal poison control service now. Don&apos;t wait for symptoms or use this tool to
          decide what to do.
        </p>
        <a href="https://www.aspca.org/pet-care/aspca-poison-control" className={`inline-flex min-h-11 items-center ${textLink}`}>
          ASPCA Poison Control (US)
        </a>
      </aside>

      <Suspense
        fallback={
          <div className="mt-5 rounded-lg border bg-background p-4 text-sm">
            <h3 className="font-semibold">Before you use a cleaner</h3>
            <p>Check that the exact label covers your surface and task. Look for dilution, contact time,
              rinsing, ventilation and pet access instructions. If directions are unclear, pause and ask the manufacturer.</p>
            <noscript>Enable JavaScript for surface-specific checks, or use the free checklist below.</noscript>
          </div>
        }
      >
        <CleaningChoices />
      </Suspense>

      <a href="#download-resource-cleaning" className={`mt-3 inline-flex min-h-11 items-center text-sm text-primary ${textLink}`}>
        Get the free printable cleaning checklist (no signup)
      </a>
    </section>
  );
}

function CleaningChoices() {
  const params = useSearchParams();
  const surfaceValues = params.getAll("surface");
  const jobValues = params.getAll("job");
  // Old links open routine floor care. Never guess a surface from a task alone.
  const job = jobs.find(({ value }) => jobValues.length === 1 && value === jobValues[0])?.value ?? "routine";
  const surface = surfaces.find(({ value }) => surfaceValues.length === 1 && value === surfaceValues[0])?.value
    ?? (job === "disinfect" ? "" : "floor");
  const guidance = surface && job ? getCleaningLabelGuidance(surface, job) : null;

  function update(nextSurface: CleaningSurface | "", nextJob: CleaningJob) {
    const url = new URL(window.location.href);
    if (nextSurface) url.searchParams.set("surface", nextSurface);
    else url.searchParams.delete("surface");
    url.searchParams.set("job", nextJob);
    url.hash = "cleaning-label-guide";
    window.history.replaceState(null, "", url);
  }

  return (
    <>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block min-w-0 text-sm font-semibold">
          What are you cleaning?
          <select
            className={selectClass}
            value={surface}
            onChange={(event) => {
              const selected = surfaces.find(({ value }) => value === event.target.value);
              if (selected) update(selected.value, job);
            }}
          >
            {!surface && <option disabled value="">Choose a surface</option>}
            {surfaces.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label className="block min-w-0 text-sm font-semibold">
          What do you need to do?
          <select
            className={selectClass}
            value={job}
            onChange={(event) => {
              const selected = jobs.find(({ value }) => value === event.target.value);
              if (selected) update(surface, selected.value);
            }}
          >
            {jobs.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>

      {!guidance ? (
        <p role="status" className="mt-5 text-sm">Choose a surface and task to see the label checks.</p>
      ) : (
        <div className="mt-5 rounded-lg border bg-background p-4" aria-labelledby="cleaning-label-result-heading">
          <h3 id="cleaning-label-result-heading" className="text-base font-semibold">
            What to check: <span aria-live="polite" aria-atomic="true">{guidance.title}</span>
          </h3>
          <ol className="mt-2 list-decimal space-y-2 ps-5 text-sm leading-relaxed">
            {guidance.steps.map((step) => <li key={step}>{step}</li>)}
          </ol>
          <p className="mt-4 border-t pt-3 text-sm leading-relaxed">
            <strong>Missing or unclear directions?</strong> {guidance.unknown}
          </p>
        </div>
      )}

      {guidance && guidance.cards.length > 0 && (
        <div className="mt-5">
          <h3 className="text-base font-semibold">Worked examples</h3>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            See how to read a source. Don&apos;t copy directions from one product to another.
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {guidance.cards.map((card) => (
              <article key={card.id} className="min-w-0 rounded-lg border bg-background p-4 text-sm leading-relaxed">
                <h4 className="font-semibold">{card.title}</h4>
                <p className="mt-1 text-muted-foreground">{card.scenario}</p>
                <ul className="mt-2 list-disc space-y-1 ps-5">
                  {card.labelChecks.map((check) => <li key={check}>{check}</li>)}
                </ul>
                <p className="mt-2"><strong>Limit:</strong> {card.limit}</p>
                <div className="mt-2 border-t pt-2 text-muted-foreground">
                  <a href={card.source.href} className={`inline-flex min-h-11 items-center text-primary ${textLink}`}>
                    {card.source.label}
                  </a>
                  <p className="text-xs">Source checked <time dateTime={card.checkedAt}>{card.checkedAt}</time></p>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
