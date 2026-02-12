const Login = {
    render() {
        // We render to the whole body or a special overlay to hide the main app UI
        document.body.insertAdjacentHTML('afterbegin', `
            <div id="login-screen" class="fixed inset-0 z-[100] bg-slate-950 flex shadow-2xl overflow-hidden">
                <!-- Left: Visual/Branding -->
                <div class="hidden lg:flex lg:w-1/2 relative bg-brand-600 items-center justify-center overflow-hidden">
                    <div class="absolute inset-0 opacity-20">
                        <div class="absolute top-0 left-0 w-96 h-96 bg-white rounded-full mix-blend-overlay filter blur-3xl animate-pulse"></div>
                        <div class="absolute bottom-0 right-0 w-96 h-96 bg-brand-900 rounded-full mix-blend-overlay filter blur-3xl animate-pulse" style="animation-delay: 2s"></div>
                    </div>
                    <div class="relative z-10 text-center px-12">
                        <div class="inline-flex items-center justify-center p-4 bg-white/10 backdrop-blur-md rounded-3xl mb-8 border border-white/20 shadow-2xl">
                            <i class="fa-solid fa-paw text-6xl text-white"></i>
                        </div>
                        <h1 class="text-5xl font-black text-white mb-4 tracking-tighter">A+ PETS POS</h1>
                        <p class="text-brand-100 text-xl font-medium max-w-md mx-auto leading-relaxed">The most advanced point of sale system for your premium pet boutique.</p>
                    </div>
                    <!-- Decorative Paw Prints -->
                    <i class="fa-solid fa-paw absolute top-10 right-10 text-white/5 text-8xl rotate-12"></i>
                    <i class="fa-solid fa-paw absolute bottom-20 left-20 text-white/5 text-9xl -rotate-12"></i>
                </div>

                <!-- Right: Login Form -->
                <div class="w-full lg:w-1/2 flex items-center justify-center p-8 bg-slate-50 relative">
                    <div class="w-full max-w-md">
                        <div class="lg:hidden text-center mb-10">
                            <i class="fa-solid fa-paw text-5xl text-brand-600 mb-4"></i>
                            <h2 class="text-3xl font-bold text-gray-900">A+ Pets POS</h2>
                        </div>
                        
                        <div class="bg-white p-10 rounded-3xl shadow-xl border border-gray-100">
                            <div class="mb-10 text-center">
                                <h3 class="text-2xl font-extrabold text-gray-900 mb-2">Welcome Back</h3>
                                <p class="text-gray-500 font-medium">Please enter your credentials to continue</p>
                            </div>

                            <form onsubmit="Login.handleLogin(event)" class="space-y-6">
                                <div>
                                    <label class="block text-sm font-bold text-gray-700 mb-2 ml-1">Username</label>
                                    <div class="relative group">
                                        <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                            <i class="fa-solid fa-user text-gray-400 group-focus-within:text-brand-500 transition-colors"></i>
                                        </div>
                                        <input type="text" id="login-username" required 
                                            class="block w-full pl-11 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl text-gray-900 focus:ring-2 focus:ring-brand-500 focus:bg-white focus:border-transparent transition-all shadow-sm font-medium" 
                                            placeholder="Enter your username">
                                    </div>
                                </div>

                                <div>
                                    <label class="block text-sm font-bold text-gray-700 mb-2 ml-1">Password</label>
                                    <div class="relative group">
                                        <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                            <i class="fa-solid fa-lock text-gray-400 group-focus-within:text-brand-500 transition-colors"></i>
                                        </div>
                                        <input type="password" id="login-password" required 
                                            class="block w-full pl-11 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl text-gray-900 focus:ring-2 focus:ring-brand-500 focus:bg-white focus:border-transparent transition-all shadow-sm font-medium" 
                                            placeholder="••••••••">
                                    </div>
                                </div>

                                <div class="flex items-center justify-between pt-2">
                                    <label class="flex items-center">
                                        <input type="checkbox" class="w-4 h-4 text-brand-600 border-gray-300 rounded focus:ring-brand-500">
                                        <span class="ml-2 text-sm text-gray-600 font-medium">Remember me</span>
                                    </label>
                                    <a href="#" class="text-sm font-bold text-brand-600 hover:text-brand-700">Forgot Password?</a>
                                </div>

                                <button type="submit" id="login-btn"
                                    class="w-full py-4 bg-brand-600 hover:bg-brand-700 text-white rounded-2xl shadow-lg shadow-brand-500/30 font-bold text-lg transition-all transform active:scale-[0.98] flex items-center justify-center space-x-2">
                                    <span>Sign In</span>
                                    <i class="fa-solid fa-arrow-right"></i>
                                </button>
                            </form>
                        </div>
                        
                        <div class="mt-10 text-center">
                            <p class="text-gray-400 text-sm">© 2026 A+ Pets Software Solutions. All rights reserved.</p>
                        </div>
                    </div>
                </div>
            </div>
        `);
    },

    async handleLogin(event) {
        event.preventDefault();
        const userBtn = document.getElementById('login-btn');
        const usernameInput = document.getElementById('login-username');
        const passwordInput = document.getElementById('login-password');

        const username = usernameInput.value;
        const password = passwordInput.value;

        userBtn.disabled = true;
        userBtn.innerHTML = '<i class="fa-solid fa-circle-notch animate-spin mr-2"></i> Authenticating...';

        try {
            const user = await window.db.users.where('username').equals(username).first();

            if (user && user.password === password) {
                // Success
                localStorage.setItem('aplus_user', JSON.stringify({
                    username: user.username,
                    role: user.role,
                    loginTime: Date.now()
                }));

                Utils.showToast(`Welcome back, ${user.username}!`, "success");

                // Animate out
                const loginScreen = document.getElementById('login-screen');
                loginScreen.classList.add('transition-all', 'duration-500', 'opacity-0', 'scale-110');

                setTimeout(() => {
                    loginScreen.remove();
                    app.init(); // Re-init to show UI
                }, 500);
            } else {
                Utils.showToast("Invalid username or password", "error");
                userBtn.disabled = false;
                userBtn.innerHTML = '<span>Sign In</span> <i class="fa-solid fa-arrow-right"></i>';
            }
        } catch (err) {
            console.error(err);
            Utils.showToast("Login error occurred", "error");
            userBtn.disabled = false;
        }
    },

    logout() {
        localStorage.removeItem('aplus_user');
        window.location.reload();
    }
};
