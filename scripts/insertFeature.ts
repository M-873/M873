
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const ownerEmail = process.env.OWNER_EMAIL;
const ownerPassword = process.env.OWNER_PASSWORD;

if (!supabaseUrl || !supabaseKey || !ownerEmail || !ownerPassword) {
    console.error("Missing required env vars: VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, OWNER_EMAIL, OWNER_PASSWORD");
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function insertFeature() {
    console.log("Logging in...");

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: ownerEmail,
        password: ownerPassword
    });

    if (authError) {
        console.error("Login failed:", authError.message);
        return;
    }

    console.log("Logged in as:", authData.user?.email);

    // Define the feature
    const newFeature = {
        title: 'Hostel Expense Management',
        description: 'The Hostel Expense Management app is still being developed. In about a month, around 80% of the main features will be ready. Later, AI will be added to automate about 60% of tasks using CCTV and mobile devices, so only minimal supervision is needed. The goal is to make daily operations easier with smart automation.',
        link: 'https://frontend-inky-one-43.vercel.app/',
        status: 'upcoming',
        sort_order: 1
    };

    console.log("Inserting feature...");
    const { data, error } = await supabase
        .from('features')
        .insert(newFeature)
        .select();

    if (error) {
        console.error("Insert failed:", error);
    } else {
        console.log("Success! Feature inserted:", data);
    }
}

insertFeature();
