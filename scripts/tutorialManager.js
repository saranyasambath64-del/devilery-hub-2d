export class TutorialManager {
  constructor() {
    this.active = false;
    this.step = 0; // 0: select/pickup, 1: sort/deliver, 2: complete goal, 3: done
  }

  reset(levelIndex) {
    this.active = levelIndex === 0;
    this.step = 0;
  }

  onPackageSelectedOrPickedUp() {
    if (!this.active) return;
    if (this.step === 0) {
      this.step = 1;
    }
  }

  onPackageDelivered(deliveredCount) {
    if (!this.active) return;
    if (this.step <= 1) {
      this.step = 2;
    } else if (deliveredCount >= 2) {
      this.step = 3;
      this.active = false;
    }
  }

  getBanner() {
    if (!this.active || this.step >= 3) return null;

    const steps = [
      {
        progress: 'STEP 1 / 3',
        text: 'Click any colored package in the Sorting Hub (or drive over it) to pick it up.',
      },
      {
        progress: 'STEP 2 / 3',
        text: 'Click the matching N, E, S, or W station (or drive there) to assign its route!',
      },
      {
        progress: 'STEP 3 / 3',
        text: 'Great! Deliver 6 packages before time runs out to unlock Level 2.',
      },
    ];

    return steps[this.step];
  }
}
