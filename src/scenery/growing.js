// Plants are placed a square of land at a time as the eye comes near, and a whole square can take longer than a frame has. So each is a generator
// that stops every few places, and a frame gives it no more than BUDGET.
const BUDGET = 1.5; // ms a frame

export class Growing {
  constructor(now = () => performance.now()) { this.now = now; this.job = null; }

  // Lets go of the square that is being planted, unless it is still wanted. It is then asked for again.
  stop(wanted = () => false) { if (this.job && !wanted(this.job)) this.job = null; }

  // next(): the next square to plant, { steps, ... }, or null. done(job, what it gave). all: every one of them now, for stills.
  run(all, next, done) {
    const end = all ? Infinity : this.now() + BUDGET;
    while ((this.job ??= next())) {
      const s = this.job.steps.next();
      if (s.done) { const { job } = this; this.job = null; done(job, s.value); }
      if (this.now() > end) return;
    }
  }
}
