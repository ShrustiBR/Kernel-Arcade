import { Panel } from '../components/PixelUI';

export default function SetupNeeded() {
  return (
    <div className="flex-1 flex items-center justify-center">
      <Panel title="FIREBASE NOT CONNECTED" accent="#D4A359" className="max-w-2xl w-full">
        <ol className="font-body text-2xl leading-7 list-decimal pl-6 flex flex-col gap-2 text-ink/90">
          <li>Create a project at <b>console.firebase.google.com</b>.</li>
          <li>Build → <b>Authentication</b> → enable <b>Email/Password</b>.</li>
          <li>Build → <b>Firestore Database</b> → create (production mode), then paste <code>firestore.rules</code> from this project into the Rules tab and publish.</li>
          <li>Project settings → add a <b>Web app</b> and copy its config into a new <code>.env</code> file (see <code>.env.example</code>).</li>
          <li>Restart <code>npm run dev</code>.</li>
        </ol>
      </Panel>
    </div>
  );
}
