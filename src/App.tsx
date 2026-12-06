import { useState } from 'react';
import { SkillTree } from './components/SkillTree';
import { SkillWorkspace } from './components/SkillWorkspace';
import type { SkillModule } from './core/types';
import { SKILL_MODULES } from './skills';

export function App() {
  const [selectedSkill, setSelectedSkill] = useState<SkillModule | null>(null);

  if (selectedSkill) {
    return (
      <SkillWorkspace
        skill={selectedSkill}
        onBackToTree={() => setSelectedSkill(null)}
      />
    );
  }

  return (
    <SkillTree
      skills={SKILL_MODULES}
      onSelectSkill={(skill) => setSelectedSkill(skill)}
    />
  );
}

export default App;
