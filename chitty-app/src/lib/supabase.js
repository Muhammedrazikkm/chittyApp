import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://bjwmssfwyuihbpoouxmf.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJqd21zc2Z3eXVpaGJwb291eG1mIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQzNTcyMzEsImV4cCI6MjA4OTkzMzIzMX0.IMz18Fcd03vWkylY8HUTIBfp4YNrPPYyDKodYNScseI";

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);