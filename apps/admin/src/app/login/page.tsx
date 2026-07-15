import { LoginForm } from "./login-form";
export default function LoginPage(){return <div className="gate"><span>Authorized staff</span><h1>Operations sign in</h1><p>Role checks are enforced in Postgres. Authentication alone does not grant operational access.</p><LoginForm /></div>}
