
        function syncShellAvatar() {
            const el = document.getElementById('userAvatar');
            if (!el) return;
            let user = null;
            try { user = JSON.parse(localStorage.getItem('currentUser')); } catch (e) { }
            const name = (user && (user.name || user.username)) || localStorage.getItem('profile_name') || '';
            el.textContent = localStorage.getItem('is_guest') === 'true' ? 'G' : (name ? name.charAt(0).toUpperCase() : 'U');
        }
        window.addEventListener('storage', (e) => { if (['currentUser', 'profile_name', 'is_guest'].includes(e.key)) syncShellAvatar(); });
        syncShellAvatar();
    