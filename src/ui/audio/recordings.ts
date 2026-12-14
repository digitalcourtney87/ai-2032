import shah from "./voices/incident-shah-pact.mp3";
import pact from "./voices/incident-harcourt-pact.mp3";
import release from "./voices/incident-harcourt-release.mp3";
import opening from "./voices/jobs-01-presenter.mp3";
import manager from "./voices/jobs-02-manager.mp3";
import graduate from "./voices/jobs-03-graduate.mp3";
import close from "./voices/jobs-04-presenter.mp3";

// Transcripts identify the takes. An edited or unknown line must never play
// an old recording, even if it has the same speaker or scene number.
const recordings = new Map([
  ["James will say the 2027 pact caused this. From one incident, nobody in this room can know whether evaluation at the border would have stopped it.", shah],
  ["In 2027 I asked for evaluation before market access. We chose a reporting pact.", pact],
  ["In 2027 we welcomed the open-weight release. I said then that every safeguard on it was optional.", release],
  ["Large professional services firms are hiring fewer graduates.", opening],
  ["With AI, we can finish the same work sooner.", manager],
  ["Where do I learn the job if nobody hires beginners?", graduate],
  ["Productivity is rising. Unemployment remains steady.", close],
]);

export function recordingFor(line: string) {
  return recordings.get(line);
}
