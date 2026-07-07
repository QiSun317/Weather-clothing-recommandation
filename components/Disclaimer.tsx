"use client";

// Persistent compliance / disclaimer footer.
export default function Disclaimer() {
  return (
    <footer className="footer">
      <p>
        ⚠️ <b>Not medical advice.</b> Outfit and health tips here are general suggestions for reference
        only. If you have a health condition or concern, please consult a qualified professional.
      </p>
      <p>
        🤖 <b>AI-generated content may be inaccurate.</b> Recommendations and answers are produced
        automatically — please use your own judgment.
      </p>
      <p>
        🔒 <b>Your privacy.</b> Your gender and age are stored only in your own browser (localStorage)
        and are never uploaded to or saved on our servers. Your location is used solely to fetch local
        weather.
      </p>
    </footer>
  );
}
