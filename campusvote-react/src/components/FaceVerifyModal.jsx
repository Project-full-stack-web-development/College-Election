// Popup that checks the student's face before they can vote.
//
// The popup has 4 steps, stored in the "step" state:
//   'ask'  -> explains and has an "Open camera" button
//   'scan' -> camera is on, scanning
//   'ok'   -> face matched (or registered), "Continue" button
//   'fail' -> face did not match, "Try again" button
//
// How the check works:
//   1. The camera picture is turned into 128 numbers (faceRecognition.js)
//   2. Those numbers are sent to the backend (api.verifyFace)
//   3. The backend registers the face (first time) or compares it (next times)
//
// Props: enrolled (does the student already have a registered face?), onSuccess, onCancel
import { useState, useRef, useEffect } from 'react';
import Icon from './Icon.jsx';
import { verifyFace } from '../api.js';
import { loadModels, getDescriptor } from '../faceRecognition.js';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default function FaceVerifyModal({ enrolled, onSuccess, onCancel }) {
  const [step, setStep] = useState('ask');
  const [statusText, setStatusText] = useState('Starting...');
  const [hasCamera, setHasCamera] = useState(false);
  const [confidence, setConfidence] = useState('');
  const [registered, setRegistered] = useState(false);
  const [failMessage, setFailMessage] = useState('');

  // useRef keeps a value between renders without causing a re-render.
  const videoRef = useRef(null);  // the <video> element
  const streamRef = useRef(null); // the camera stream

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }

  // Runs when the popup closes: make sure the camera is switched off.
  useEffect(() => {
    return () => stopCamera();
  }, []);

  // Once the <video> element exists, connect the camera stream to it.
  useEffect(() => {
    if (hasCamera && videoRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [hasCamera, step]);

  async function startScan() {
    setStep('scan');
    setStatusText('Starting camera...');

    try {
      streamRef.current = await navigator.mediaDevices.getUserMedia({ video: true });
      setHasCamera(true);
    } catch (error) {
      setHasCamera(false); // no camera or permission denied
    }

    setStatusText('Loading face recognition...');
    const ready = await loadModels(); // downloads the face models the first time (a few seconds)

    setStatusText('Detecting face...');
    await wait(1200); // give the camera a moment to focus

    setStatusText(enrolled ? 'Matching with your student record...' : 'Registering your face...');
    const descriptor = ready ? await getDescriptor(videoRef.current) : null;
    stopCamera();

    try {
      const result = await verifyFace(descriptor); // the backend decides if it matches
      setConfidence(result.confidence || '');
      setRegistered(Boolean(result.registered));
      setFailMessage(result.message || '');
      setStep(result.match ? 'ok' : 'fail');
    } catch (error) {
      setFailMessage(error.message);
      setStep('fail');
    }
  }

  return (
    <div className="modal">
      <div className="sheet">
        {step === 'ask' && (
          <>
            <div className="av" style={{ margin: '0 auto 12px', width: 64, height: 64, borderRadius: 20 }}>
              <Icon name="camera" />
            </div>
            <h1 style={{ fontSize: 22 }}>{enrolled ? "Verify it's you" : 'Register your face'}</h1>
            <p className="mut" style={{ margin: '8px 0 18px' }}>
              {enrolled
                ? 'Before you vote, look at the camera. We match your face with your student record.'
                : 'This is your first vote. Look at the camera so we can save your face for future checks.'}
            </p>
            <button className="btn" onClick={startScan}>Open camera</button>
            <button className="btn ghost" style={{ marginTop: 10 }} onClick={onCancel}>Cancel</button>
          </>
        )}

        {step === 'scan' && (
          <>
            <h1 style={{ fontSize: 22 }}>Scanning your face</h1>
            <div className="cam">
              {hasCamera ? <video ref={videoRef} autoPlay muted playsInline /> : <Icon name="user" />}
            </div>
            <div style={{ fontWeight: 700 }}>{statusText}</div>
            {!hasCamera && (
              <p className="mut" style={{ fontSize: 12, marginTop: 8 }}>
                Camera is not available. Allow camera access in your browser.
              </p>
            )}
            <button className="btn ghost" style={{ marginTop: 14 }} onClick={onCancel}>Cancel</button>
          </>
        )}

        {step === 'ok' && (
          <>
            <div className="ok" style={{ margin: '6px auto 14px', width: 84, height: 84 }}>
              <Icon name="check" />
            </div>
            <h1 style={{ fontSize: 22 }}>{registered ? 'Face registered' : 'Face matched'}</h1>
            <p className="mut" style={{ margin: '8px 0 18px' }}>
              {registered && 'Your face is saved. '}
              {confidence && confidence + '% match. '}
              You can now vote.
            </p>
            <button className="btn" onClick={onSuccess}>Continue to ballot</button>
          </>
        )}

        {step === 'fail' && (
          <>
            <h1 style={{ fontSize: 22 }}>Face not matched</h1>
            <p className="mut" style={{ margin: '8px 0 18px' }}>
              {failMessage || 'We could not confirm your identity. Try again in good light.'}
            </p>
            <button className="btn" onClick={() => setStep('ask')}>Try again</button>
            <button className="btn ghost" style={{ marginTop: 10 }} onClick={onCancel}>Cancel</button>
          </>
        )}
      </div>
    </div>
  );
}
