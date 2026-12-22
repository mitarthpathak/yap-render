// common words which were missing before. signs are based on indiansignlanguage.org and islrtc dictionary

const finish = (ref) => {
    if (ref.pending === false) {
        ref.pending = true;
        ref.animate();
    }
};

// index finger tap the chest 2 times
export const I = (ref) => {
    let a = [];
    a.push(["mixamorigRightHandIndex1", "rotation", "z", 0.6, "+"]);
    a.push(["mixamorigRightHandMiddle1", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandMiddle2", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandMiddle3", "rotation", "z", Math.PI/2.5, "+"]);
    a.push(["mixamorigRightHandRing1", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandRing2", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandRing3", "rotation", "z", Math.PI/2.5, "+"]);
    a.push(["mixamorigRightHandPinky1", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandPinky2", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandPinky3", "rotation", "z", Math.PI/2.5, "+"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "x", Math.PI/3, "+"]);
    a.push(["mixamorigRightHandThumb2", "rotation", "y", -Math.PI/3, "-"]);

    a.push(["mixamorigRightArm", "rotation", "x", 0.134, "+"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0.381, "+"]);
    a.push(["mixamorigRightArm", "rotation", "z", 0.288, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "x", 0.4, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.9, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "z", -0.339, "-"]);
    a.push(["mixamorigRightHand", "rotation", "x", -0.927, "-"]);
    a.push(["mixamorigRightHand", "rotation", "y", 0.058, "+"]);
    a.push(["mixamorigRightHand", "rotation", "z", 0.707, "+"]);
    ref.animations.push(a);

    a = []; a.push(["mixamorigRightForeArm", "rotation", "y", 2.091, "+"]); ref.animations.push(a);
    a = []; a.push(["mixamorigRightForeArm", "rotation", "y", 1.98, "-"]); ref.animations.push(a);
    a = []; a.push(["mixamorigRightForeArm", "rotation", "y", 2.091, "+"]); ref.animations.push(a);

    // lift finger first or it will go through the chest
    a = [];
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.9, "-"]);
    a.push(["mixamorigRightHand", "rotation", "x", 0, "+"]);
    a.push(["mixamorigRightHand", "rotation", "y", 0, "-"]);
    a.push(["mixamorigRightHand", "rotation", "z", 0, "-"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightHandIndex1", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandMiddle1", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandMiddle2", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandMiddle3", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandRing1", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandRing2", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandRing3", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandPinky1", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandPinky2", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandPinky3", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "x", 0, "-"]);
    a.push(["mixamorigRightHandThumb2", "rotation", "y", 0, "+"]);
    a.push(["mixamorigRightArm", "rotation", "x", 0, "-"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0, "-"]);
    a.push(["mixamorigRightArm", "rotation", "z", Math.PI/3, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "x", 0, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", Math.PI/1.5, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "z", 0, "+"]);
    ref.animations.push(a);
    finish(ref);
};

// flat palm pat on chest 2 times
export const MY = (ref) => {
    let a = [];
    a.push(["mixamorigRightHandThumb1", "rotation", "y", -0.4, "-"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "z", -0.4, "-"]);
    a.push(["mixamorigRightArm", "rotation", "x", -0.20, "-"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0.37, "+"]);
    a.push(["mixamorigRightArm", "rotation", "z", 0.91, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "x", 0.08, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.87, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "z", 0.03, "+"]);
    a.push(["mixamorigRightHand", "rotation", "x", -1.03, "-"]);
    a.push(["mixamorigRightHand", "rotation", "y", -0.24, "-"]);
    a.push(["mixamorigRightHand", "rotation", "z", 0.84, "+"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightArm", "rotation", "x", -0.06, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 2.10, "+"]);
    ref.animations.push(a);
    a = [];
    a.push(["mixamorigRightArm", "rotation", "x", -0.16, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.95, "-"]);
    ref.animations.push(a);
    a = [];
    a.push(["mixamorigRightArm", "rotation", "x", -0.06, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 2.10, "+"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightHandThumb1", "rotation", "y", 0, "+"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "z", 0, "+"]);
    a.push(["mixamorigRightArm", "rotation", "x", 0, "+"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0, "-"]);
    a.push(["mixamorigRightArm", "rotation", "z", Math.PI/3, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "x", 0, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", Math.PI/1.5, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHand", "rotation", "x", 0, "+"]);
    a.push(["mixamorigRightHand", "rotation", "y", 0, "+"]);
    a.push(["mixamorigRightHand", "rotation", "z", 0, "-"]);
    ref.animations.push(a);
    finish(ref);
};

// open palm push to other person 2 times. YOU use index finger
export const YOUR = (ref) => {
    let a = [];
    a.push(["mixamorigRightHandThumb1", "rotation", "y", -0.4, "-"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "z", -0.4, "-"]);
    a.push(["mixamorigRightArm", "rotation", "x", -0.16, "-"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0.40, "+"]);
    a.push(["mixamorigRightArm", "rotation", "z", 0.99, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "x", 0.12, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.73, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "z", -0.02, "-"]);
    a.push(["mixamorigRightHand", "rotation", "x", 1.30, "+"]);
    a.push(["mixamorigRightHand", "rotation", "y", -0.33, "-"]);
    a.push(["mixamorigRightHand", "rotation", "z", -0.85, "-"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightArm", "rotation", "x", -0.46, "-"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0.59, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.26, "-"]);
    a.push(["mixamorigRightHand", "rotation", "z", -0.92, "-"]);
    ref.animations.push(a);
    a = [];
    a.push(["mixamorigRightArm", "rotation", "x", -0.26, "+"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0.46, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.58, "+"]);
    a.push(["mixamorigRightHand", "rotation", "z", -0.87, "+"]);
    ref.animations.push(a);
    a = [];
    a.push(["mixamorigRightArm", "rotation", "x", -0.46, "-"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0.59, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.26, "-"]);
    a.push(["mixamorigRightHand", "rotation", "z", -0.92, "-"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightHandThumb1", "rotation", "y", 0, "+"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "z", 0, "+"]);
    a.push(["mixamorigRightArm", "rotation", "x", 0, "+"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0, "-"]);
    a.push(["mixamorigRightArm", "rotation", "z", Math.PI/3, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "x", 0, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", Math.PI/1.5, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "z", 0, "+"]);
    a.push(["mixamorigRightHand", "rotation", "x", 0, "-"]);
    a.push(["mixamorigRightHand", "rotation", "y", 0, "+"]);
    a.push(["mixamorigRightHand", "rotation", "z", 0, "+"]);
    ref.animations.push(a);
    finish(ref);
};

// fists crossed on heart like a hug
export const LOVE = (ref) => {
    let a = [];
    a.push(["mixamorigRightHandIndex1", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandIndex2", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandIndex3", "rotation", "z", Math.PI/3, "+"]);
    a.push(["mixamorigRightHandMiddle1", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandMiddle2", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandMiddle3", "rotation", "z", Math.PI/3, "+"]);
    a.push(["mixamorigRightHandRing1", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandRing2", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandRing3", "rotation", "z", Math.PI/3, "+"]);
    a.push(["mixamorigRightHandPinky1", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandPinky2", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandPinky3", "rotation", "z", Math.PI/3, "+"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "x", Math.PI/3, "+"]);
    a.push(["mixamorigLeftHandIndex1", "rotation", "z", -Math.PI/2, "-"]);
    a.push(["mixamorigLeftHandIndex2", "rotation", "z", -Math.PI/2, "-"]);
    a.push(["mixamorigLeftHandIndex3", "rotation", "z", -Math.PI/3, "-"]);
    a.push(["mixamorigLeftHandMiddle1", "rotation", "z", -Math.PI/2, "-"]);
    a.push(["mixamorigLeftHandMiddle2", "rotation", "z", -Math.PI/2, "-"]);
    a.push(["mixamorigLeftHandMiddle3", "rotation", "z", -Math.PI/3, "-"]);
    a.push(["mixamorigLeftHandRing1", "rotation", "z", -Math.PI/2, "-"]);
    a.push(["mixamorigLeftHandRing2", "rotation", "z", -Math.PI/2, "-"]);
    a.push(["mixamorigLeftHandRing3", "rotation", "z", -Math.PI/3, "-"]);
    a.push(["mixamorigLeftHandPinky1", "rotation", "z", -Math.PI/2, "-"]);
    a.push(["mixamorigLeftHandPinky2", "rotation", "z", -Math.PI/2, "-"]);
    a.push(["mixamorigLeftHandPinky3", "rotation", "z", -Math.PI/3, "-"]);
    a.push(["mixamorigLeftHandThumb1", "rotation", "x", Math.PI/3, "+"]);

    a.push(["mixamorigRightArm", "rotation", "x", -0.9, "-"]);
    a.push(["mixamorigRightArm", "rotation", "z", 0.95, "-"]);
    a.push(["mixamorigRightArm", "rotation", "y", 1.1, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.8, "-"]);
    a.push(["mixamorigRightHand", "rotation", "x", -0.6, "-"]);
    a.push(["mixamorigLeftArm", "rotation", "x", -0.5, "-"]);
    a.push(["mixamorigLeftArm", "rotation", "y", -1.1, "-"]);
    a.push(["mixamorigLeftForeArm", "rotation", "y", -1.95, "+"]);
    a.push(["mixamorigLeftHand", "rotation", "x", -0.5, "-"]);
    a.push(["mixamorigNeck", "rotation", "x", Math.PI/8, "+"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigSpine", "rotation", "y", 0.15, "+"]);
    ref.animations.push(a);
    a = [];
    a.push(["mixamorigSpine", "rotation", "y", -0.15, "-"]);
    ref.animations.push(a);
    a = [];
    a.push(["mixamorigSpine", "rotation", "y", 0, "+"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightHandIndex1", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandIndex2", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandIndex3", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandMiddle1", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandMiddle2", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandMiddle3", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandRing1", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandRing2", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandRing3", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandPinky1", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandPinky2", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandPinky3", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "x", 0, "-"]);
    a.push(["mixamorigLeftHandIndex1", "rotation", "z", 0, "+"]);
    a.push(["mixamorigLeftHandIndex2", "rotation", "z", 0, "+"]);
    a.push(["mixamorigLeftHandIndex3", "rotation", "z", 0, "+"]);
    a.push(["mixamorigLeftHandMiddle1", "rotation", "z", 0, "+"]);
    a.push(["mixamorigLeftHandMiddle2", "rotation", "z", 0, "+"]);
    a.push(["mixamorigLeftHandMiddle3", "rotation", "z", 0, "+"]);
    a.push(["mixamorigLeftHandRing1", "rotation", "z", 0, "+"]);
    a.push(["mixamorigLeftHandRing2", "rotation", "z", 0, "+"]);
    a.push(["mixamorigLeftHandRing3", "rotation", "z", 0, "+"]);
    a.push(["mixamorigLeftHandPinky1", "rotation", "z", 0, "+"]);
    a.push(["mixamorigLeftHandPinky2", "rotation", "z", 0, "+"]);
    a.push(["mixamorigLeftHandPinky3", "rotation", "z", 0, "+"]);
    a.push(["mixamorigLeftHandThumb1", "rotation", "x", 0, "-"]);

    a.push(["mixamorigRightArm", "rotation", "x", 0, "+"]);
    a.push(["mixamorigRightArm", "rotation", "z", Math.PI/3, "+"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", Math.PI/1.5, "+"]);
    a.push(["mixamorigRightHand", "rotation", "x", 0, "+"]);
    a.push(["mixamorigLeftArm", "rotation", "x", 0, "+"]);
    a.push(["mixamorigLeftArm", "rotation", "y", 0, "+"]);
    a.push(["mixamorigLeftForeArm", "rotation", "y", -Math.PI/1.5, "-"]);
    a.push(["mixamorigLeftHand", "rotation", "x", 0, "+"]);
    a.push(["mixamorigNeck", "rotation", "x", Math.PI/12, "-"]);
    ref.animations.push(a);
    finish(ref);
};

// two index fingers up come together like 2 people meeting
export const MEET = (ref) => {
    let a = [];
    a.push(["mixamorigRightHandMiddle1", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandMiddle2", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandMiddle3", "rotation", "z", Math.PI/3, "+"]);
    a.push(["mixamorigRightHandRing1", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandRing2", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandRing3", "rotation", "z", Math.PI/3, "+"]);
    a.push(["mixamorigRightHandPinky1", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandPinky2", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandPinky3", "rotation", "z", Math.PI/3, "+"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "x", Math.PI/3, "+"]);
    a.push(["mixamorigRightHandThumb2", "rotation", "y", -Math.PI/3, "-"]);
    a.push(["mixamorigLeftHandMiddle1", "rotation", "z", -Math.PI/2, "-"]);
    a.push(["mixamorigLeftHandMiddle2", "rotation", "z", -Math.PI/2, "-"]);
    a.push(["mixamorigLeftHandMiddle3", "rotation", "z", -Math.PI/3, "-"]);
    a.push(["mixamorigLeftHandRing1", "rotation", "z", -Math.PI/2, "-"]);
    a.push(["mixamorigLeftHandRing2", "rotation", "z", -Math.PI/2, "-"]);
    a.push(["mixamorigLeftHandRing3", "rotation", "z", -Math.PI/3, "-"]);
    a.push(["mixamorigLeftHandPinky1", "rotation", "z", -Math.PI/2, "-"]);
    a.push(["mixamorigLeftHandPinky2", "rotation", "z", -Math.PI/2, "-"]);
    a.push(["mixamorigLeftHandPinky3", "rotation", "z", -Math.PI/3, "-"]);
    a.push(["mixamorigLeftHandThumb1", "rotation", "x", Math.PI/3, "+"]);
    a.push(["mixamorigLeftHandThumb2", "rotation", "y", Math.PI/3, "+"]);

    a.push(["mixamorigRightArm", "rotation", "x", -0.4, "-"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0.45, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.4, "-"]);
    a.push(["mixamorigRightHand", "rotation", "y", 0.8, "+"]);
    a.push(["mixamorigRightHand", "rotation", "z", -0.8, "-"]);
    a.push(["mixamorigLeftArm", "rotation", "x", -0.4, "-"]);
    a.push(["mixamorigLeftArm", "rotation", "y", -0.45, "-"]);
    a.push(["mixamorigLeftForeArm", "rotation", "y", -1.4, "+"]);
    a.push(["mixamorigLeftHand", "rotation", "y", -0.8, "-"]);
    a.push(["mixamorigLeftHand", "rotation", "z", 0.8, "+"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightArm", "rotation", "y", 0.9, "+"]);
    a.push(["mixamorigLeftArm", "rotation", "y", -0.9, "-"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightHandMiddle1", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandMiddle2", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandMiddle3", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandRing1", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandRing2", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandRing3", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandPinky1", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandPinky2", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandPinky3", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "x", 0, "-"]);
    a.push(["mixamorigRightHandThumb2", "rotation", "y", 0, "+"]);
    a.push(["mixamorigLeftHandMiddle1", "rotation", "z", 0, "+"]);
    a.push(["mixamorigLeftHandMiddle2", "rotation", "z", 0, "+"]);
    a.push(["mixamorigLeftHandMiddle3", "rotation", "z", 0, "+"]);
    a.push(["mixamorigLeftHandRing1", "rotation", "z", 0, "+"]);
    a.push(["mixamorigLeftHandRing2", "rotation", "z", 0, "+"]);
    a.push(["mixamorigLeftHandRing3", "rotation", "z", 0, "+"]);
    a.push(["mixamorigLeftHandPinky1", "rotation", "z", 0, "+"]);
    a.push(["mixamorigLeftHandPinky2", "rotation", "z", 0, "+"]);
    a.push(["mixamorigLeftHandPinky3", "rotation", "z", 0, "+"]);
    a.push(["mixamorigLeftHandThumb1", "rotation", "x", 0, "-"]);
    a.push(["mixamorigLeftHandThumb2", "rotation", "y", 0, "-"]);

    a.push(["mixamorigRightArm", "rotation", "x", 0, "+"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", Math.PI/1.5, "+"]);
    a.push(["mixamorigRightHand", "rotation", "y", 0, "-"]);
    a.push(["mixamorigRightHand", "rotation", "z", 0, "+"]);
    a.push(["mixamorigLeftArm", "rotation", "x", 0, "+"]);
    a.push(["mixamorigLeftArm", "rotation", "y", 0, "+"]);
    a.push(["mixamorigLeftForeArm", "rotation", "y", -Math.PI/1.5, "-"]);
    a.push(["mixamorigLeftHand", "rotation", "y", 0, "+"]);
    a.push(["mixamorigLeftHand", "rotation", "z", 0, "-"]);
    ref.animations.push(a);
    finish(ref);
};

// left arm is the horizon and right arm rise like sun
export const MORNING = (ref) => {
    let a = [];
    a.push(["mixamorigLeftArm", "rotation", "x", -0.28, "-"]);
    a.push(["mixamorigLeftArm", "rotation", "y", -1.46, "-"]);
    a.push(["mixamorigLeftArm", "rotation", "z", -0.83, "+"]);
    a.push(["mixamorigLeftForeArm", "rotation", "y", -1.46, "+"]);
    a.push(["mixamorigLeftHand", "rotation", "x", 0.55, "+"]);
    a.push(["mixamorigLeftHand", "rotation", "y", -0.37, "-"]);

    a.push(["mixamorigRightArm", "rotation", "x", -0.63, "-"]);
    a.push(["mixamorigRightArm", "rotation", "y", 1.28, "+"]);
    a.push(["mixamorigRightArm", "rotation", "z", 0.98, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "x", -0.2, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.34, "-"]);
    a.push(["mixamorigRightHand", "rotation", "x", -1.22, "-"]);
    a.push(["mixamorigRightHand", "rotation", "z", 0.24, "+"]);
    a.push(["mixamorigNeck", "rotation", "x", Math.PI/9, "+"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightArm", "rotation", "x", -0.75, "-"]);
    a.push(["mixamorigRightArm", "rotation", "y", 1.19, "-"]);
    a.push(["mixamorigRightArm", "rotation", "z", 1.16, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "x", -1.03, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.8, "+"]);
    a.push(["mixamorigRightHand", "rotation", "x", -1.63, "-"]);
    a.push(["mixamorigRightHand", "rotation", "y", 0.16, "+"]);
    a.push(["mixamorigRightHand", "rotation", "z", 0.15, "-"]);
    a.push(["mixamorigNeck", "rotation", "x", 0, "-"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigLeftArm", "rotation", "y", -0.7, "+"]);
    a.push(["mixamorigLeftForeArm", "rotation", "y", -1.2, "+"]);

    a.push(["mixamorigRightArm", "rotation", "x", 0, "+"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0, "-"]);
    a.push(["mixamorigRightArm", "rotation", "z", Math.PI/3, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "x", 0, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", Math.PI/1.5, "+"]);
    a.push(["mixamorigRightHand", "rotation", "x", 0, "+"]);
    a.push(["mixamorigRightHand", "rotation", "y", 0, "-"]);
    a.push(["mixamorigRightHand", "rotation", "z", 0, "-"]);
    a.push(["mixamorigNeck", "rotation", "x", Math.PI/12, "+"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigLeftArm", "rotation", "x", 0, "+"]);
    a.push(["mixamorigLeftArm", "rotation", "y", 0, "+"]);
    a.push(["mixamorigLeftArm", "rotation", "z", -Math.PI/3, "-"]);
    a.push(["mixamorigLeftForeArm", "rotation", "y", -Math.PI/1.5, "-"]);
    a.push(["mixamorigLeftHand", "rotation", "x", 0, "-"]);
    a.push(["mixamorigLeftHand", "rotation", "y", 0, "+"]);
    ref.animations.push(a);
    finish(ref);
};
