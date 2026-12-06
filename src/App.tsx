import { useMemo, useState } from 'react';
import { BriefingModal } from './components/BriefingModal';
import { SkillTree } from './components/SkillTree';
import { DrillWrapper } from './core/DrillWrapper';
import { getSkillMasteryStats } from './core/scheduler';
import type { SkillModule } from './core/types';
import { SKILL_MODULES } from './skills';

export function App() {
  const [briefingSkill, setBriefingSkill] = useState<SkillModule | null>(null);
  const [activeDrillSkill, setActiveDrillSkill] = useState<SkillModule | null>(
    null
  );

  const briefingDueCount = useMemo(() => {
    if (!briefingSkill) return 0;
    return getSkillMasteryStats(
      briefingSkill.id,
      briefingSkill.createInitialItems()
    ).dueCount;
  }, [briefingSkill]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {activeDrillSkill ? (
          <DrillWrapper
            skill={activeDrillSkill}
            onExit={() => setActiveDrillSkill(null)}
          />
        ) : (
          <SkillTree
            skills={SKILL_MODULES}
            onSelectSkill={(skill) => setBriefingSkill(skill)}
          />
        )}
      </div>

      {briefingSkill && (
        <BriefingModal
          skill={briefingSkill}
          dueCount={briefingDueCount}
          onClose={() => setBriefingSkill(null)}
          onStartDrill={() => {
            const target = briefingSkill;
            setBriefingSkill(null);
            setActiveDrillSkill(target);
          }}
        />
      )}
    </div>
  );
}

export default App;
