const finish = (ref) => {
    if (ref.pending === false) {
        ref.pending = true;
        ref.animate();
    }
};

// fist with thumb out like bottle, thumb tip goes to lips 2 times
export const WATER = (ref) => {
    let a = [];
    a.push(["mixamorigRightHandIndex1", "rotation", "z", 1.45, "+"]);
    a.push(["mixamorigRightHandIndex2", "rotation", "z", 1.5, "+"]);
    a.push(["mixamorigRightHandIndex3", "rotation", "z", 1.2, "+"]);
    a.push(["mixamorigRightHandMiddle1", "rotation", "z", 1.45, "+"]);
    a.push(["mixamorigRightHandMiddle2", "rotation", "z", 1.5, "+"]);
    a.push(["mixamorigRightHandMiddle3", "rotation", "z", 1.2, "+"]);
    a.push(["mixamorigRightHandRing1", "rotation", "z", 1.45, "+"]);
    a.push(["mixamorigRightHandRing2", "rotation", "z", 1.5, "+"]);
    a.push(["mixamorigRightHandRing3", "rotation", "z", 1.2, "+"]);
    a.push(["mixamorigRightHandPinky1", "rotation", "z", 1.45, "+"]);
    a.push(["mixamorigRightHandPinky2", "rotation", "z", 1.5, "+"]);
    a.push(["mixamorigRightHandPinky3", "rotation", "z", 1.2, "+"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "y", 0.8, "+"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "z", -0.4, "-"]);
    a.push(["mixamorigRightArm", "rotation", "x", -0.516, "-"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0.56, "+"]);
    a.push(["mixamorigRightArm", "rotation", "z", 1.27, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.787, "-"]);
    a.push(["mixamorigRightHand", "rotation", "x", 0.25, "+"]);
    a.push(["mixamorigRightHand", "rotation", "y", 0.035, "+"]);
    a.push(["mixamorigRightHand", "rotation", "z", -0.75, "-"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightArm", "rotation", "x", -0.777, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.723, "-"]);
    a.push(["mixamorigRightHand", "rotation", "x", 0.481, "+"]);
    a.push(["mixamorigRightHand", "rotation", "y", 0.284, "+"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightArm", "rotation", "x", -0.516, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.787, "+"]);
    a.push(["mixamorigRightHand", "rotation", "x", 0.25, "-"]);
    a.push(["mixamorigRightHand", "rotation", "y", 0.035, "-"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightArm", "rotation", "x", -0.777, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", 1.723, "-"]);
    a.push(["mixamorigRightHand", "rotation", "x", 0.481, "+"]);
    a.push(["mixamorigRightHand", "rotation", "y", 0.284, "+"]);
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
    a.push(["mixamorigRightArm", "rotation", "z", Math.PI / 3, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", Math.PI / 1.5, "+"]);
    a.push(["mixamorigRightHand", "rotation", "x", 0, "-"]);
    a.push(["mixamorigRightHand", "rotation", "y", 0, "-"]);
    a.push(["mixamorigRightHand", "rotation", "z", 0, "+"]);
    ref.animations.push(a);

    finish(ref);
};

// flat hand on cheek and head tilt on it
export const SLEEP = (ref) => {
    let a = [];
    a.push(["mixamorigRightArm", "rotation", "x", -Math.PI / 4, "-"]);
    a.push(["mixamorigRightArm", "rotation", "y", Math.PI / 6, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", Math.PI / 1.35, "+"]);
    a.push(["mixamorigRightHand", "rotation", "y", Math.PI / 8, "+"]);
    a.push(["mixamorigRightHand", "rotation", "z", -Math.PI / 3.2, "-"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigNeck", "rotation", "z", Math.PI / 20, "+"]);
    a.push(["mixamorigNeck", "rotation", "x", Math.PI / 10, "+"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigNeck", "rotation", "z", Math.PI / 13, "+"]);
    a.push(["mixamorigNeck", "rotation", "x", Math.PI / 9, "+"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightArm", "rotation", "x", 0, "+"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", Math.PI / 1.5, "-"]);
    a.push(["mixamorigRightHand", "rotation", "y", 0, "-"]);
    a.push(["mixamorigRightHand", "rotation", "z", 0, "+"]);
    a.push(["mixamorigNeck", "rotation", "z", 0, "-"]);
    a.push(["mixamorigNeck", "rotation", "x", Math.PI / 12, "-"]);
    ref.animations.push(a);

    finish(ref);
};

// only little finger up, shake it 2 times
export const TOILET = (ref) => {
    let a = [];
    a.push(["mixamorigRightHandIndex1", "rotation", "z", Math.PI / 2, "+"]);
    a.push(["mixamorigRightHandIndex2", "rotation", "z", Math.PI / 2, "+"]);
    a.push(["mixamorigRightHandIndex3", "rotation", "z", Math.PI / 3, "+"]);
    a.push(["mixamorigRightHandMiddle1", "rotation", "z", Math.PI / 2, "+"]);
    a.push(["mixamorigRightHandMiddle2", "rotation", "z", Math.PI / 2, "+"]);
    a.push(["mixamorigRightHandMiddle3", "rotation", "z", Math.PI / 3, "+"]);
    a.push(["mixamorigRightHandRing1", "rotation", "z", Math.PI / 2, "+"]);
    a.push(["mixamorigRightHandRing2", "rotation", "z", Math.PI / 2, "+"]);
    a.push(["mixamorigRightHandRing3", "rotation", "z", Math.PI / 3, "+"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "x", Math.PI / 3, "+"]);
    a.push(["mixamorigRightHandThumb2", "rotation", "y", -Math.PI / 3, "-"]);
    a.push(["mixamorigRightArm", "rotation", "x", -Math.PI / 8, "-"]);
    a.push(["mixamorigRightArm", "rotation", "y", Math.PI / 12, "+"]);
    a.push(["mixamorigRightHand", "rotation", "x", Math.PI / 4, "+"]);
    a.push(["mixamorigRightHand", "rotation", "z", -Math.PI / 6, "-"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightHand", "rotation", "x", Math.PI / 4 + 0.3, "+"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightHand", "rotation", "x", Math.PI / 4 - 0.3, "-"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightHand", "rotation", "x", Math.PI / 4 + 0.3, "+"]);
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
    a.push(["mixamorigRightHandThumb1", "rotation", "x", 0, "-"]);
    a.push(["mixamorigRightHandThumb2", "rotation", "y", 0, "+"]);
    a.push(["mixamorigRightArm", "rotation", "x", 0, "+"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0, "-"]);
    a.push(["mixamorigRightHand", "rotation", "x", 0, "-"]);
    a.push(["mixamorigRightHand", "rotation", "z", 0, "+"]);
    ref.animations.push(a);

    finish(ref);
};

// 2 fingers tap on left wrist like checking pulse
export const DOCTOR = (ref) => {
    let a = [];
    a.push(["mixamorigLeftArm", "rotation", "x", -Math.PI / 10, "-"]);
    a.push(["mixamorigLeftArm", "rotation", "y", -Math.PI / 5, "-"]);
    a.push(["mixamorigLeftForeArm", "rotation", "y", -Math.PI / 2.2, "+"]);
    a.push(["mixamorigLeftHand", "rotation", "x", -Math.PI / 1.5, "-"]);

    a.push(["mixamorigRightHandRing1", "rotation", "z", Math.PI / 2, "+"]);
    a.push(["mixamorigRightHandRing2", "rotation", "z", Math.PI / 2, "+"]);
    a.push(["mixamorigRightHandRing3", "rotation", "z", Math.PI / 3, "+"]);
    a.push(["mixamorigRightHandPinky1", "rotation", "z", Math.PI / 2, "+"]);
    a.push(["mixamorigRightHandPinky2", "rotation", "z", Math.PI / 2, "+"]);
    a.push(["mixamorigRightHandPinky3", "rotation", "z", Math.PI / 3, "+"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "x", Math.PI / 3, "+"]);
    a.push(["mixamorigRightHandThumb2", "rotation", "y", -Math.PI / 3, "-"]);
    a.push(["mixamorigRightArm", "rotation", "x", -Math.PI / 5, "-"]);
    a.push(["mixamorigRightArm", "rotation", "y", Math.PI / 8, "+"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", Math.PI / 2.2, "-"]);
    a.push(["mixamorigRightHand", "rotation", "x", Math.PI / 4, "+"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightArm", "rotation", "y", Math.PI / 3, "+"]);
    a.push(["mixamorigRightHand", "rotation", "y", Math.PI / 6, "+"]);
    a.push(["mixamorigRightHand", "rotation", "z", 0.1, "+"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightHand", "rotation", "z", Math.PI / 10, "+"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightHand", "rotation", "z", 0.1, "-"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigRightHand", "rotation", "z", Math.PI / 10, "+"]);
    ref.animations.push(a);

    a = [];
    a.push(["mixamorigLeftArm", "rotation", "x", 0, "+"]);
    a.push(["mixamorigLeftArm", "rotation", "y", 0, "+"]);
    a.push(["mixamorigLeftForeArm", "rotation", "y", -Math.PI / 1.5, "-"]);
    a.push(["mixamorigLeftHand", "rotation", "x", 0, "+"]);

    a.push(["mixamorigRightHandRing1", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandRing2", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandRing3", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandPinky1", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandPinky2", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandPinky3", "rotation", "z", 0, "-"]);
    a.push(["mixamorigRightHandThumb1", "rotation", "x", 0, "-"]);
    a.push(["mixamorigRightHandThumb2", "rotation", "y", 0, "+"]);
    a.push(["mixamorigRightArm", "rotation", "x", 0, "+"]);
    a.push(["mixamorigRightArm", "rotation", "y", 0, "-"]);
    a.push(["mixamorigRightForeArm", "rotation", "y", Math.PI / 1.5, "+"]);
    a.push(["mixamorigRightHand", "rotation", "x", 0, "-"]);
    a.push(["mixamorigRightHand", "rotation", "y", 0, "-"]);
    a.push(["mixamorigRightHand", "rotation", "z", 0, "-"]);
    ref.animations.push(a);

    finish(ref);
};

// index finger draw a plus on left upper arm
export const HOSPITAL = (ref) => {
    // keep current value of each axis to pick + or - direction
    const cur = {
        "RightArm.z": Math.PI/3, "RightForeArm.y": Math.PI/1.5,
        "LeftArm.z": -Math.PI/3, "LeftForeArm.y": -Math.PI/1.5,
    };
    const key = (targets) => {
        const a = [];
        for (const [k, v] of Object.entries(targets)) {
            const from = cur[k] ?? 0;
            if (Math.abs(v - from) < 1e-6) continue;
            const [bone, axis] = k.split(".");
            a.push(["mixamorig" + bone, "rotation", axis, v, v > from ? "+" : "-"]);
            cur[k] = v;
        }
        ref.animations.push(a);
    };

    key({
        "LeftArm.x": -1.0, "LeftArm.z": -1.1, "LeftForeArm.y": -0.6, "LeftForeArm.x": 0.6,
        "RightHandMiddle1.z": Math.PI/2, "RightHandMiddle2.z": Math.PI/2, "RightHandMiddle3.z": Math.PI/2.5,
        "RightHandRing1.z": Math.PI/2, "RightHandRing2.z": Math.PI/2, "RightHandRing3.z": Math.PI/2.5,
        "RightHandPinky1.z": Math.PI/2, "RightHandPinky2.z": Math.PI/2, "RightHandPinky3.z": Math.PI/2.5,
        "RightHandThumb1.x": Math.PI/3, "RightHandThumb2.y": -Math.PI/3,
        "RightArm.x": -0.95, "RightArm.y": 1.27, "RightArm.z": 1.29, "RightForeArm.y": 1.73,
        "RightHand.x": 0.58, "RightHand.y": 0.58, "RightHand.z": 0.17,
    });
    key({ "RightArm.x": -1.01, "RightArm.y": 1.30, "RightArm.z": 1.33, "RightForeArm.y": 1.71, "RightHand.x": 0.80, "RightHand.y": 0.49, "RightHand.z": 0.22 });
    key({ "RightArm.x": -1.05, "RightArm.y": 1.24, "RightArm.z": 1.30, "RightForeArm.y": 1.66, "RightHand.x": 0.70, "RightHand.y": 0.59, "RightHand.z": 0.26 });
    key({ "RightArm.x": -0.96, "RightArm.y": 1.26, "RightArm.z": 1.27, "RightForeArm.y": 1.73, "RightHand.x": 0.69, "RightHand.y": 0.68, "RightHand.z": 0.30 });
    key({ "RightArm.x": -1.13, "RightArm.y": 1.28, "RightArm.z": 1.50, "RightHand.x": 0.55, "RightHand.y": 0.38, "RightHand.z": 0.31 });
    key({
        "RightArm.x": -0.5, "RightArm.y": 0.5, "RightArm.z": 1.2, "RightForeArm.y": 1.5,
        "RightHand.x": 0, "RightHand.y": 0, "RightHand.z": 0,
        "LeftArm.x": 0, "LeftArm.z": -Math.PI/3, "LeftForeArm.y": -Math.PI/1.5, "LeftForeArm.x": 0,
    });
    key({
        "RightHandMiddle1.z": 0, "RightHandMiddle2.z": 0, "RightHandMiddle3.z": 0,
        "RightHandRing1.z": 0, "RightHandRing2.z": 0, "RightHandRing3.z": 0,
        "RightHandPinky1.z": 0, "RightHandPinky2.z": 0, "RightHandPinky3.z": 0,
        "RightHandThumb1.x": 0, "RightHandThumb2.y": 0,
        "RightArm.x": 0, "RightArm.y": 0, "RightArm.z": Math.PI/3, "RightForeArm.y": Math.PI/1.5,
    });

    finish(ref);
};

// both index fingers point at each other and twist
export const PAIN = (ref) => {
    // keep current value of each axis to pick + or - direction
    const cur = {
        "Neck.x": Math.PI/12,
        "RightArm.z": Math.PI/3, "RightForeArm.y": Math.PI/1.5,
        "LeftArm.z": -Math.PI/3, "LeftForeArm.y": -Math.PI/1.5,
    };
    const key = (targets) => {
        const a = [];
        for (const [k, v] of Object.entries(targets)) {
            const from = cur[k] ?? 0;
            if (Math.abs(v - from) < 1e-6) continue;
            const [bone, axis] = k.split(".");
            a.push(["mixamorig" + bone, "rotation", axis, v, v > from ? "+" : "-"]);
            cur[k] = v;
        }
        ref.animations.push(a);
    };
    const hands = (c) => {
        const t = {};
        for (const f of ["Middle", "Ring", "Pinky"]) {
            t[`RightHand${f}1.z`] = c * Math.PI/2; t[`RightHand${f}2.z`] = c * Math.PI/2; t[`RightHand${f}3.z`] = c * Math.PI/2.5;
            t[`LeftHand${f}1.z`] = -c * Math.PI/2; t[`LeftHand${f}2.z`] = -c * Math.PI/2; t[`LeftHand${f}3.z`] = -c * Math.PI/2.5;
        }
        t["RightHandThumb1.x"] = c * Math.PI/3; t["RightHandThumb2.y"] = -c * Math.PI/3;
        t["LeftHandThumb1.x"] = c * Math.PI/3; t["LeftHandThumb2.y"] = c * Math.PI/3;
        return t;
    };
    const both = (arm, foreY, hand) => ({
        "RightArm.x": arm[0], "RightArm.y": arm[1], "RightArm.z": arm[2], "RightForeArm.y": foreY,
        "RightHand.x": hand[0], "RightHand.y": hand[1], "RightHand.z": hand[2],
        "LeftArm.x": arm[0], "LeftArm.y": -arm[1], "LeftArm.z": -arm[2], "LeftForeArm.y": -foreY,
        "LeftHand.x": hand[0], "LeftHand.y": -hand[1], "LeftHand.z": -hand[2],
    });
    const ARM = [-0.17, 0.52, 0.68];
    const FLAT = both(ARM, 1.77, [0.3, 0, 0.2]);
    const TWIST = both(ARM, 1.77, [-0.8, 0, 0.2]);

    key({ ...hands(1), ...FLAT });
    key({ ...TWIST, "Neck.x": 0.38 });
    key(FLAT);
    key(TWIST);
    key({ ...hands(0), ...both([0, 0, Math.PI/3], Math.PI/1.5, [0, 0, 0]), "Neck.x": Math.PI/12 });

    finish(ref);
};
