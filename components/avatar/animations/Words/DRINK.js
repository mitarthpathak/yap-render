// C hand like holding a glass, tip it at mouth 2 times
export const DRINK = (ref) => {
    let animations = [];
    animations.push(["mixamorigRightHandIndex1", "rotation", "z", 0.35, "+"]);
    animations.push(["mixamorigRightHandIndex2", "rotation", "z", 0.65, "+"]);
    animations.push(["mixamorigRightHandIndex3", "rotation", "z", 0.4, "+"]);
    animations.push(["mixamorigRightHandMiddle1", "rotation", "z", 0.35, "+"]);
    animations.push(["mixamorigRightHandMiddle2", "rotation", "z", 0.65, "+"]);
    animations.push(["mixamorigRightHandMiddle3", "rotation", "z", 0.4, "+"]);
    animations.push(["mixamorigRightHandRing1", "rotation", "z", 0.35, "+"]);
    animations.push(["mixamorigRightHandRing2", "rotation", "z", 0.65, "+"]);
    animations.push(["mixamorigRightHandRing3", "rotation", "z", 0.4, "+"]);
    animations.push(["mixamorigRightHandPinky1", "rotation", "z", 0.35, "+"]);
    animations.push(["mixamorigRightHandPinky2", "rotation", "z", 0.65, "+"]);
    animations.push(["mixamorigRightHandPinky3", "rotation", "z", 0.4, "+"]);
    animations.push(["mixamorigRightArm", "rotation", "x", -0.116, "-"]);
    animations.push(["mixamorigRightArm", "rotation", "y", 0.691, "+"]);
    animations.push(["mixamorigRightArm", "rotation", "z", 0.775, "-"]);
    animations.push(["mixamorigRightForeArm", "rotation", "y", 2.078, "-"]);
    animations.push(["mixamorigRightHand", "rotation", "x", -0.323, "-"]);
    animations.push(["mixamorigRightHand", "rotation", "y", 0.107, "+"]);
    animations.push(["mixamorigRightHand", "rotation", "z", -0.7, "-"]);
    ref.animations.push(animations);

    animations = [];
    animations.push(["mixamorigRightArm", "rotation", "x", -0.296, "-"]);
    animations.push(["mixamorigRightArm", "rotation", "z", 1.018, "+"]);
    animations.push(["mixamorigRightForeArm", "rotation", "y", 2.025, "-"]);
    animations.push(["mixamorigRightHand", "rotation", "x", -0.024, "+"]);
    animations.push(["mixamorigRightHand", "rotation", "y", 0.336, "+"]);
    animations.push(["mixamorigNeck", "rotation", "x", 0.17, "-"]);
    ref.animations.push(animations);

    animations = [];
    animations.push(["mixamorigRightArm", "rotation", "x", -0.116, "+"]);
    animations.push(["mixamorigRightArm", "rotation", "z", 0.775, "-"]);
    animations.push(["mixamorigRightForeArm", "rotation", "y", 2.078, "+"]);
    animations.push(["mixamorigRightHand", "rotation", "x", -0.323, "-"]);
    animations.push(["mixamorigRightHand", "rotation", "y", 0.107, "-"]);
    animations.push(["mixamorigNeck", "rotation", "x", Math.PI / 12, "+"]);
    ref.animations.push(animations);

    animations = [];
    animations.push(["mixamorigRightArm", "rotation", "x", -0.296, "-"]);
    animations.push(["mixamorigRightArm", "rotation", "z", 1.018, "+"]);
    animations.push(["mixamorigRightForeArm", "rotation", "y", 2.025, "-"]);
    animations.push(["mixamorigRightHand", "rotation", "x", -0.024, "+"]);
    animations.push(["mixamorigRightHand", "rotation", "y", 0.336, "+"]);
    animations.push(["mixamorigNeck", "rotation", "x", 0.17, "-"]);
    ref.animations.push(animations);

    animations = [];
    animations.push(["mixamorigRightHandIndex1", "rotation", "z", 0, "-"]);
    animations.push(["mixamorigRightHandIndex2", "rotation", "z", 0, "-"]);
    animations.push(["mixamorigRightHandIndex3", "rotation", "z", 0, "-"]);
    animations.push(["mixamorigRightHandMiddle1", "rotation", "z", 0, "-"]);
    animations.push(["mixamorigRightHandMiddle2", "rotation", "z", 0, "-"]);
    animations.push(["mixamorigRightHandMiddle3", "rotation", "z", 0, "-"]);
    animations.push(["mixamorigRightHandRing1", "rotation", "z", 0, "-"]);
    animations.push(["mixamorigRightHandRing2", "rotation", "z", 0, "-"]);
    animations.push(["mixamorigRightHandRing3", "rotation", "z", 0, "-"]);
    animations.push(["mixamorigRightHandPinky1", "rotation", "z", 0, "-"]);
    animations.push(["mixamorigRightHandPinky2", "rotation", "z", 0, "-"]);
    animations.push(["mixamorigRightHandPinky3", "rotation", "z", 0, "-"]);
    animations.push(["mixamorigRightArm", "rotation", "x", 0, "+"]);
    animations.push(["mixamorigRightArm", "rotation", "y", 0, "-"]);
    animations.push(["mixamorigRightArm", "rotation", "z", Math.PI / 3, "+"]);
    animations.push(["mixamorigRightForeArm", "rotation", "y", Math.PI / 1.5, "+"]);
    animations.push(["mixamorigRightHand", "rotation", "x", 0, "+"]);
    animations.push(["mixamorigRightHand", "rotation", "y", 0, "-"]);
    animations.push(["mixamorigRightHand", "rotation", "z", 0, "+"]);
    animations.push(["mixamorigNeck", "rotation", "x", Math.PI / 12, "+"]);
    ref.animations.push(animations);

    if (ref.pending === false) {
        ref.pending = true;
        ref.animate();
    }
};

export const DRINKING = DRINK;
export const DRANK = DRINK;
export const DRINKS = DRINK;
