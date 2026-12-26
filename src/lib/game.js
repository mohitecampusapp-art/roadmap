// Game rules: XP, levels aur phase-lock ka hisaab yahin hota hai (UI se alag, taaki test/badal aasan ho).

export const TITLES = ['Rookie', 'Apprentice', 'Builder', 'Engineer', 'Senior', 'Architect', 'Legend'];

export const XP = { task: 10, checkpoint: 5, gate: 20, phaseClear: 100 };

// checkbox keys (purane HTML version jaise hi, taaki purana progress match kare)
export const taskKey = (p, i) => `${p}-${i}`;
export const cpKey = (p, i, j) => `c${p}-${i}-${j}`;
export const gateKey = (p, i) => `g${p}-${i}`;

export function computeStats(phases, checks, lockOn) {
  let xp = 0;
  let maxXp = 0;
  let doneTasks = 0;
  let totalTasks = 0;
  let prevPassed = true; // pichla phase 'clear': gate pass YA saare topics done

  const perPhase = phases.map((ph, pi) => {
    const tasks = ph.tasks.length;
    const tasksDone = ph.tasks.filter((_, i) => checks[taskKey(ph.n, i)]).length;
    const cps = ph.tasks.reduce((s, t) => s + t.cp.length, 0);
    const cpsDone = ph.tasks.reduce(
      (s, t, i) => s + t.cp.filter((_, j) => checks[cpKey(ph.n, i, j)]).length,
      0,
    );
    const gates = ph.gate.length;
    const gatesDone = ph.gate.filter((_, i) => checks[gateKey(ph.n, i)]).length;
    const passed = gates > 0 && gatesDone === gates;
    const locked = lockOn && pi > 0 && !prevPassed;
    prevPassed = passed || (tasks > 0 && tasksDone === tasks);

    xp += tasksDone * XP.task + cpsDone * XP.checkpoint + gatesDone * XP.gate + (passed ? XP.phaseClear : 0);
    maxXp += tasks * XP.task + cps * XP.checkpoint + gates * XP.gate + XP.phaseClear;
    doneTasks += tasksDone;
    totalTasks += tasks;

    return { tasks, tasksDone, cps, cpsDone, gates, gatesDone, passed, locked };
  });

  const level = Math.min(TITLES.length, 1 + Math.floor((xp / maxXp) * TITLES.length));
  return {
    phases: perPhase,
    xp,
    maxXp,
    level,
    levelTitle: TITLES[level - 1],
    doneTasks,
    totalTasks,
    percent: totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0,
    allPassed: perPhase.length > 0 && perPhase.every((p) => p.passed),
  };
}
