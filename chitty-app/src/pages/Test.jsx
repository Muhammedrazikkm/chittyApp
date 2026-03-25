import { supabase } from "../lib/supabase";

export default function Test() {

  const test = async () => {
    const { data, error } = await supabase.auth.getUser();
    console.log(data, error);
  };

  return (
    <div>
      <button onClick={test}>Test Supabase</button>
    </div>
  );
}