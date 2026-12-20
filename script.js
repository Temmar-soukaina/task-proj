const Priority = Object.freeze({
  HIGH: "High",
  MEDIUM: "Medium",
  LOW: "Low",
});

function createTask(name, start, end, priority) {
  return { name, start, end, priority };
}

const tasks = [
  createTask("Write report",   9,  11, Priority.HIGH),
  createTask("Team meeting",   10, 12, Priority.MEDIUM),
  createTask("Code review",    13, 14, Priority.HIGH),
  createTask("Lunch",          12, 13, Priority.LOW),
  createTask("Email triage",   14, 15, Priority.MEDIUM),
  createTask("Standup",        9,  10, Priority.LOW),
];

function sortByStartTime(tasks) {
  return [...tasks].sort((a, b) => a.start - b.start);
}

function groupByPriority(tasks) {
  const groups = new Map();
  for (const task of tasks) {
    if (!groups.has(task.priority)) {
      groups.set(task.priority, []);
    }
    groups.get(task.priority).push(task);
  }
  return groups;
}

function detectOverlaps(tasks) {
  if (tasks.length < 2) return [];
  const sorted = [...tasks].sort((a, b) => a.start - b.start);
  const overlaps = [];

  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1];
    const curr = sorted[i];
    if (curr.start < prev.end) {
      overlaps.push([prev, curr]);
    }
  }
  return overlaps;
}

function detectAllOverlaps(tasks) {
  if (tasks.length < 2) return [];
  const sorted = [...tasks].sort((a, b) => a.start - b.start);
  const overlaps = [];
  let active = null;

  for (const curr of sorted) {
    if (active && curr.start < active.end) {
      overlaps.push([active, curr]);
    }
    if (!active || curr.end > active.end) {
      active = curr;
    }
  }
  return overlaps;
}

function estimateMemoryUsage(tasks) {
  const OBJECT_OVERHEAD = 40;
  const STRING_OVERHEAD = 16;
  const NUMBER_BYTES = 8;
  const ARRAY_OVERHEAD = 32;

  let total = ARRAY_OVERHEAD;
  for (const task of tasks) {
    total += OBJECT_OVERHEAD;
    total += task.name.length * 2 + STRING_OVERHEAD;
    total += task.priority.length * 2 + STRING_OVERHEAD;
    total += NUMBER_BYTES * 2;
  }

  return {
    bytes: total,
    kilobytes: (total / 1024).toFixed(2),
    megabytes: (total / (1024 * 1024)).toFixed(4),
    taskCount: tasks.length,
  };
}


const sorted   = sortByStartTime(tasks);
const grouped  = groupByPriority(tasks);
const overlaps = detectOverlaps(tasks);
const memory   = estimateMemoryUsage(tasks);

console.log("Tasks sorted by start time ");
sorted.forEach(t =>
  console.log(`${t.start}-${t.end} | ${t.name} (${t.priority})`)
);

console.log("\n Grouped by priority ");
for (const [priority, list] of grouped) {
  console.log(`${priority}:`, list.map(t => t.name));
}

console.log("\n Overlapping tasks ");
overlaps.forEach(([a, b]) =>
  console.log(`${a.name} (${a.start}-${a.end}) <-> ${b.name} (${b.start}-${b.end})`)
);

console.log("\n Estimated memory usage");
console.log(memory);