// Invisible to real visitors, present in the DOM for bots that blindly fill
// every field. Server actions drop the submission if this is non-empty.
// See src/lib/honeypot.ts.
export function Honeypot() {
  return (
    <div
      aria-hidden="true"
      style={{ position: "absolute", left: "-9999px", top: "auto", width: "1px", height: "1px", overflow: "hidden" }}
    >
      <label htmlFor="hp_field">Leave this field blank</label>
      <input id="hp_field" name="hp_field" type="text" tabIndex={-1} autoComplete="off" />
    </div>
  );
}
