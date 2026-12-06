// Face recognition on the server.
//
// How it works:
//   1. The browser (face-api.js) turns the camera picture into a "descriptor":
//      128 numbers that describe the face.
//   2. The browser sends only those numbers to this server (never the photo).
//   3. FIRST scan  -> we save the descriptor as the student's registered face.
//      LATER scans -> we measure the distance between the new descriptor and the saved one.
//                     A small distance means the same person.
//
// FACE_DEMO_MODE=true in .env skips all of this and accepts every scan (for demos/testing).

const THRESHOLD = 0.5; // below this distance = same person (0.6 is the usual maximum)

const demoMode = () => process.env.FACE_DEMO_MODE === 'true';

// Straight-line distance between two lists of 128 numbers
function distance(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += (a[i] - b[i]) ** 2;
  return Math.sqrt(sum);
}

async function verify(user, descriptor) {
  if (demoMode()) {
    if (!user.faceEnrolled) { user.faceEnrolled = true; await user.save(); }
    return { match: true, confidence: (97 + Math.random() * 2.5).toFixed(1) };
  }

  const valid = Array.isArray(descriptor) && descriptor.length === 128 && descriptor.every(Number.isFinite);
  if (!valid) {
    return { match: false, message: 'No face detected. Look at the camera in good light and try again.' };
  }

  // First time: register this face
  if (!user.faceDescriptor || user.faceDescriptor.length !== 128) {
    user.faceDescriptor = descriptor;
    user.faceEnrolled = true;
    await user.save();
    return { match: true, registered: true };
  }

  // Next times: compare with the registered face
  const same = distance(user.faceDescriptor, descriptor) < THRESHOLD;
  return same
    ? { match: true }
    : { match: false, message: 'This face does not match the registered student.' };
}

module.exports = { verify, distance };
