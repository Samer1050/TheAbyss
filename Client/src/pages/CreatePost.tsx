import PostForm from "../Components/Form";
import "../Styles/CreatePost.css";



export default function CreatePost() {
 return (
  <div>
   <h1 className="formheader">What are you thinking today?</h1>
   <PostForm />
  </div>
 );
}