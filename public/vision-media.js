export function cameraFeed({ ready, failed }) {
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.autoplay = true;
  let request = 0;
  function stop() {
    request++;
    video.pause();
    video.srcObject?.getTracks().forEach((t) => t.stop());
    video.srcObject = null;
  }
  async function start() {
    stop();
    const token = request;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30, max: 30 },
        },
      });
      if (token !== request || document.hidden) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      video.srcObject = stream;
      stream.getVideoTracks()[0].addEventListener(
        'ended',
        () => {
          if (token === request) {
            stop();
            failed('Kameraet blev afbrudt.');
          }
        },
        { once: true },
      );
      await video.play();
      if (token === request) ready();
    } catch (error) {
      if (token !== request) return;
      stop();
      failed(
        error.name === 'NotAllowedError'
          ? 'Kameraadgang blev afvist. Du kan tillade kameraet i browserens webstedsindstillinger.'
          : 'Kameraet kunne ikke åbnes. Det kan være i brug i en anden app.',
      );
    }
  }
  return { start, stop, video };
}

// Draw a monoscopic environment at infinity with each eye's own XR projection.
// Never copy the phone camera into the headset or synthesize head translation.
export function immersive({ getRenderer, frame, adjust, finish }) {
  let session,
    token = 0;
  function stop() {
    token++;
    session?.end().catch(() => {});
    session = null;
  }
  async function start() {
    const key = ++token;
    let current;
    try {
      current = await navigator.xr.requestSession('immersive-vr');
      if (key !== token) {
        await current.end();
        return;
      }
      session = current;
      current.addEventListener(
        'end',
        () => {
          if (key !== token) return;
          session = null;
          token++;
          finish();
        },
        { once: true },
      );
      const { gl } = getRenderer();
      await gl.makeXRCompatible();
      if (key !== token) return;
      const layer = new XRWebGLLayer(current, gl, {
        antialias: false,
        depth: false,
        stencil: false,
        framebufferScaleFactor: 0.85,
      });
      current.updateRenderState({ baseLayer: layer });
      const space = await current.requestReferenceSpace('local');
      if (key !== token) return;
      let normal = false;
      current.addEventListener('selectstart', () => {
        normal = true;
      });
      current.addEventListener('selectend', () => {
        normal = false;
      });
      // XR-standard axes 2 & 3 are the thumbstick. Require a return to
      // neutral before the next change, even if a frame was dropped.
      let held = false;
      function readController() {
        for (const input of current.inputSources) {
          const pad = input.gamepad;
          if (pad?.mapping !== 'xr-standard' || pad.axes.length < 4) continue;
          const [, , x, y] = pad.axes;
          const amount = Math.max(Math.abs(x), Math.abs(y));
          if (amount < 0.35) continue;
          if (!held && amount > 0.75) {
            held = true;
            if (Math.abs(x) > Math.abs(y)) adjust(Math.sign(x), 0);
            else adjust(0, -Math.sign(y));
          }
          return;
        }
        held = false;
      }
      function render(t, xrFrame) {
        if (key !== token) return;
        readController();
        const pose = xrFrame.getViewerPose(space);
        if (pose)
          frame(
            t,
            normal,
            pose.views.map((view) => ({
              view,
              viewport: layer.getViewport(view),
              framebuffer: layer.framebuffer,
            })),
          );
        current.requestAnimationFrame(render);
      }
      current.requestAnimationFrame(render);
    } catch {
      if (key === token) {
        stop();
        finish('VR kunne ikke starte. Kontrollér headset og browserens tilladelser.');
      }
    }
  }
  return { start, stop };
}
