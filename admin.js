
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// Replace these with your actual Supabase values
const SUPABASE_URL = 'https://srgigllnpadlywcquusq.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_oJekfI2gbcfTKs6Jn89ewg_ESrmnXY6';

const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

const loginForm = document.getElementById('loginForm');
const loginMessage = document.getElementById('loginMessage');

loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    loginMessage.textContent = 'Signing in...';

    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
    });

    if (error) {
        loginMessage.textContent = error.message;
        return;
    }

    loginMessage.textContent = 'Login successful!';

    window.location.href = 'dashboard.html';
});
