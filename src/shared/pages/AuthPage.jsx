import React from "react";
import GoogleSignIn from "../../components/GoogleSignIn.jsx";

export default function AuthPage({ register, R, save, E, submit, field }) {
  return (
    <section className={`auth ${register ? "auth-register" : "auth-login"}`}>
      <aside className="auth-showcase">
        <div className="auth-showcase-wash" />
        <div className="auth-brand">
          <span>NF</span>
          <strong>NEAR-FIX</strong>
        </div>

        <div className="auth-showcase-copy">
          <span className="auth-kicker">NEARBY HELP. QUICK FIX.</span>
          <h1>{register ? "Good work starts right around the corner." : "Your home, in good hands."}</h1>
          <p>Find trusted local professionals for repairs, maintenance, and roadside help.</p>
        </div>

        <div className="auth-benefits">
          <span><b>01</b> Local professionals</span>
          <span><b>02</b> Simple request tracking</span>
        </div>
        <div className="auth-decoration auth-decoration-one" />
        <div className="auth-decoration auth-decoration-two" />
      </aside>

      <div className="auth-content">
        <div className="auth-form-panel">
          <div className="auth-form-kicker">{register ? "GET STARTED" : "WELCOME BACK"}</div>
          <h2>{register ? "Create your account" : "Sign in to NEAR-Fix"}</h2>
          <p className="auth-form-description">
            {register ? "A little help is just a few details away." : "Enter your details to continue to your account."}
          </p>

          <form onSubmit={(e) => submit(e, "/auth/" + (register ? "register" : "login"))}>
            {register && field("name", "Full name")}
            {field("email", "Email address", "email")}
            {field("password", "Password", "password")}
            {register && (
              <label className="auth-role-field">
                I’m joining as
                <select name="role" className="form-select">
                  <option value="user">A customer looking for help</option>
                  <option value="provider">A service professional</option>
                </select>
              </label>
            )}
            <button className="primary auth-submit" type="submit">
              {register ? "Create account" : "Sign in"}<span aria-hidden="true">→</span>
            </button>
          </form>

          <p className="auth-switch">
            {register ? "Already have an account?" : "New to NEAR-Fix?"}
            <button type="button" onClick={() => R(!register)}>
              {register ? "Sign in" : "Create an account"}
            </button>
          </p>

          <div className="auth-divider"><span>OR CONTINUE WITH</span></div>
          <div className="auth-google">
            <GoogleSignIn save={save} E={E} />
          </div>
          <p className="auth-legal-note">By continuing, you agree to use NEAR-Fix responsibly and keep your account details secure.</p>
        </div>
      </div>
    </section>
  );
}
