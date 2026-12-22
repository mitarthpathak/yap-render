const finish = (ref) => {
    if (ref.pending === false) {
        ref.pending = true;
        ref.animate();
    }
};

// both flat hands, palms up, pulled to the chest
export const COME = (ref) => {
    let a = [];
    a.push(["mixamorigRightArm", "rotation", "x", -0.8, "-"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0.3, "+"]);
    a.push(["mixamorigRightArm", "rotation", "z", Math.PI/2.6, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.0, "-"]);
    a.push(["mixamorigRightHand", "rotation", "x", -1.7, "-"]);
    a.push(["mixamorigRightHand", "rotation", "z", -0.1, "-"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "y", -0.3, "-"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "z", -0.8, "-"]);

    a.push(["mixamorigLeftArm", "rotation", "x", -0.8, "-"]);
    a.push(["mixamorigLeftArm", "rotation", "y", -0.3, "-"]);
    a.push(["mixamorigLeftArm", "rotation", "z", -Math.PI/2.6, "-"]);
    a.push(["mixamorigLeftForeArm", "rotation", "y", -1.0, "+"]);
    a.push(["mixamorigLeftHand", "rotation", "x", -1.7, "-"]);
    a.push(["mixamorigLeftHand", "rotation", "z", 0.1, "+"]);
    a.push(["mixamorigLeftHandThumb1", "rotation", "y", 0.3, "+"]);
    a.push(["mixamorigLeftHandThumb1", "rotation", "z", 0.8, "+"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightArm", "rotation", "x", 0.1, "+"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0.2, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.9, "+"]);
    a.push(["mixamorigRightHand", "rotation", "x", -1.5, "+"]);
    a.push(["mixamorigRightHand", "rotation", "z", 0.4, "+"]);

    a.push(["mixamorigLeftArm", "rotation", "x", 0.1, "+"]);
    a.push(["mixamorigLeftArm", "rotation", "y", -0.2, "+"]);
    a.push(["mixamorigLeftForeArm", "rotation", "y", -1.9, "-"]);
    a.push(["mixamorigLeftHand", "rotation", "x", -1.5, "+"]);
    a.push(["mixamorigLeftHand", "rotation", "z", -0.4, "-"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightArm", "rotation", "x", 0, "-"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0, "-"]);
    a.push(["mixamorigRightArm", "rotation", "z", Math.PI/3, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", Math.PI/1.5, "+"]);
    a.push(["mixamorigRightHand", "rotation", "x", 0, "+"]);
    a.push(["mixamorigRightHand", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "y", 0, "+"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "z", 0, "+"]);

    a.push(["mixamorigLeftArm", "rotation", "x", 0, "-"]);
    a.push(["mixamorigLeftArm", "rotation", "y", 0, "+"]);
    a.push(["mixamorigLeftArm", "rotation", "z", -Math.PI/3, "+"]);
    a.push(["mixamorigLeftForeArm", "rotation", "y", -Math.PI/1.5, "-"]);
    a.push(["mixamorigLeftHand", "rotation", "x", 0, "+"]);
    a.push(["mixamorigLeftHand", "rotation", "z", 0, "+"]);
    a.push(["mixamorigLeftHandThumb1", "rotation", "y", 0, "-"]);
    a.push(["mixamorigLeftHandThumb1", "rotation", "z", 0, "-"]);
    ref.animations.push(a);

    finish(ref);
};

// same as COME but palms down and hands move away
export const GO = (ref) => {
    let a = [];
    a.push(["mixamorigRightArm", "rotation", "x", 0.1, "+"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0.2, "+"]);
    a.push(["mixamorigRightArm", "rotation", "z", Math.PI/2.6, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.9, "-"]);
    a.push(["mixamorigRightHand", "rotation", "x", 1.15, "+"]);
    a.push(["mixamorigRightHand", "rotation", "z", 0.25, "+"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "y", -0.3, "-"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "z", -0.8, "-"]);

    a.push(["mixamorigLeftArm", "rotation", "x", 0.1, "+"]);
    a.push(["mixamorigLeftArm", "rotation", "y", -0.2, "-"]);
    a.push(["mixamorigLeftArm", "rotation", "z", -Math.PI/2.6, "-"]);
    a.push(["mixamorigLeftForeArm", "rotation", "y", -1.9, "+"]);
    a.push(["mixamorigLeftHand", "rotation", "x", 1.15, "+"]);
    a.push(["mixamorigLeftHand", "rotation", "z", -0.25, "-"]);
    a.push(["mixamorigLeftHandThumb1", "rotation", "y", 0.3, "+"]);
    a.push(["mixamorigLeftHandThumb1", "rotation", "z", 0.8, "+"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightArm", "rotation", "x", -0.8, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.0, "-"]);

    a.push(["mixamorigLeftArm", "rotation", "x", -0.8, "-"]);
    a.push(["mixamorigLeftForeArm", "rotation", "y", -1.0, "+"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightArm", "rotation", "x", 0, "+"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0, "-"]);
    a.push(["mixamorigRightArm", "rotation", "z", Math.PI/3, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", Math.PI/1.5, "+"]);
    a.push(["mixamorigRightHand", "rotation", "x", 0, "-"]);
    a.push(["mixamorigRightHand", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "y", 0, "+"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "z", 0, "+"]);

    a.push(["mixamorigLeftArm", "rotation", "x", 0, "+"]);
    a.push(["mixamorigLeftArm", "rotation", "y", 0, "+"]);
    a.push(["mixamorigLeftArm", "rotation", "z", -Math.PI/3, "+"]);
    a.push(["mixamorigLeftForeArm", "rotation", "y", -Math.PI/1.5, "-"]);
    a.push(["mixamorigLeftHand", "rotation", "x", 0, "-"]);
    a.push(["mixamorigLeftHand", "rotation", "z", 0, "+"]);
    a.push(["mixamorigLeftHandThumb1", "rotation", "y", 0, "-"]);
    a.push(["mixamorigLeftHandThumb1", "rotation", "z", 0, "-"]);
    ref.animations.push(a);

    finish(ref);
};

// right hand palm up, moves forward to other person. one hand only
export const GIVE = (ref) => {
    let a = [];
    a.push(["mixamorigRightArm", "rotation", "x", 0.1, "+"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0.2, "+"]);
    a.push(["mixamorigRightArm", "rotation", "z", Math.PI/2.6, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.9, "-"]);
    a.push(["mixamorigRightHand", "rotation", "x", -1.6, "-"]);
    a.push(["mixamorigRightHand", "rotation", "z", -0.2, "-"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "y", -0.3, "-"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "z", -0.8, "-"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightArm", "rotation", "x", -0.8, "-"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0.3, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.0, "-"]);
    a.push(["mixamorigRightHand", "rotation", "x", -1.7, "-"]);
    a.push(["mixamorigRightHand", "rotation", "z", -0.1, "+"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightArm", "rotation", "x", 0, "+"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0, "-"]);
    a.push(["mixamorigRightArm", "rotation", "z", Math.PI/3, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", Math.PI/1.5, "+"]);
    a.push(["mixamorigRightHand", "rotation", "x", 0, "+"]);
    a.push(["mixamorigRightHand", "rotation", "z", 0, "+"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "y", 0, "+"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "z", 0, "+"]);
    ref.animations.push(a);

    finish(ref);
};

// open hand reach forward and pull back in a fist (hamnosys, isl corpus)
export const TAKE = (ref) => {
    let a = [];
    a.push(["mixamorigRightArm", "rotation", "x", -0.74, "-"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0.30, "+"]);
    a.push(["mixamorigRightArm", "rotation", "z", 1.28, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "x", 0.48, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.17, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "z", -0.21, "-"]);
    a.push(["mixamorigRightHand", "rotation", "x", -2.1, "-"]);
    a.push(["mixamorigRightHand", "rotation", "y", 0.26, "+"]);
    a.push(["mixamorigRightHand", "rotation", "z", -0.28, "-"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightHandIndex1", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandIndex2", "rotation", "z", Math.PI/2.2, "+"]);
    a.push(["mixamorigRightHandIndex3", "rotation", "z", Math.PI/3, "+"]);
    a.push(["mixamorigRightHandMiddle1", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandMiddle2", "rotation", "z", Math.PI/2.2, "+"]);
    a.push(["mixamorigRightHandMiddle3", "rotation", "z", Math.PI/3, "+"]);
    a.push(["mixamorigRightHandRing1", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandRing2", "rotation", "z", Math.PI/2.2, "+"]);
    a.push(["mixamorigRightHandRing3", "rotation", "z", Math.PI/3, "+"]);
    a.push(["mixamorigRightHandPinky1", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandPinky2", "rotation", "z", Math.PI/2.2, "+"]);
    a.push(["mixamorigRightHandPinky3", "rotation", "z", Math.PI/3, "+"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "x", Math.PI/3, "+"]);
    a.push(["mixamorigRightHandThumb2", "rotation", "y", -Math.PI/3, "-"]);
    a.push(["mixamorigRightHandThumb3", "rotation", "y", -Math.PI/4, "-"]);

    a.push(["mixamorigRightArm", "rotation", "x", -0.34, "+"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0.26, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "x", 0.03, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.88, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "z", 0.18, "+"]);
    a.push(["mixamorigRightHand", "rotation", "x", -1.77, "+"]);
    a.push(["mixamorigRightHand", "rotation", "z", -0.62, "-"]);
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
    a.push(["mixamorigRightHandThumb2", "rotation", "y", 0, "+"]);
    a.push(["mixamorigRightHandThumb3", "rotation", "y", 0, "+"]);

    a.push(["mixamorigRightArm", "rotation", "x", 0, "+"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0, "-"]);
    a.push(["mixamorigRightArm", "rotation", "z", Math.PI/3, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "x", 0, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", Math.PI/1.5, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHand", "rotation", "x", 0, "+"]);
    a.push(["mixamorigRightHand", "rotation", "y", 0, "-"]);
    a.push(["mixamorigRightHand", "rotation", "z", 0, "+"]);
    ref.animations.push(a);

    finish(ref);
};

// flat hand on chest then goes down and out, palm turn down (hamnosys, isl corpus)
export const WANT = (ref) => {
    let a = [];
    a.push(["mixamorigRightArm", "rotation", "x", -0.65, "-"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0.01, "+"]);
    a.push(["mixamorigRightArm", "rotation", "z", 0.92, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "x", 0.99, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 2.20, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "z", -0.10, "-"]);
    a.push(["mixamorigRightHand", "rotation", "x", -0.89, "-"]);
    a.push(["mixamorigRightHand", "rotation", "y", -0.37, "-"]);
    a.push(["mixamorigRightHand", "rotation", "z", 0.40, "+"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightArm", "rotation", "x", -0.84, "-"]);
    a.push(["mixamorigRightArm", "rotation", "y", -0.08, "-"]);
    a.push(["mixamorigRightArm", "rotation", "z", 0.99, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "x", 0.94, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.60, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "z", 0.27, "+"]);
    a.push(["mixamorigRightHand", "rotation", "x", 0.64, "+"]);
    a.push(["mixamorigRightHand", "rotation", "y", 0.55, "+"]);
    a.push(["mixamorigRightHand", "rotation", "z", -0.03, "-"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightArm", "rotation", "x", 0, "+"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0, "+"]);
    a.push(["mixamorigRightArm", "rotation", "z", Math.PI/3, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "x", 0, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", Math.PI/1.5, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHand", "rotation", "x", 0, "-"]);
    a.push(["mixamorigRightHand", "rotation", "y", 0, "-"]);
    a.push(["mixamorigRightHand", "rotation", "z", 0, "+"]);
    ref.animations.push(a);

    finish(ref);
};

// both hands palm up, move down and close to fist. two hands so its different from WANT (hamnosys, isl corpus)
export const NEED = (ref) => {
    let a = [];
    a.push(["mixamorigRightArm", "rotation", "x", -0.53, "-"]);
    a.push(["mixamorigRightArm", "rotation", "y", -0.35, "-"]);
    a.push(["mixamorigRightArm", "rotation", "z", 1.30, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "x", 0.78, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.92, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "z", -0.30, "-"]);
    a.push(["mixamorigRightHand", "rotation", "x", -2.20, "-"]);
    a.push(["mixamorigRightHand", "rotation", "y", -0.73, "-"]);
    a.push(["mixamorigRightHand", "rotation", "z", -0.75, "-"]);

    a.push(["mixamorigLeftArm", "rotation", "x", -0.53, "-"]);
    a.push(["mixamorigLeftArm", "rotation", "y", 0.35, "+"]);
    a.push(["mixamorigLeftArm", "rotation", "z", -1.30, "-"]);
    a.push(["mixamorigLeftForeArm", "rotation", "x", 0.78, "+"]);
    a.push(["mixamorigLeftForeArm", "rotation", "y", -1.92, "+"]);
    a.push(["mixamorigLeftForeArm", "rotation", "z", 0.30, "+"]);
    a.push(["mixamorigLeftHand", "rotation", "x", -2.20, "-"]);
    a.push(["mixamorigLeftHand", "rotation", "y", 0.73, "+"]);
    a.push(["mixamorigLeftHand", "rotation", "z", 0.75, "+"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightHandIndex1", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandIndex2", "rotation", "z", Math.PI/2.2, "+"]);
    a.push(["mixamorigRightHandIndex3", "rotation", "z", Math.PI/3, "+"]);
    a.push(["mixamorigRightHandMiddle1", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandMiddle2", "rotation", "z", Math.PI/2.2, "+"]);
    a.push(["mixamorigRightHandMiddle3", "rotation", "z", Math.PI/3, "+"]);
    a.push(["mixamorigRightHandRing1", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandRing2", "rotation", "z", Math.PI/2.2, "+"]);
    a.push(["mixamorigRightHandRing3", "rotation", "z", Math.PI/3, "+"]);
    a.push(["mixamorigRightHandPinky1", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandPinky2", "rotation", "z", Math.PI/2.2, "+"]);
    a.push(["mixamorigRightHandPinky3", "rotation", "z", Math.PI/3, "+"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "x", Math.PI/3, "+"]);
    a.push(["mixamorigRightHandThumb2", "rotation", "y", -Math.PI/3, "-"]);
    a.push(["mixamorigRightHandThumb3", "rotation", "y", -Math.PI/4, "-"]);
    a.push(["mixamorigLeftHandIndex1", "rotation", "z", -Math.PI/2, "-"]);
    a.push(["mixamorigLeftHandIndex2", "rotation", "z", -Math.PI/2.2, "-"]);
    a.push(["mixamorigLeftHandIndex3", "rotation", "z", -Math.PI/3, "-"]);
    a.push(["mixamorigLeftHandMiddle1", "rotation", "z", -Math.PI/2, "-"]);
    a.push(["mixamorigLeftHandMiddle2", "rotation", "z", -Math.PI/2.2, "-"]);
    a.push(["mixamorigLeftHandMiddle3", "rotation", "z", -Math.PI/3, "-"]);
    a.push(["mixamorigLeftHandRing1", "rotation", "z", -Math.PI/2, "-"]);
    a.push(["mixamorigLeftHandRing2", "rotation", "z", -Math.PI/2.2, "-"]);
    a.push(["mixamorigLeftHandRing3", "rotation", "z", -Math.PI/3, "-"]);
    a.push(["mixamorigLeftHandPinky1", "rotation", "z", -Math.PI/2, "-"]);
    a.push(["mixamorigLeftHandPinky2", "rotation", "z", -Math.PI/2.2, "-"]);
    a.push(["mixamorigLeftHandPinky3", "rotation", "z", -Math.PI/3, "-"]);
    a.push(["mixamorigLeftHandThumb1", "rotation", "x", Math.PI/3, "+"]);
    a.push(["mixamorigLeftHandThumb2", "rotation", "y", Math.PI/3, "+"]);
    a.push(["mixamorigLeftHandThumb3", "rotation", "y", Math.PI/4, "+"]);

    a.push(["mixamorigRightArm", "rotation", "x", -0.24, "+"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0.57, "+"]);
    a.push(["mixamorigRightArm", "rotation", "z", 1.28, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "x", 0.35, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.08, "-"]);
    a.push(["mixamorigRightHand", "rotation", "x", -1.89, "+"]);
    a.push(["mixamorigRightHand", "rotation", "y", -0.90, "-"]);
    a.push(["mixamorigRightHand", "rotation", "z", 0.33, "+"]);

    a.push(["mixamorigLeftArm", "rotation", "x", -0.24, "+"]);
    a.push(["mixamorigLeftArm", "rotation", "y", -0.57, "-"]);
    a.push(["mixamorigLeftArm", "rotation", "z", -1.28, "+"]);
    a.push(["mixamorigLeftForeArm", "rotation", "x", 0.35, "-"]);
    a.push(["mixamorigLeftForeArm", "rotation", "y", -1.08, "+"]);
    a.push(["mixamorigLeftHand", "rotation", "x", -1.89, "+"]);
    a.push(["mixamorigLeftHand", "rotation", "y", 0.90, "+"]);
    a.push(["mixamorigLeftHand", "rotation", "z", -0.33, "-"]);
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
    a.push(["mixamorigRightHandThumb2", "rotation", "y", 0, "+"]);
    a.push(["mixamorigRightHandThumb3", "rotation", "y", 0, "+"]);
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
    a.push(["mixamorigLeftHandThumb2", "rotation", "y", 0, "-"]);
    a.push(["mixamorigLeftHandThumb3", "rotation", "y", 0, "-"]);

    a.push(["mixamorigRightArm", "rotation", "x", 0, "+"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0, "-"]);
    a.push(["mixamorigRightArm", "rotation", "z", Math.PI/3, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "x", 0, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", Math.PI/1.5, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "z", 0, "+"]);
    a.push(["mixamorigRightHand", "rotation", "x", 0, "+"]);
    a.push(["mixamorigRightHand", "rotation", "y", 0, "+"]);
    a.push(["mixamorigRightHand", "rotation", "z", 0, "-"]);

    a.push(["mixamorigLeftArm", "rotation", "x", 0, "+"]);
    a.push(["mixamorigLeftArm", "rotation", "y", 0, "+"]);
    a.push(["mixamorigLeftArm", "rotation", "z", -Math.PI/3, "+"]);
    a.push(["mixamorigLeftForeArm", "rotation", "x", 0, "-"]);
    a.push(["mixamorigLeftForeArm", "rotation", "y", -Math.PI/1.5, "-"]);
    a.push(["mixamorigLeftForeArm", "rotation", "z", 0, "-"]);
    a.push(["mixamorigLeftHand", "rotation", "x", 0, "+"]);
    a.push(["mixamorigLeftHand", "rotation", "y", 0, "-"]);
    a.push(["mixamorigLeftHand", "rotation", "z", 0, "+"]);
    ref.animations.push(a);

    finish(ref);
};

// pinch at the chest and pull out two times
export const LIKE = (ref) => {
    let a = [];
    a.push(["mixamorigRightHandIndex1", "rotation", "z", 0.728, "+"]);
    a.push(["mixamorigRightHandIndex2", "rotation", "z", 0.666, "+"]);
    a.push(["mixamorigRightHandIndex3", "rotation", "z", 0.433, "+"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "x", 0.125, "+"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "y", -0.121, "-"]);
    a.push(["mixamorigRightHandThumb2", "rotation", "y", -0.075, "-"]);

    a.push(["mixamorigRightArm", "rotation", "x", -0.079, "-"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0.331, "+"]);
    a.push(["mixamorigRightArm", "rotation", "z", 1.08, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "x", 0.025, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.943, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "z", 0.1, "+"]);
    a.push(["mixamorigRightHand", "rotation", "x", 0.626, "+"]);
    a.push(["mixamorigRightHand", "rotation", "y", 0.87, "+"]);
    a.push(["mixamorigRightHand", "rotation", "z", -0.991, "-"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightHandThumb1", "rotation", "x", 0.195, "+"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "y", -0.21, "-"]);
    a.push(["mixamorigRightHandThumb2", "rotation", "y", -0.257, "-"]);
    a.push(["mixamorigRightArm", "rotation", "x", -0.161, "-"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0.467, "+"]);
    a.push(["mixamorigRightArm", "rotation", "z", 1.05, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "x", -0.058, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.763, "-"]);
    a.push(["mixamorigRightHand", "rotation", "y", 0.771, "-"]);
    a.push(["mixamorigRightHand", "rotation", "z", -1.059, "-"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightHandThumb1", "rotation", "x", 0.125, "-"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "y", -0.121, "+"]);
    a.push(["mixamorigRightHandThumb2", "rotation", "y", -0.075, "+"]);
    a.push(["mixamorigRightArm", "rotation", "x", -0.079, "+"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0.331, "-"]);
    a.push(["mixamorigRightArm", "rotation", "z", 1.08, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "x", 0.025, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.943, "+"]);
    a.push(["mixamorigRightHand", "rotation", "y", 0.87, "+"]);
    a.push(["mixamorigRightHand", "rotation", "z", -0.991, "+"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightHandThumb1", "rotation", "x", 0.195, "+"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "y", -0.21, "-"]);
    a.push(["mixamorigRightHandThumb2", "rotation", "y", -0.257, "-"]);
    a.push(["mixamorigRightArm", "rotation", "x", -0.161, "-"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0.467, "+"]);
    a.push(["mixamorigRightArm", "rotation", "z", 1.05, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "x", -0.058, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.763, "-"]);
    a.push(["mixamorigRightHand", "rotation", "y", 0.771, "-"]);
    a.push(["mixamorigRightHand", "rotation", "z", -1.059, "-"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightHandIndex1", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandIndex2", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandIndex3", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "x", 0, "-"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "y", 0, "+"]);
    a.push(["mixamorigRightHandThumb2", "rotation", "y", 0, "+"]);

    a.push(["mixamorigRightArm", "rotation", "x", 0, "+"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0, "-"]);
    a.push(["mixamorigRightArm", "rotation", "z", Math.PI/3, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "x", 0, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", Math.PI/1.5, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHand", "rotation", "x", 0, "-"]);
    a.push(["mixamorigRightHand", "rotation", "y", 0, "-"]);
    a.push(["mixamorigRightHand", "rotation", "z", 0, "+"]);
    ref.animations.push(a);

    finish(ref);
};

// thumb of closed fist tap the temple 2 times
export const KNOW = (ref) => {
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
    a.push(["mixamorigRightHandThumb1", "rotation", "y", 0.6, "+"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "z", -0.6, "-"]);

    a.push(["mixamorigRightArm", "rotation", "x", -0.813, "-"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0.095, "+"]);
    a.push(["mixamorigRightArm", "rotation", "z", 1.179, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "x", 0.1, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 2.246, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "z", -0.088, "-"]);
    a.push(["mixamorigRightHand", "rotation", "x", 0.279, "+"]);
    a.push(["mixamorigRightHand", "rotation", "y", -0.748, "-"]);
    a.push(["mixamorigRightHand", "rotation", "z", 0.078, "+"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightArm", "rotation", "x", -0.89, "-"]);
    a.push(["mixamorigRightArm", "rotation", "z", 1.2, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 2.255, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "z", 0, "+"]);
    a.push(["mixamorigRightHand", "rotation", "x", 0.258, "-"]);
    a.push(["mixamorigRightHand", "rotation", "y", -0.717, "+"]);
    a.push(["mixamorigRightHand", "rotation", "z", 0.052, "-"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightArm", "rotation", "x", -0.813, "+"]);
    a.push(["mixamorigRightArm", "rotation", "z", 1.179, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 2.246, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "z", -0.088, "-"]);
    a.push(["mixamorigRightHand", "rotation", "x", 0.279, "+"]);
    a.push(["mixamorigRightHand", "rotation", "y", -0.748, "-"]);
    a.push(["mixamorigRightHand", "rotation", "z", 0.078, "+"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightArm", "rotation", "x", -0.89, "-"]);
    a.push(["mixamorigRightArm", "rotation", "z", 1.2, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 2.255, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "z", 0, "+"]);
    a.push(["mixamorigRightHand", "rotation", "x", 0.258, "-"]);
    a.push(["mixamorigRightHand", "rotation", "y", -0.717, "+"]);
    a.push(["mixamorigRightHand", "rotation", "z", 0.052, "-"]);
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
    a.push(["mixamorigRightHandThumb1", "rotation", "y", 0, "-"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "z", 0, "+"]);

    a.push(["mixamorigRightArm", "rotation", "x", 0, "+"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0, "-"]);
    a.push(["mixamorigRightArm", "rotation", "z", Math.PI/3, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "x", 0, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", Math.PI/1.5, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "z", 0, "+"]);
    a.push(["mixamorigRightHand", "rotation", "x", 0, "-"]);
    a.push(["mixamorigRightHand", "rotation", "y", 0, "+"]);
    a.push(["mixamorigRightHand", "rotation", "z", 0, "-"]);
    ref.animations.push(a);

    finish(ref);
};

// fist near forehead and index flick up 2 times, no touching so its not same as KNOW
export const UNDERSTAND = (ref) => {
    let a = [];
    a.push(["mixamorigRightHandIndex1", "rotation", "z", 1.35, "+"]);
    a.push(["mixamorigRightHandIndex2", "rotation", "z", 1.35, "+"]);
    a.push(["mixamorigRightHandIndex3", "rotation", "z", 0.9, "+"]);
    a.push(["mixamorigRightHandMiddle1", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandMiddle2", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandMiddle3", "rotation", "z", Math.PI/3, "+"]);
    a.push(["mixamorigRightHandRing1", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandRing2", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandRing3", "rotation", "z", Math.PI/3, "+"]);
    a.push(["mixamorigRightHandPinky1", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandPinky2", "rotation", "z", Math.PI/2, "+"]);
    a.push(["mixamorigRightHandPinky3", "rotation", "z", Math.PI/3, "+"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "y", 0.6, "+"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "z", -0.6, "-"]);

    a.push(["mixamorigRightArm", "rotation", "x", -1.085, "-"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0.709, "+"]);
    a.push(["mixamorigRightArm", "rotation", "z", 1.25, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "x", -0.1, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.565, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "z", -0.1, "-"]);
    a.push(["mixamorigRightHand", "rotation", "x", 0.245, "+"]);
    a.push(["mixamorigRightHand", "rotation", "y", -0.072, "-"]);
    a.push(["mixamorigRightHand", "rotation", "z", -0.569, "-"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightHandIndex1", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandIndex2", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandIndex3", "rotation", "z", 0, "-"]);
    a.push(["mixamorigNeck", "rotation", "x", Math.PI/12 + 0.14, "+"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightHandIndex1", "rotation", "z", 1.35, "+"]);
    a.push(["mixamorigRightHandIndex2", "rotation", "z", 1.35, "+"]);
    a.push(["mixamorigRightHandIndex3", "rotation", "z", 0.9, "+"]);
    a.push(["mixamorigNeck", "rotation", "x", Math.PI/12, "-"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightHandIndex1", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandIndex2", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandIndex3", "rotation", "z", 0, "-"]);
    a.push(["mixamorigNeck", "rotation", "x", Math.PI/12 + 0.14, "+"]);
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
    a.push(["mixamorigRightHandThumb1", "rotation", "y", 0, "-"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "z", 0, "+"]);

    a.push(["mixamorigRightArm", "rotation", "x", 0, "+"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0, "-"]);
    a.push(["mixamorigRightArm", "rotation", "z", Math.PI/3, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "x", 0, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", Math.PI/1.5, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "z", 0, "+"]);
    a.push(["mixamorigRightHand", "rotation", "x", 0, "-"]);
    a.push(["mixamorigRightHand", "rotation", "y", 0, "+"]);
    a.push(["mixamorigRightHand", "rotation", "z", 0, "+"]);
    a.push(["mixamorigNeck", "rotation", "x", Math.PI/12, "-"]);
    ref.animations.push(a);

    finish(ref);
};

// open pinch pulled from front to the chest, from isl hamnosys askquestion.sigml / askanything.sigml
export const ASK = (ref) => {
    let a = [];
    a.push(["mixamorigRightHandIndex1", "rotation", "z", 0.7, "+"]);
    a.push(["mixamorigRightHandIndex2", "rotation", "z", 1.2, "+"]);
    a.push(["mixamorigRightHandIndex3", "rotation", "z", 0.9, "+"]);
    a.push(["mixamorigRightHandMiddle1", "rotation", "z", 0.1, "+"]);
    a.push(["mixamorigRightHandRing1", "rotation", "z", 0.15, "+"]);
    a.push(["mixamorigRightHandPinky1", "rotation", "z", 0.2, "+"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "x", 0.5, "+"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "z", 0.4, "+"]);
    a.push(["mixamorigRightHandThumb2", "rotation", "y", -0.2, "-"]);

    a.push(["mixamorigRightArm", "rotation", "x", -0.95, "-"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0.8, "+"]);
    a.push(["mixamorigRightArm", "rotation", "z", 1.1, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "x", 0.15, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.0, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "z", 0.25, "+"]);
    a.push(["mixamorigRightHand", "rotation", "x", -1.2, "-"]);
    a.push(["mixamorigRightHand", "rotation", "y", -0.25, "-"]);
    a.push(["mixamorigRightHand", "rotation", "z", -0.15, "-"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightArm", "rotation", "x", -0.45, "+"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0.3, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.9, "+"]);
    a.push(["mixamorigRightHand", "rotation", "z", -0.5, "-"]);
    a.push(["mixamorigNeck", "rotation", "x", Math.PI/12 + 0.12, "+"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightHandIndex1", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandIndex2", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandIndex3", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandMiddle1", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandRing1", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandPinky1", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "x", 0, "-"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandThumb2", "rotation", "y", 0, "+"]);

    a.push(["mixamorigRightArm", "rotation", "x", 0, "+"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0, "-"]);
    a.push(["mixamorigRightArm", "rotation", "z", Math.PI/3, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "x", 0, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", Math.PI/1.5, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHand", "rotation", "x", 0, "+"]);
    a.push(["mixamorigRightHand", "rotation", "y", 0, "+"]);
    a.push(["mixamorigRightHand", "rotation", "z", 0, "+"]);
    a.push(["mixamorigNeck", "rotation", "x", Math.PI/12, "-"]);
    ref.animations.push(a);

    finish(ref);
};
