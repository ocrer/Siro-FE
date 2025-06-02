import { SafeUrlPipePipe } from './safe-url.pipe';

describe('SafeUrlPipePipe', () => {
  it('create an instance', () => {
    const pipe = new SafeUrlPipePipe();
    expect(pipe).toBeTruthy();
  });
});
