import AuthForm from "../Components/AuthForm"
import "../Styles/Register-Login.css"


export default function Login() {
 return (
  <div>
   <h1>Login</h1>
   <AuthForm type="login" />
  </div>
 );
}