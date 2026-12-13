export function questList(run) {
  const totalShards = run.shards + run.shardsLeft.size;
  return [
    { label: 'Find the brass key', value: run.hasKey ? 'done' : 'search', done: run.hasKey },
    { label: 'Gather star shards', value: `${run.shards}/${totalShards}`, done: run.shardsLeft.size === 0 },
    { label: 'Reach the glowing exit', value: run.hasKey && run.shardsLeft.size === 0 ? 'open' : 'locked', done: run.finished },
  ];
}

export function objectiveText(run) {
  if (!run.hasKey) return 'Find the brass key, gather every star shard, then reach the glowing exit.';
  if (run.shardsLeft.size) return `The door will open. ${run.shardsLeft.size} star shard${run.shardsLeft.size === 1 ? ' still glitters' : 's still glitter'} in the maze.`;
  return 'The exit is open — run for the green gate before the sentries close in.';
}
