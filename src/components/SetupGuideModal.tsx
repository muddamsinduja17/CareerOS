import { X } from 'lucide-react';

interface SetupGuideModalProps {
  open: boolean;
  onClose: () => void;
}

export function SetupGuideModal({ open, onClose }: SetupGuideModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
      <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 space-y-5 shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 font-display">
              CareerOS Configuration & Deployment Guide
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Firebase Authentication, Gemini API, Environment Variables, and Production Deployment
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
            aria-label="Close setup guide"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 text-xs text-slate-700 leading-relaxed">
          <section className="space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900 font-display">
              1. Gemini API (Server-Side)
            </h3>
            <p>
              All AI requests (<code className="font-mono">/api/ai/*</code>) run strictly on the
              Express backend using <code className="font-mono">@google/genai</code> and{' '}
              <code className="font-mono">gemini-4-hydrogen</code>. Set{' '}
              <code className="font-mono">GEMINI_API_KEY</code> in AI Studio{' '}
              <strong>Settings &gt; Secrets</strong> (or your server environment). Never place{' '}
              <code className="font-mono">GEMINI_API_KEY</code> in client-side{' '}
              <code className="font-mono">VITE_</code> variables.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900 font-display">
              2. Firebase Authentication (Google Sign-In) & Firestore
            </h3>
            <p>
              Firebase provisioning was skipped in this workspace, so CareerOS currently uses signed
              server Bearer sessions and persistent server JSON storage in{' '}
              <code className="font-mono">.data/careeros_store.json</code>. To enable Google OAuth
              via Firebase:
            </p>
            <ol className="list-decimal pl-5 space-y-1">
              <li>
                Create a Firebase project in the Firebase Console and enable{' '}
                <strong>Authentication &gt; Sign-in method &gt; Google</strong>.
              </li>
              <li>
                Add your app domain and preview URL to{' '}
                <strong>Authentication &gt; Settings &gt; Authorized domains</strong>.
              </li>
              <li>
                Enable Cloud Firestore and deploy per-user security rules restricting{' '}
                <code className="font-mono">workspaces/&#123;uid&#125;</code> to{' '}
                <code className="font-mono">request.auth.uid == uid</code>.
              </li>
              <li>
                Supply your Firebase Web SDK config (<code className="font-mono">apiKey</code>,{' '}
                <code className="font-mono">authDomain</code>,{' '}
                <code className="font-mono">projectId</code>) and use{' '}
                <code className="font-mono">signInWithPopup(auth, new GoogleAuthProvider())</code>.
              </li>
            </ol>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900 font-display">
              3. Environment Variables
            </h3>
            <ul className="list-disc pl-5 space-y-1 font-mono text-[11px] bg-slate-50 border border-slate-200 rounded-lg p-3">
              <li>GEMINI_API_KEY=&quot;your-gemini-api-key&quot;</li>
              <li>APP_URL=&quot;https://your-deployed-url.run.app&quot;</li>
              <li>SESSION_SECRET=&quot;optional-32-byte-hmac-secret&quot;</li>
              <li>PORT=3000</li>
            </ul>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900 font-display">
              4. Build & Production Deployment
            </h3>
            <p>
              Run <code className="font-mono">npm run build</code> to bundle the React client into{' '}
              <code className="font-mono">dist/</code>, then run{' '}
              <code className="font-mono">NODE_ENV=production npm start</code> (executes{' '}
              <code className="font-mono">node server.ts</code> on port 3000) on Cloud Run, Render,
              or Railway.
            </p>
          </section>
        </div>

        <div className="pt-3 border-t border-slate-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
          >
            Close Guide
          </button>
        </div>
      </div>
    </div>
  );
}
