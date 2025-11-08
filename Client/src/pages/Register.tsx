import AuthForm from '../Components/AuthForm';
import "../Styles/Register-Login.css"



export default function Register() {
 return (
  <div>
   <h1>Create an account!</h1>
   <AuthForm type="register" />
  </div>
 );
}