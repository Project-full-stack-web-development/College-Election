// Face recognition in the browser, using face-api.js (loaded in index.html).
//
// getDescriptor(video) looks at the camera picture and returns 128 numbers that describe the face.
// Those numbers (not the photo) are sent to the backend, which does the matching.

const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.12/model/';
let loading = null; // so the models are only downloaded once

// Downloads the face models the first time. Returns true if face-api is ready.
export function loadModels() {
  const faceapi = window.faceapi;
  if (!faceapi) return Promise.resolve(false);

  if (!loading) {
    loading = Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
      faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
      faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
    ])
      .then(() => true)
      .catch(() => {
        loading = null; // allow trying again next time
        return false;
      });
  }
  return loading;
}

// Returns the face descriptor (a list of 128 numbers), or null if no face was found.
export async function getDescriptor(video) {
  const faceapi = window.faceapi;
  if (!video || !faceapi) return null;

  const result = await faceapi
    .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
    .withFaceLandmarks()
    .withFaceDescriptor();

  return result ? Array.from(result.descriptor) : null;
}
