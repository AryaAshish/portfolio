export type Story = {
  category: string; title: string; change: string; take: string; source: string; url: string; metric?: string; metricLabel?: string;
};
export type Edition = { date: string; theme: string; summary: string; stories: Story[] };
export const editions: Edition[] = [{
  date: '2027-01-02', theme: 'Bigger models. Smaller friction.',
  summary: 'Four developments worth your time: a huge base checkpoint, parallel coding agents, better session control, and a price increase.',
  stories: [
    { category: 'Models & open weights', title: 'River-1 arrives at 2.66 trillion parameters.', change: 'River-1 Base reports 2.66T total parameters, 52.8B active and a 1M-token context window. It is a base checkpoint with a custom license, not a ready-made assistant.', take: 'Active parameters and total memory are different constraints. Before testing it, check the license, hardware requirements and actual long-context quality.', source: 'Hugging Face · model card', url: 'https://huggingface.co/riverai-org/River-1-Base', metric: '2.66T', metricLabel: 'total parameters' },
    { category: 'Agent infrastructure', title: 'Arcee puts parallel agents in isolated worktrees.', change: 'Taskling offers parallel work in isolated Git worktrees, multi-provider support and scheduled jobs.', take: 'Parallel work is useful when tasks are genuinely independent. Integration, conflicting assumptions and review still need a plan.', source: 'Arcee · Taskling', url: 'https://www.arcee.ai/taskling' },
    { category: 'Developer tooling', title: 'Qwen Code improves managed sessions and permission controls.', change: 'Version 0.36.0, released January 1, adds controls to existing managed sessions and changes permission handling.', take: 'Watch how session boundaries and permissions affect unattended workflows before expanding autonomy.', source: 'GitHub · release notes', url: 'https://github.com/QwenLM/qwen-code/releases/tag/v0.36.0' },
    { category: 'Economics', title: 'Gemini 3.8 Flash paid token rates double.', change: 'From January 1, standard paid input rose from $0.75 to $1.50 per million tokens, and output from $3.75 to $7.50.', take: 'Routing decisions should include actual end-to-end cost, completion quality and retries, not just the model name or token price.', source: 'Google · pricing', url: 'https://aistudio.google.com/docs/pricing#gemini-3.8-flash', metric: '2×', metricLabel: 'standard paid token price' },
  ],
}];
