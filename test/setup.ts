type FakeNode = { createEl: () => FakeNode; appendText: () => void };

const fakeNode = (): FakeNode => ({ createEl: fakeNode, appendText: () => undefined });

globalThis.createFragment = ((callback?: (fragment: FakeNode) => void) => {
  const fragment = fakeNode();
  callback?.(fragment);
  return fragment;
}) as unknown as typeof createFragment;
