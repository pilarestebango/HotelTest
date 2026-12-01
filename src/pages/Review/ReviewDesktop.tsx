import { useState, type ReactNode } from 'react';
import Logo, { TrialChip } from '@/components/ui/Logo';
import { CheckIcon } from '@/components/ui/icons';
import { useOnboarding } from '@/context/OnboardingContext';
import { OWNER, PROPERTY, REVIEW_ITEMS } from '@/features/review/data';
import AskMia from '@/features/review/components/AskMia';
import AutoAppliedCard from '@/features/review/components/AutoAppliedCard';
import PreviewBanner from '@/features/review/components/PreviewBanner';
import ReadinessCard from '@/features/review/components/ReadinessCard';
import ResumeBanner from '@/features/review/components/ResumeBanner';
import ReviewCard from '@/features/review/components/ReviewCard';
import SavedIndicator from '@/features/review/components/SavedIndicator';
import SidePanel from '@/features/review/components/SidePanel';
import Stepper from '@/features/review/components/Stepper';
import type { ReviewItem } from '@/features/review/types';
import s from './ReviewDesktop.module.css';

const NEEDS_YOU = REVIEW_ITEMS.filter((i) => i.tier === 'critical' || i.tier === 'missing');
const QUICK_CHECKS = REVIEW_ITEMS.filter((i) => i.tier === 'high' || i.tier === 'medium');

export default function ReviewDesktop() {
  const { decisions, openItems, settingsTotal } = useOnboarding();
  const [miaOpen, setMiaOpen] = useState(false);
  const left = (items: ReviewItem[]) => items.filter((i) => !decisions[i.id]).length;

  return (
    <div className={s.page}>
      <header className={s.topbar}>
        <div className={`container ${s.topbarInner}`}>
          <div className={s.brand}>
            <Logo />
            <span className={s.property}>{PROPERTY.name}</span>
          </div>
          <Stepper current={2} />
        </div>
      </header>
      <PreviewBanner />

      <div className={`container ${s.body}`}>
        <ResumeBanner />

        <div className={s.grid}>
          <div className={s.intro}>
            <p className={s.greeting}>Time to review, {OWNER.firstName}</p>
            <h1 className={s.h1}>We've set up {PROPERTY.name}. Check what matters.</h1>
            <p className={s.lead}>
              We drafted <strong>{settingsTotal} settings</strong> from your Booking.com listing and website.{' '}
              {openItems.length > 0 ? (
                <><strong>{openItems.length} need your eye.</strong></>
              ) : (
                <strong>You've checked them all.</strong>
              )}
            </p>
            <ul className={s.chips}>
              <li className={s.chip}><span className={s.tick} aria-hidden><CheckIcon size={10} /></span>Booking.com listing · simulated</li>
              <li className={s.chip}><span className={s.tick} aria-hidden><CheckIcon size={10} /></span>Your website · simulated</li>
            </ul>
            <div className={s.meta}>
              <SavedIndicator />
              <TrialChip />
            </div>
          </div>
          <ReadinessCard />
        </div>

        <div className={s.grid}>
          <div className={s.sections}>
            <Section title="Needs you" note="Money, tax and rooms. A person always confirms these." left={left(NEEDS_YOU)}>
              {NEEDS_YOU.map((i) => <ReviewCard key={i.id} item={i} />)}
            </Section>
            <Section title="Quick checks" note="Policies and times. Check they match how you run the hotel." left={left(QUICK_CHECKS)}>
              {QUICK_CHECKS.map((i) => <ReviewCard key={i.id} item={i} />)}
            </Section>
            <Section title="Already set up" note="Low-risk details we applied for you.">
              <AutoAppliedCard />
            </Section>
          </div>
          <aside className={s.aside}>
            <SidePanel />
          </aside>
        </div>
      </div>

      <AskMia open={miaOpen} onOpenChange={setMiaOpen} />
    </div>
  );
}

function Section({ title, note, left, children }: { title: string; note: string; left?: number; children: ReactNode }) {
  return (
    <section className={s.section} aria-label={title}>
      <div className={s.sectionHead}>
        <h2>{title}</h2>
        <p className={s.sectionNote}>{note}</p>
        {left !== undefined && <p className={s.left}>{left === 0 ? 'All done' : `${left} left`}</p>}
      </div>
      {children}
    </section>
  );
}
