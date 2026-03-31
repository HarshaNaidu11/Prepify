import React, { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const GOOGLE_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';

let googleScriptPromise;

const loadGoogleScript = () => {
  if (window.google?.accounts?.id) {
    return Promise.resolve();
  }

  if (googleScriptPromise) {
    return googleScriptPromise;
  }

  googleScriptPromise = new Promise((resolve, reject) => {
    const existingScript = document.querySelector(`script[src="${GOOGLE_SCRIPT_SRC}"]`);

    if (existingScript) {
      existingScript.addEventListener('load', resolve, { once: true });
      existingScript.addEventListener('error', reject, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = GOOGLE_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = resolve;
    script.onerror = reject;
    document.body.appendChild(script);
  });

  return googleScriptPromise;
};

const GoogleAuthButton = ({ mode = 'signin', onSuccess }) => {
  const buttonRef = useRef(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const { loginWithGoogle } = useAuth();
  const clientId = process.env.REACT_APP_GOOGLE_CLIENT_ID;

  useEffect(() => {
    let isMounted = true;
    let resizeTimeout;

    const renderButton = async () => {
      if (!clientId) {
        return;
      }

      await loadGoogleScript();

      if (!isMounted || !buttonRef.current || !window.google?.accounts?.id) {
        return;
      }

      const handleCredentialResponse = async (response) => {
        if (!response?.credential) {
          toast.error('Google sign-in did not return a valid credential.');
          return;
        }

        setIsLoading(true);
        const result = await loginWithGoogle(response.credential);
        setIsLoading(false);

        if (result.success) {
          toast.success(
            mode === 'signup'
              ? 'Google account connected successfully.'
              : 'Signed in with Google.'
          );
          onSuccess?.(result);
          return;
        }

        toast.error(result.error || 'Google sign-in failed');
      };

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleCredentialResponse,
        ux_mode: 'popup'
      });

      buttonRef.current.innerHTML = '';

      const width = Math.max(
        240,
        Math.min(buttonRef.current.parentElement?.clientWidth || 360, 400)
      );

      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        text: mode === 'signup' ? 'signup_with' : 'signin_with',
        width
      });

      setIsReady(true);
    };

    renderButton().catch(() => {
      if (isMounted) {
        toast.error('Unable to load Google sign-in right now.');
      }
    });

    const handleResize = () => {
      window.clearTimeout(resizeTimeout);
      resizeTimeout = window.setTimeout(() => {
        renderButton().catch(() => {});
      }, 120);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      isMounted = false;
      window.removeEventListener('resize', handleResize);
      window.clearTimeout(resizeTimeout);
    };
  }, [clientId, loginWithGoogle, mode, onSuccess]);

  if (!clientId) {
    return (
      <button
        type="button"
        disabled
        className="minimal-button minimal-button-secondary w-full justify-center py-4 opacity-60"
      >
        Google sign-in unavailable
      </button>
    );
  }

  return (
    <div className={`w-full rounded-[1.5rem] border border-primary-900/10 bg-white/75 px-3 py-3 shadow-sm transition ${isLoading ? 'pointer-events-none opacity-70' : ''}`}>
      {!isReady && (
        <div className="flex min-h-[44px] items-center justify-center text-sm text-gray-500">
          Loading Google sign-in...
        </div>
      )}
      <div ref={buttonRef} className={isReady ? 'flex justify-center' : 'hidden'} />
    </div>
  );
};

export default GoogleAuthButton;
