'use client';

import { HeroSection } from '../components/sections/HeroSection';
import { DemoSection } from '../components/sections/DemoSection';
import { ProblemSolution } from '../components/sections/ProblemSolution';
import { MentorsGrid } from '../components/sections/MentorsGrid';
import { TechArchitecture } from '../components/sections/TechArchitecture';
import { InsightSection } from '../components/sections/InsightSection';
import { ComparisonTable } from '../components/sections/ComparisonTable';
import { CTASection } from '../components/sections/CTASection';

export default function Home() {
  return (
    <div className="flex flex-col w-full min-h-screen">
      <HeroSection />
      <DemoSection />
      <ProblemSolution />
      <MentorsGrid />
      <TechArchitecture />
      <InsightSection />
      <ComparisonTable />
      <CTASection />
    </div>
  );
}
