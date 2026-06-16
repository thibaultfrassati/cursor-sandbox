export default function AuthErrorPage() {
  // Intentionally generic: do not disclose provider/internal error details.
  return (
    <main>
      <h1>Authentication error</h1>
      <p>We could not sign you in. Please try again.</p>
    </main>
  );
}
