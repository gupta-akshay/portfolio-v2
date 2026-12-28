import type { CompanyExperience } from '@/app/utils/data/experience';

/**
 * Place roles on a shared time axis that runs from the first start date to
 * `now`. Positions are fractions of the axis (0..1).
 */
export function buildTimeline(
  companies: CompanyExperience[],
  now = new Date()
) {
  const start = Math.min(
    ...companies.map((company) => Date.parse(company.startDate))
  );
  const span = now.getTime() - start;
  const at = (time: number) => (time - start) / span;

  const lanes = companies.map((company) => ({
    ...company,
    clips: company.roles
      .map((role) => ({
        ...role,
        from: at(Date.parse(role.startDate)),
        to: at(role.endDate ? Date.parse(role.endDate) : now.getTime()),
      }))
      .sort((a, b) => a.from - b.from),
  }));

  const firstYear = new Date(start).getUTCFullYear() + 1;
  const years = Array.from(
    { length: now.getUTCFullYear() - firstYear + 1 },
    (_, i) => ({ year: firstYear + i, at: at(Date.UTC(firstYear + i, 0)) })
    // Early in a year its label would run off the right edge
  ).filter((mark) => mark.at < 0.98);

  return { lanes, years };
}
