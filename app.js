/**
 * KeebCraft - Core Application JS
 * Handles SPA routing, state management, cart operations, multi-condition filters,
 * member login/registration, Swiper carousel integrations, and sound engine.
 */

class KeebCraftApp {
  constructor() {
    // 1. Initial State
    this.currentUser = JSON.parse(localStorage.getItem('keebcraft_user')) || null;
    this.cart = JSON.parse(localStorage.getItem('keebcraft_cart')) || [];
    this.currentRoute = 'home'; // 'home', 'shop', 'detail'
    this.selectedProductId = null;
    this.detailedProductQty = 1;
    this.selectedDetailOption = null;

    // Filters state
    this.filters = {
      query: '',
      category: 'All',
      priceMax: 300,
      switchType: '',
      stockStatus: '', // '', 'instock'
      sortBy: 'default' // 'default', 'price-asc', 'price-desc', 'sold-desc', 'rating-desc'
    };

    // Active discount coupon
    this.activeCoupon = null;

    // 2. DOM Elements cache
    this.viewport = document.getElementById('app-viewport');
    this.cartCountBadge = document.getElementById('cart-count');
    this.cartDrawer = document.getElementById('cart-drawer');
    this.loginModal = document.getElementById('login-modal');
    
    // Bind methods to context
    this.init();
  }

  init() {
    // Set up global triggers
    this.renderNavbar();
    this.updateCartBadge();
    
    // Register URL hash changes or fallback SPA router
    window.addEventListener('popstate', (e) => {
      if (e.state && e.state.route) {
        this.navigate(e.state.route, e.state.params, false);
      } else {
        this.navigate('home', {}, false);
      }
    });

    // Parse URL on load
    const params = this.parseUrlParams();
    if (params.route) {
      this.navigate(params.route, params, false);
    } else {
      this.navigate('home', {}, false);
    }

    // Set search bar initial values
    const searchInput = document.getElementById('header-search');
    if (searchInput) searchInput.value = this.filters.query;

    console.log("KeebCraft Universe initialized!");
  }

  // --- SPA ROUTER ---
  navigate(route, params = {}, pushState = true) {
    this.showLoading(true);
    
    // Scroll to top with smooth effect
    window.scrollTo({ top: 0, behavior: 'smooth' });

    setTimeout(() => {
      this.currentRoute = route;
      
      // Update nav links active styling
      this.updateActiveNavLinks();

      if (route === 'home') {
        this.selectedProductId = null;
        this.viewport.innerHTML = this.renderHome();
        this.initHomeSliders();
        this.initSoundTestKeys();
      } 
      else if (route === 'shop') {
        this.selectedProductId = null;
        // Check for quick filters from URL/params
        if (params.category) this.filters.category = params.category;
        if (params.featured) this.filters.featured = params.featured === 'true';
        if (params.query) this.filters.query = params.query;
        
        this.viewport.innerHTML = this.renderShop();
        this.initShopSliders();
      } 
      else if (route === 'detail') {
        if (params.id) {
          this.selectedProductId = params.id;
          this.detailedProductQty = 1;
          this.viewport.innerHTML = this.renderDetail();
          this.initDetailSwiper();
        } else {
          this.navigate('home');
        }
      }

      // Update State History
      if (pushState) {
        const urlParams = new URLSearchParams();
        urlParams.set('route', route);
        if (route === 'detail' && this.selectedProductId) {
          urlParams.set('id', this.selectedProductId);
        } else {
          if (this.filters.category !== 'All') urlParams.set('category', this.filters.category);
          if (this.filters.query) urlParams.set('query', this.filters.query);
        }
        window.history.pushState({ route, params }, '', `?${urlParams.toString()}`);
      }

      this.showLoading(false);
    }, 400);
  }

  parseUrlParams() {
    const params = {};
    const searchParams = new URLSearchParams(window.location.search);
    for (const [key, value] of searchParams.entries()) {
      params[key] = value;
    }
    return params;
  }

  updateActiveNavLinks() {
    const homeLink = document.getElementById('nav-home');
    const shopLink = document.getElementById('nav-shop');
    
    if (homeLink) homeLink.className = "text-sm font-medium hover:text-cyan-400 transition-colors duration-300";
    if (shopLink) shopLink.className = "text-sm font-medium hover:text-cyan-400 transition-colors duration-300";

    if (this.currentRoute === 'home' && homeLink) {
      homeLink.classList.add('text-cyan-400', 'glow-cyan', 'font-semibold');
    } else if (this.currentRoute === 'shop' && shopLink) {
      shopLink.classList.add('text-cyan-400', 'glow-cyan', 'font-semibold');
    }
  }

  showLoading(isLoading) {
    const loader = document.getElementById('loading-overlay');
    if (loader) {
      if (isLoading) {
        loader.classList.remove('opacity-0', 'pointer-events-none');
        this.viewport.classList.add('opacity-30');
      } else {
        loader.classList.add('opacity-0', 'pointer-events-none');
        this.viewport.classList.remove('opacity-30');
      }
    }
  }

  // --- DYNAMIC RENDERING ENGINE ---
  
  // NAV BAR
  renderNavbar() {
    const section = document.getElementById('user-nav-section');
    if (!section) return;

    if (this.currentUser) {
      // Member is logged in
      const discountPct = Math.round(this.currentUser.discountRate * 100);
      section.innerHTML = `
        <div class="relative group">
          <button class="flex items-center gap-3 bg-slate-900 border border-slate-700/80 hover:border-cyan-400 rounded-full pl-3 pr-4 py-1.5 transition-all duration-300 shadow-md">
            <img src="${this.currentUser.avatar}" alt="avatar" class="w-8 h-8 rounded-full border border-cyan-500 bg-slate-800">
            <div class="text-left hidden sm:block">
              <span class="block text-xs font-bold text-slate-100 max-w-[100px] truncate">${this.currentUser.name}</span>
              <span class="block text-[9px] font-extrabold text-cyan-400 uppercase tracking-widest leading-none mt-0.5">${this.currentUser.tier}</span>
            </div>
            <i class="fa-solid fa-chevron-down text-[10px] text-slate-400 ml-1"></i>
          </button>
          
          <!-- Dropdown Menu -->
          <div class="absolute right-0 mt-2 w-56 glass-panel-heavy rounded-xl border border-slate-700 shadow-xl py-2 opacity-0 scale-95 translate-y-2 pointer-events-none group-hover:opacity-100 group-hover:scale-100 group-hover:translate-y-0 group-hover:pointer-events-auto transition-all duration-200 z-50">
            <div class="px-4 py-2.5 border-b border-slate-800">
              <p class="text-xs text-slate-400">Tài khoản thành viên</p>
              <p class="text-xs font-bold text-slate-200 mt-1">${this.currentUser.email}</p>
              <div class="flex items-center justify-between mt-2 py-1 px-2 rounded bg-slate-900 border border-slate-800">
                <span class="text-[10px] text-slate-400 font-bold"><i class="fa-solid fa-coins text-cyber-gold mr-1"></i> Điểm tích lũy:</span>
                <span class="text-xs font-black text-cyber-gold">${this.currentUser.points} P</span>
              </div>
            </div>
            <a href="#" onclick="app.showMemberPanel(); return false;" class="flex items-center gap-2.5 px-4 py-2.5 text-xs text-slate-300 hover:text-cyan-400 hover:bg-slate-900 transition-colors"><i class="fa-solid fa-id-card text-slate-500 w-4"></i> Lịch sử đặt hàng</a>
            <a href="#" onclick="app.showPromoCodes(); return false;" class="flex items-center gap-2.5 px-4 py-2.5 text-xs text-slate-300 hover:text-cyan-400 hover:bg-slate-900 transition-colors"><i class="fa-solid fa-ticket-simple text-slate-500 w-4"></i> Mã ưu đãi của bạn (${discountPct}%)</a>
            <hr class="border-slate-800 my-1">
            <button onclick="app.handleLogout()" class="w-full text-left flex items-center gap-2.5 px-4 py-2.5 text-xs text-rose-400 hover:text-rose-300 hover:bg-slate-900 transition-colors"><i class="fa-solid fa-right-from-bracket text-rose-500/80 w-4"></i> Đăng Xuất</button>
          </div>
        </div>
      `;
    } else {
      // Guest
      section.innerHTML = `
        <button onclick="app.openLoginModal()" class="flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-slate-900 to-slate-800 border border-slate-700 hover:border-cyan-400 text-slate-300 hover:text-cyan-400 font-semibold text-xs tracking-wider uppercase transition-all duration-300 shadow-lg">
          <i class="fa-solid fa-user-astronaut text-sm"></i>
          <span>Đăng Nhập</span>
        </button>
      `;
    }
  }

  // --- HOME VIEW ---
  renderHome() {
    const promoProducts = KEEBCRAFT_DATA.products.filter(p => p.discount > 0);
    const latestProducts = KEEBCRAFT_DATA.products.filter(p => p.latest);
    const bestSellers = KEEBCRAFT_DATA.products.filter(p => p.bestSeller);

    return `
      <!-- Hero Section -->
      <section class="relative rounded-3xl overflow-hidden glass-panel border border-slate-800 p-8 sm:p-12 mb-16 shadow-2xl">
        <div class="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent -z-10"></div>
        <div class="absolute right-0 top-0 w-full sm:w-1/2 h-full -z-20 opacity-40 sm:opacity-90">
          <img src="https://images.unsplash.com/photo-1587829741301-dc798b83add3?q=80&w=1000" alt="hero background" class="w-full h-full object-cover">
          <div class="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-transparent to-transparent"></div>
          <div class="absolute inset-0 bg-gradient-to-r from-[#0f172a] via-transparent to-transparent"></div>
        </div>

        <div class="max-w-xl space-y-6">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-xs font-bold text-cyan-400 uppercase tracking-widest">
            <span class="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span> Mở bán giới hạn CyberRetro 75
          </div>
          <h1 class="text-4xl sm:text-5xl font-extrabold tracking-tight leading-none text-slate-100 font-display">
            Trải nghiệm <span class="bg-gradient-to-r from-cyan-400 to-pink-500 bg-clip-text text-transparent">Gõ phím Nghệ thuật</span> Tuyệt hảo
          </h1>
          <p class="text-sm sm:text-base text-slate-400 leading-relaxed">
            Thiết kế đỉnh cao, âm thanh lách cách trầm ấm tựa giọt mưa sa. KeebCraft đồng hành cùng bạn nâng niu từng đầu ngón tay trong công việc hàng ngày.
          </p>
          
          <div class="flex flex-wrap gap-4 pt-2">
            <button onclick="app.navigate('shop')" class="btn-neon-cyan px-8 py-3.5 rounded-xl text-[#0f172a] font-bold text-sm shadow-lg tracking-wide hover:scale-105 transition-all">Khám Phá Cửa Hàng</button>
            <a href="#sound-test-anchor" class="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-slate-900/80 border border-slate-700 hover:border-pink-500 text-slate-300 hover:text-pink-400 font-semibold text-sm transition-all">
              <i class="fa-solid fa-volume-high text-pink-500"></i> Thử Âm Gõ Phím
            </a>
          </div>
        </div>
      </section>

      <!-- Welcome Banner for Logged-In Members -->
      ${this.currentUser ? `
      <section class="mb-16 glass-panel border border-cyan-500/20 rounded-2xl p-6 bg-gradient-to-r from-cyan-950/20 to-slate-900 relative overflow-hidden">
        <div class="absolute right-0 top-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl"></div>
        <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div class="flex items-center gap-4 text-center sm:text-left">
            <div class="w-14 h-14 rounded-full bg-cyan-900/30 border-2 border-cyan-400 flex items-center justify-center text-2xl shadow-lg">
              🚀
            </div>
            <div>
              <h3 class="text-md font-bold text-slate-100">Chào mừng trở lại, ${this.currentUser.name}!</h3>
              <p class="text-xs text-slate-400 mt-0.5">Với hạng hội viên <span class="text-cyan-400 font-bold">${this.currentUser.tier}</span>, bạn được giảm ngay <span class="text-pink-400 font-bold">${Math.round(this.currentUser.discountRate * 100)}%</span> tự động khi thanh toán giỏ hàng!</p>
            </div>
          </div>
          <div class="flex gap-3">
            <button onclick="app.showPromoCodes()" class="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold transition-colors">Xem mã ưu đãi</button>
            <button onclick="app.navigate('shop')" class="btn-neon-cyan px-4 py-2 rounded-lg text-[#0f172a] text-xs font-bold transition-all">Mua ngay</button>
          </div>
        </div>
      </section>
      ` : `
      <section class="mb-16 glass-panel border border-pink-500/20 rounded-2xl p-6 bg-gradient-to-r from-pink-950/10 to-slate-900">
        <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div class="text-center sm:text-left">
            <h3 class="text-md font-bold text-slate-100"><i class="fa-solid fa-gift text-pink-400 mr-1.5"></i> Đăng ký thành viên để nhận ưu đãi lên tới 15%!</h3>
            <p class="text-xs text-slate-400 mt-0.5">Đăng nhập tài khoản Gold để được chiết khấu trực tiếp 10% cho mọi đơn hàng.</p>
          </div>
          <button onclick="app.openLoginModal()" class="btn-neon-pink px-6 py-2.5 rounded-lg text-white font-bold text-xs uppercase tracking-wider transition-all">Đăng Nhập / Đăng Ký</button>
        </div>
      </section>
      `}

      <!-- Promotions & Discounts Slider/Grid -->
      <section class="mb-16">
        <div class="flex items-center justify-between mb-8">
          <div>
            <h2 class="text-2xl font-extrabold text-slate-100 font-display">Khuyến Mãi Siêu Hot</h2>
            <p class="text-xs text-slate-400 mt-1">Các sản phẩm phím cơ custom đang được săn lùng với giá ưu đãi cực sâu</p>
          </div>
          <a href="#" onclick="app.navigate('shop'); return false;" class="text-xs text-cyan-400 hover:underline flex items-center gap-1 font-semibold">Tất cả sản phẩm <i class="fa-solid fa-arrow-right-long"></i></a>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          ${promoProducts.map(p => this.renderProductCard(p)).join('')}
        </div>
      </section>

      <!-- Best Sellers Grid -->
      <section class="mb-16">
        <div class="flex items-center justify-between mb-8">
          <div>
            <h2 class="text-2xl font-extrabold text-slate-100 font-display">Bán Chạy Nhất</h2>
            <p class="text-xs text-slate-400 mt-1">Lựa chọn hàng đầu của cộng đồng đam mê phím cơ custom</p>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          ${bestSellers.map(p => this.renderProductCard(p)).join('')}
        </div>
      </section>

      <!-- Latest Drops Grid -->
      <section class="mb-16">
        <div class="flex items-center justify-between mb-8">
          <div>
            <h2 class="text-2xl font-extrabold text-slate-100 font-display">Hàng Mới Cập Bến</h2>
            <p class="text-xs text-slate-400 mt-1">Những thiết kế và phụ kiện mới nhất vừa cập bến KeebCraft</p>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          ${latestProducts.map(p => this.renderProductCard(p)).join('')}
        </div>
      </section>

      <!-- Interactive Switch Sound Test Section -->
      <section id="sound-test-anchor" class="mb-16 rounded-3xl glass-panel border border-slate-800 p-8 relative overflow-hidden">
        <div class="absolute top-0 right-0 w-64 h-64 bg-pink-500/5 rounded-full blur-[80px] -z-10"></div>
        <div class="absolute bottom-0 left-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-[80px] -z-10"></div>

        <div class="max-w-2xl mx-auto text-center space-y-4 mb-8">
          <h2 class="text-2xl font-extrabold text-slate-100 font-display"><i class="fa-solid fa-volume-high text-cyan-400 mr-2"></i> Trình Thử Âm Gõ Phím Cơ (Sound Test)</h2>
          <p class="text-xs text-slate-400 leading-relaxed">
            Chọn switch bạn muốn thử nghiệm bên dưới, sau đó click chuột lên phím hoặc bấm phím trên bàn phím vật lý của bạn để nghe âm thanh trầm ấm chân thực!
          </p>

          <!-- Switch Type Selection -->
          <div class="flex items-center justify-center gap-3 pt-2">
            <button onclick="app.changeSoundSwitch('linear', this)" class="sound-tab-btn active px-4 py-2 rounded-lg bg-cyan-900/30 text-cyan-400 border border-cyan-500/40 text-xs font-bold flex items-center gap-2 transition-all">
              <span class="w-3 h-3 rounded-full bg-pink-400"></span> Linear (Cream Pink - Trầm Ấm)
            </button>
            <button onclick="app.changeSoundSwitch('tactile', this)" class="sound-tab-btn px-4 py-2 rounded-lg bg-slate-900 text-slate-400 border border-slate-800 text-xs font-bold flex items-center gap-2 hover:border-slate-700 hover:text-slate-200 transition-all">
              <span class="w-3 h-3 rounded-full bg-yellow-600"></span> Tactile (Ocean Brown - Khấc Nhẹ)
            </button>
            <button onclick="app.changeSoundSwitch('clicky', this)" class="sound-tab-btn px-4 py-2 rounded-lg bg-slate-900 text-slate-400 border border-slate-800 text-xs font-bold flex items-center gap-2 hover:border-slate-700 hover:text-slate-200 transition-all">
              <span class="w-3 h-3 rounded-full bg-blue-500"></span> Clicky (Glow Blue - Giòn Rụm)
            </button>
          </div>
        </div>

        <!-- Render visual Keyboard -->
        <div class="max-w-2xl mx-auto bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-inner">
          <div class="grid gap-2.5">
            <!-- Row 1 -->
            <div class="flex gap-2">
              <div data-key="q" class="keyboard-key flex-1 h-14 flex items-center justify-center font-extrabold text-xs text-slate-300">Q</div>
              <div data-key="w" class="keyboard-key flex-1 h-14 flex items-center justify-center font-extrabold text-xs text-slate-300">W</div>
              <div data-key="e" class="keyboard-key flex-1 h-14 flex items-center justify-center font-extrabold text-xs text-slate-300">E</div>
              <div data-key="r" class="keyboard-key flex-1 h-14 flex items-center justify-center font-extrabold text-xs text-slate-300">R</div>
              <div data-key="t" class="keyboard-key flex-1 h-14 flex items-center justify-center font-extrabold text-xs text-slate-300">T</div>
              <div data-key="y" class="keyboard-key flex-1 h-14 flex items-center justify-center font-extrabold text-xs text-slate-300">Y</div>
              <div data-key="u" class="keyboard-key flex-1 h-14 flex items-center justify-center font-extrabold text-xs text-slate-300">U</div>
              <div data-key="i" class="keyboard-key flex-1 h-14 flex items-center justify-center font-extrabold text-xs text-slate-300">I</div>
              <div data-key="o" class="keyboard-key flex-1 h-14 flex items-center justify-center font-extrabold text-xs text-slate-300">O</div>
              <div data-key="p" class="keyboard-key flex-1 h-14 flex items-center justify-center font-extrabold text-xs text-slate-300">P</div>
            </div>
            <!-- Row 2 -->
            <div class="flex gap-2 pl-4">
              <div data-key="a" class="keyboard-key flex-1 h-14 flex items-center justify-center font-extrabold text-xs text-slate-300">A</div>
              <div data-key="s" class="keyboard-key flex-1 h-14 flex items-center justify-center font-extrabold text-xs text-slate-300">S</div>
              <div data-key="d" class="keyboard-key flex-1 h-14 flex items-center justify-center font-extrabold text-xs text-slate-300">D</div>
              <div data-key="f" class="keyboard-key flex-1 h-14 flex items-center justify-center font-extrabold text-xs text-slate-300">F</div>
              <div data-key="g" class="keyboard-key flex-1 h-14 flex items-center justify-center font-extrabold text-xs text-slate-300">G</div>
              <div data-key="h" class="keyboard-key flex-1 h-14 flex items-center justify-center font-extrabold text-xs text-slate-300">H</div>
              <div data-key="j" class="keyboard-key flex-1 h-14 flex items-center justify-center font-extrabold text-xs text-slate-300">J</div>
              <div data-key="k" class="keyboard-key flex-1 h-14 flex items-center justify-center font-extrabold text-xs text-slate-300">K</div>
              <div data-key="l" class="keyboard-key flex-1 h-14 flex items-center justify-center font-extrabold text-xs text-slate-300">L</div>
            </div>
            <!-- Row 3 -->
            <div class="flex gap-2 pl-8">
              <div data-key="z" class="keyboard-key flex-1 h-14 flex items-center justify-center font-extrabold text-xs text-slate-300">Z</div>
              <div data-key="x" class="keyboard-key flex-1 h-14 flex items-center justify-center font-extrabold text-xs text-slate-300">X</div>
              <div data-key="c" class="keyboard-key flex-1 h-14 flex items-center justify-center font-extrabold text-xs text-slate-300">C</div>
              <div data-key="v" class="keyboard-key flex-1 h-14 flex items-center justify-center font-extrabold text-xs text-slate-300">V</div>
              <div data-key="b" class="keyboard-key flex-1 h-14 flex items-center justify-center font-extrabold text-xs text-slate-300">B</div>
              <div data-key="n" class="keyboard-key flex-1 h-14 flex items-center justify-center font-extrabold text-xs text-slate-300">N</div>
              <div data-key="m" class="keyboard-key flex-1 h-14 flex items-center justify-center font-extrabold text-xs text-slate-300">M</div>
            </div>
            <!-- Spacebar -->
            <div class="flex justify-center mt-1">
              <div data-key=" " class="keyboard-key w-[60%] h-14 flex items-center justify-center font-extrabold text-xs text-slate-400"><i class="fa-solid fa-space-shuttle mr-2 text-[10px]"></i> KEEBCRAFT SPACE</div>
            </div>
          </div>
        </div>
      </section>

      <!-- Customer Testimonials -->
      <section class="mb-10 text-center">
        <h2 class="text-2xl font-extrabold text-slate-100 font-display mb-10">Đánh Giá Từ Cộng Đồng</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="glass-panel p-6 rounded-2xl border border-slate-800 text-left space-y-4 relative">
            <span class="text-4xl text-cyan-500 absolute top-3 right-4 opacity-25">“</span>
            <div class="flex gap-1 text-cyber-gold text-xs">
              <i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i>
            </div>
            <p class="text-xs text-slate-300 leading-relaxed italic">"Bàn phím CyberRetro 75 cho chất âm gasket mount cực kì hay và trầm ấm. Hàng giao bọc cực kì cẩn thận, xứng đáng từng xu!"</p>
            <div class="flex items-center gap-3 pt-2">
              <div class="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs">👨</div>
              <div>
                <p class="text-xs font-bold text-slate-200">Hoàng Bách</p>
                <p class="text-[9px] text-slate-500 font-semibold">Dev & MechKey Enthusiast</p>
              </div>
            </div>
          </div>
          <div class="glass-panel p-6 rounded-2xl border border-slate-800 text-left space-y-4 relative">
            <span class="text-4xl text-cyan-500 absolute top-3 right-4 opacity-25">“</span>
            <div class="flex gap-1 text-cyber-gold text-xs">
              <i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i>
            </div>
            <p class="text-xs text-slate-300 leading-relaxed italic">"Keycaps Shiba Inu in cực sắc nét, chất liệu PBT nhám tay gõ rất sướng, không bị bóng mồ hôi. Hỗ trợ khách hàng nhiệt tình."</p>
            <div class="flex items-center gap-3 pt-2">
              <div class="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs">👩</div>
              <div>
                <p class="text-xs font-bold text-slate-200">Mai Chi</p>
                <p class="text-[9px] text-slate-500 font-semibold">UX Designer</p>
              </div>
            </div>
          </div>
          <div class="glass-panel p-6 rounded-2xl border border-slate-800 text-left space-y-4 relative">
            <span class="text-4xl text-cyan-500 absolute top-3 right-4 opacity-25">“</span>
            <div class="flex gap-1 text-cyber-gold text-xs">
              <i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star-half-stroke"></i>
            </div>
            <p class="text-xs text-slate-300 leading-relaxed italic">"Cáp xoắn aviator hoàn thiện cực tinh xảo, lò xo cáp rất cứng cáp không bị giãn xệ. Làm bàn setup của mình đẹp lên gấp 10 lần."</p>
            <div class="flex items-center gap-3 pt-2">
              <div class="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs">👦</div>
              <div>
                <p class="text-xs font-bold text-slate-200">Quốc Anh</p>
                <p class="text-[9px] text-slate-500 font-semibold">Tech Reviewer</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  // --- SHOP & FILTER VIEW ---
  renderShop() {
    // Generate filtered list
    const filteredProducts = KEEBCRAFT_DATA.products.filter(p => {
      // 1. Category search
      if (this.filters.category !== 'All' && p.category !== this.filters.category) return false;
      
      // 2. Keyword search
      if (this.filters.query) {
        const queryLower = this.filters.query.toLowerCase().trim();
        const matchesName = p.name.toLowerCase().includes(queryLower);
        const matchesDesc = p.shortDescription.toLowerCase().includes(queryLower);
        const matchesTags = p.tags.some(tag => tag.toLowerCase().includes(queryLower));
        if (!matchesName && !matchesDesc && !matchesTags) return false;
      }

      // 3. Price Limit
      if (p.price > this.filters.priceMax) return false;

      // 4. Switch Type Filter
      if (this.filters.switchType) {
        if (!p.specs || !JSON.stringify(p.specs).toLowerCase().includes(this.filters.switchType.toLowerCase()) && 
            (!p.options || !JSON.stringify(p.options).toLowerCase().includes(this.filters.switchType.toLowerCase()))) {
          return false;
        }
      }

      // 5. Stock status
      if (this.filters.stockStatus === 'instock' && p.stock <= 0) return false;

      // 6. Featured
      if (this.filters.featured && !p.featured) return false;

      return true;
    });

    // Handle Sort Operations
    if (this.filters.sortBy === 'price-asc') {
      filteredProducts.sort((a, b) => a.price - b.price);
    } else if (this.filters.sortBy === 'price-desc') {
      filteredProducts.sort((a, b) => b.price - a.price);
    } else if (this.filters.sortBy === 'sold-desc') {
      filteredProducts.sort((a, b) => b.soldCount - a.soldCount);
    } else if (this.filters.sortBy === 'rating-desc') {
      filteredProducts.sort((a, b) => b.rating - a.rating);
    }

    return `
      <div class="flex flex-col md:flex-row gap-8 relative">
        
        <!-- Left Sidebar Filters (Desktop) -->
        <aside id="filter-sidebar" class="w-full md:w-64 shrink-0 glass-panel border border-slate-800 rounded-2xl p-6 h-fit sticky top-24 hidden-mobile z-30">
          <div class="flex items-center justify-between pb-4 border-b border-slate-800 mb-6">
            <h3 class="text-sm font-extrabold uppercase tracking-widest text-slate-100 flex items-center gap-2">
              <i class="fa-solid fa-filter text-cyan-400"></i> Bộ Lọc Dữ Liệu
            </h3>
            <button onclick="app.resetFilters()" class="text-[10px] text-slate-400 hover:text-cyan-400 font-bold transition-all">Đặt lại</button>
          </div>

          <!-- Category Filter -->
          <div class="space-y-3 mb-6">
            <h4 class="text-xs font-bold text-slate-300 uppercase tracking-wider">Danh mục sản phẩm</h4>
            <div class="space-y-1.5">
              ${KEEBCRAFT_DATA.categories.map(cat => `
                <button onclick="app.updateFilters('category', '${cat}')" class="w-full text-left flex items-center justify-between px-3 py-2 rounded-lg text-xs ${this.filters.category === cat ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 font-bold' : 'text-slate-400 hover:text-slate-200 border border-transparent'} transition-all">
                  <span>${cat === 'All' ? 'Tất cả sản phẩm' : cat}</span>
                  <span class="text-[10px] opacity-75">${KEEBCRAFT_DATA.products.filter(p => cat === 'All' || p.category === cat).length}</span>
                </button>
              `).join('')}
            </div>
          </div>

          <!-- Price range Slider -->
          <div class="space-y-3 mb-6">
            <div class="flex items-center justify-between">
              <h4 class="text-xs font-bold text-slate-300 uppercase tracking-wider">Giá tối đa</h4>
              <span class="text-xs font-extrabold text-cyan-400">$${this.filters.priceMax}</span>
            </div>
            <input type="range" min="20" max="300" step="5" value="${this.filters.priceMax}" oninput="app.updateFilters('priceMax', this.value)" class="w-full h-1.5 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-cyan-500">
            <div class="flex justify-between text-[9px] text-slate-500 font-bold">
              <span>$20</span>
              <span>$150</span>
              <span>$300</span>
            </div>
          </div>

          <!-- Switch mechanical type -->
          <div class="space-y-3 mb-6">
            <h4 class="text-xs font-bold text-slate-300 uppercase tracking-wider">Loại Switch (Đặc tính)</h4>
            <div class="space-y-1.5">
              <label class="flex items-center gap-2 text-xs text-slate-400 hover:text-slate-200 cursor-pointer">
                <input type="radio" name="switch-filter" ${this.filters.switchType === '' ? 'checked' : ''} onclick="app.updateFilters('switchType', '')" class="w-4 h-4 bg-slate-900 border-slate-850 text-cyan-500 focus:ring-0">
                <span>Không giới hạn</span>
              </label>
              <label class="flex items-center gap-2 text-xs text-slate-400 hover:text-slate-200 cursor-pointer">
                <input type="radio" name="switch-filter" ${this.filters.switchType === 'Linear' ? 'checked' : ''} onclick="app.updateFilters('switchType', 'Linear')" class="w-4 h-4 bg-slate-900 border-slate-850 text-cyan-500 focus:ring-0">
                <span>Linear (Gõ êm, mượt)</span>
              </label>
              <label class="flex items-center gap-2 text-xs text-slate-400 hover:text-slate-200 cursor-pointer">
                <input type="radio" name="switch-filter" ${this.filters.switchType === 'Tactile' ? 'checked' : ''} onclick="app.updateFilters('switchType', 'Tactile')" class="w-4 h-4 bg-slate-900 border-slate-850 text-cyan-500 focus:ring-0">
                <span>Tactile (Có khấc cơ học)</span>
              </label>
              <label class="flex items-center gap-2 text-xs text-slate-400 hover:text-slate-200 cursor-pointer">
                <input type="radio" name="switch-filter" ${this.filters.switchType === 'Clicky' ? 'checked' : ''} onclick="app.updateFilters('switchType', 'Clicky')" class="w-4 h-4 bg-slate-900 border-slate-850 text-cyan-500 focus:ring-0">
                <span>Clicky (Tiếng giòn giã)</span>
              </label>
            </div>
          </div>

          <!-- Stock filter -->
          <div class="space-y-3 mb-6">
            <h4 class="text-xs font-bold text-slate-300 uppercase tracking-wider">Trạng thái tồn kho</h4>
            <label class="flex items-center gap-2.5 text-xs text-slate-400 hover:text-slate-200 cursor-pointer">
              <input type="checkbox" ${this.filters.stockStatus === 'instock' ? 'checked' : ''} onclick="app.updateFilters('stockStatus', this.checked ? 'instock' : '')" class="w-4 h-4 bg-slate-900 border-slate-850 text-cyan-500 rounded focus:ring-0">
              <span>Chỉ hiển thị Còn hàng</span>
            </label>
          </div>

        </aside>

        <!-- Right Side Product List -->
        <div class="flex-1 space-y-6">
          
          <!-- Top filter-bar / stats -->
          <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 glass-panel border border-slate-800 rounded-2xl px-6 py-4">
            
            <div class="flex items-center gap-3">
              <!-- Mobile filter Toggle button -->
              <button onclick="app.toggleMobileFilters()" class="md:hidden px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-cyan-400 flex items-center gap-1.5">
                <i class="fa-solid fa-filter"></i> Bộ Lọc
              </button>
              <p class="text-xs font-semibold text-slate-400">
                Tìm thấy <span class="text-cyan-400 font-extrabold">${filteredProducts.length}</span> sản phẩm phù hợp
              </p>
            </div>

            <!-- Custom Sort selection -->
            <div class="flex items-center gap-3">
              <label for="sort-by" class="text-xs font-bold text-slate-400 shrink-0 hidden sm:block">Sắp xếp theo:</label>
              <select id="sort-by" onchange="app.updateFilters('sortBy', this.value)" class="bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs text-slate-200 px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/20">
                <option value="default" ${this.filters.sortBy === 'default' ? 'selected' : ''}>Mặc định</option>
                <option value="price-asc" ${this.filters.sortBy === 'price-asc' ? 'selected' : ''}>Giá: Thấp tới Cao</option>
                <option value="price-desc" ${this.filters.sortBy === 'price-desc' ? 'selected' : ''}>Giá: Cao xuống Thấp</option>
                <option value="sold-desc" ${this.filters.sortBy === 'sold-desc' ? 'selected' : ''}>Bán chạy hàng đầu</option>
                <option value="rating-desc" ${this.filters.sortBy === 'rating-desc' ? 'selected' : ''}>Đánh giá cao nhất</option>
              </select>
            </div>

          </div>

          <!-- Active Filter Badges -->
          ${this.hasActiveFilters() ? `
            <div class="flex flex-wrap items-center gap-2 bg-slate-900/40 p-3 rounded-xl border border-slate-850">
              <span class="text-[10px] text-slate-500 uppercase font-black tracking-widest mr-1">Bộ lọc đang bật:</span>
              ${this.filters.category !== 'All' ? `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-cyan-950 text-cyan-400 border border-cyan-500/30 text-[10px] font-bold">Danh mục: ${this.filters.category} <i class="fa-solid fa-xmark cursor-pointer" onclick="app.updateFilters('category', 'All')"></i></span>` : ''}
              ${this.filters.query ? `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-cyan-950 text-cyan-400 border border-cyan-500/30 text-[10px] font-bold">Từ khóa: "${this.filters.query}" <i class="fa-solid fa-xmark cursor-pointer" onclick="app.updateFilters('query', '')"></i></span>` : ''}
              ${this.filters.priceMax < 300 ? `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-cyan-950 text-cyan-400 border border-cyan-500/30 text-[10px] font-bold">Giá dưới: $${this.filters.priceMax} <i class="fa-solid fa-xmark cursor-pointer" onclick="app.updateFilters('priceMax', 300)"></i></span>` : ''}
              ${this.filters.switchType ? `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-cyan-950 text-cyan-400 border border-cyan-500/30 text-[10px] font-bold">Switch: ${this.filters.switchType} <i class="fa-solid fa-xmark cursor-pointer" onclick="app.updateFilters('switchType', '')"></i></span>` : ''}
              ${this.filters.stockStatus ? `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-cyan-950 text-cyan-400 border border-cyan-500/30 text-[10px] font-bold">Chỉ còn hàng <i class="fa-solid fa-xmark cursor-pointer" onclick="app.updateFilters('stockStatus', '')"></i></span>` : ''}
              <button onclick="app.resetFilters()" class="text-[10px] text-pink-400 hover:underline font-bold ml-auto">Xóa tất cả</button>
            </div>
          ` : ''}

          <!-- Grid Product View -->
          ${filteredProducts.length > 0 ? `
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
              ${filteredProducts.map(p => this.renderProductCard(p)).join('')}
            </div>
          ` : `
            <div class="flex flex-col items-center justify-center p-12 text-center glass-panel rounded-2xl border border-slate-800 min-h-[350px]">
              <i class="fa-solid fa-magnifying-glass-minus text-4xl text-slate-500 mb-4 animate-bounce"></i>
              <h3 class="text-md font-bold text-slate-200">Không tìm thấy sản phẩm</h3>
              <p class="text-xs text-slate-400 max-w-sm mt-2 leading-relaxed">Chúng tôi không tìm thấy sản phẩm nào khớp với bộ lọc điều kiện của bạn. Thử đặt lại hoặc nới rộng khoảng giá!</p>
              <button onclick="app.resetFilters()" class="btn-neon-cyan px-6 py-2.5 rounded-xl text-[#0f172a] text-xs font-bold mt-5 shadow-lg">Đặt Lại Bộ Lọc</button>
            </div>
          `}

        </div>

      </div>
    `;
  }

  hasActiveFilters() {
    return this.filters.category !== 'All' || 
           this.filters.query !== '' || 
           this.filters.priceMax < 300 || 
           this.filters.switchType !== '' || 
           this.filters.stockStatus !== '';
  }

  // --- PRODUCT DETAIL VIEW ---
  renderDetail() {
    const product = KEEBCRAFT_DATA.products.find(p => p.id === this.selectedProductId);
    if (!product) return `<p class="text-center py-10">Sản phẩm không tồn tại.</p>`;

    // Check discount details
    const finalPrice = product.discount > 0 ? Math.round(product.price * (1 - product.discount / 100)) : product.price;

    // Build Switch Selector details
    let switchSelectorHTML = "";
    if (product.options) {
      if (!this.selectedDetailOption) {
        this.selectedDetailOption = product.options.values[0];
      }
      switchSelectorHTML = `
        <div class="space-y-2.5">
          <label class="text-xs font-bold text-slate-300 uppercase tracking-wider">${product.options.name}:</label>
          <div class="flex flex-wrap gap-2.5">
            ${product.options.values.map(val => `
              <button onclick="app.selectDetailOption('${val}')" class="px-4 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${this.selectedDetailOption === val ? 'border-cyan-400 bg-cyan-500/10 text-cyan-400 shadow-md shadow-cyan-500/10' : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-750 hover:text-slate-200'}">
                ${val}
              </button>
            `).join('')}
          </div>
        </div>
      `;
    }

    // Similar Products (related by same category or tag)
    const similarProducts = KEEBCRAFT_DATA.products
      .filter(p => p.id !== product.id && (p.category === product.category || p.tags.some(t => product.tags.includes(t))))
      .slice(0, 4);

    return `
      <!-- Breadcrumbs -->
      <nav class="flex items-center gap-2 text-xs text-slate-500 font-semibold mb-6">
        <a href="#" onclick="app.navigate('home'); return false;" class="hover:text-cyan-400 transition-colors">Trang chủ</a>
        <i class="fa-solid fa-chevron-right text-[8px]"></i>
        <a href="#" onclick="app.navigate('shop', {category: '${product.category}'}); return false;" class="hover:text-cyan-400 transition-colors">${product.category}</a>
        <i class="fa-solid fa-chevron-right text-[8px]"></i>
        <span class="text-slate-300 select-none">${product.name}</span>
      </nav>

      <!-- Main Detail layout -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16">
        
        <!-- Left Side Product Gallery (Swiper) -->
        <div class="lg:col-span-7 space-y-4">
          
          <!-- Swiper Gallery Container -->
          <div class="swiper-container mySwiper2 rounded-2xl border border-slate-800/80 overflow-hidden relative aspect-video bg-slate-950 flex items-center justify-center">
            
            <!-- Dynamic Badges -->
            <div class="absolute top-4 left-4 z-10 flex flex-col gap-2 pointer-events-none">
              ${product.discount > 0 ? `<span class="bg-gradient-to-r from-pink-500 to-rose-500 text-white font-extrabold text-xs px-3 py-1 rounded-lg shadow-lg">-${product.discount}% OFF</span>` : ''}
              ${product.stock <= 3 && product.stock > 0 ? `<span class="bg-amber-500/20 border border-amber-500 text-amber-400 font-bold text-[10px] px-2.5 py-0.5 rounded-full backdrop-blur-md uppercase tracking-wider">Chỉ còn ${product.stock} chiếc!</span>` : ''}
              ${product.stock === 0 ? `<span class="bg-rose-500/20 border border-rose-500 text-rose-400 font-bold text-[10px] px-2.5 py-0.5 rounded-full backdrop-blur-md uppercase tracking-wider">Hết hàng</span>` : ''}
            </div>

            <div class="swiper-wrapper">
              ${product.images.map(img => `
                <div class="swiper-slide flex items-center justify-center">
                  <img src="${img}" alt="${product.name}" class="w-full h-full object-cover select-none">
                </div>
              `).join('')}
            </div>
            
            <!-- Navigation buttons -->
            <div class="swiper-button-next"></div>
            <div class="swiper-button-prev"></div>
            
            <!-- Pagination dots -->
            <div class="swiper-pagination"></div>
          </div>

          <!-- Image thumbnails slider -->
          <div class="swiper-container mySwiper thumbs-slider rounded-xl overflow-hidden pointer-events-auto h-20">
            <div class="swiper-wrapper">
              ${product.images.map(img => `
                <div class="swiper-slide cursor-pointer opacity-50 transition-opacity border border-slate-800 rounded-lg overflow-hidden select-none">
                  <img src="${img}" alt="${product.name} thumb" class="w-full h-full object-cover">
                </div>
              `).join('')}
            </div>
          </div>

        </div>

        <!-- Right Side Product Purchase Info -->
        <div class="lg:col-span-5 space-y-6">
          
          <!-- Basic Info -->
          <div class="space-y-2">
            <span class="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-[10px] font-bold text-slate-400 uppercase tracking-widest">${product.category}</span>
            <h1 class="text-3xl font-extrabold text-slate-100 font-display leading-tight">${product.name}</h1>
            
            <!-- Reviews & Units sold -->
            <div class="flex items-center gap-4 text-xs font-semibold">
              <div class="flex items-center gap-1 text-cyber-gold">
                <i class="fa-solid fa-star"></i>
                <span class="text-slate-200 text-sm font-extrabold ml-1">${product.rating}</span>
                <span class="text-slate-500 font-medium ml-1">(${product.reviewsCount} đánh giá)</span>
              </div>
              <span class="text-slate-600">|</span>
              <p class="text-slate-400">
                Đã bán: <span class="text-slate-200 font-extrabold">${product.soldCount}</span> sản phẩm
              </p>
            </div>
          </div>

          <!-- Product Price -->
          <div class="p-5 rounded-2xl bg-slate-900/40 border border-slate-800/80 flex items-center justify-between relative overflow-hidden">
            <div class="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl"></div>
            <div>
              <p class="text-xs text-slate-500 font-bold uppercase tracking-wider">Giá bán ưu đãi</p>
              <div class="flex items-baseline gap-3 mt-1">
                <span class="text-3xl font-black text-cyan-400 font-display">$${finalPrice}</span>
                ${product.discount > 0 ? `<span class="text-sm font-semibold text-slate-500 line-through">$${product.price}</span>` : ''}
              </div>
            </div>
            
            <!-- Stock Badge visual -->
            <div class="text-right">
              ${product.stock > 0 ? `
                <span class="inline-flex items-center gap-1 text-xs font-bold text-emerald-400"><span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span> Còn hàng (${product.stock} chiếc)</span>
              ` : `
                <span class="inline-flex items-center gap-1 text-xs font-bold text-rose-400"><span class="w-1.5 h-1.5 rounded-full bg-rose-400"></span> Hết hàng tạm thời</span>
              `}
            </div>
          </div>

          <!-- Description Short -->
          <p class="text-xs text-slate-400 leading-relaxed">${product.shortDescription}</p>

          <!-- Dynamic Options (Switch Type, Color, etc.) -->
          ${switchSelectorHTML}

          <!-- Quantity Selector and Action Buttons -->
          <div class="space-y-4 pt-2">
            
            <!-- Quantity control -->
            <div class="flex items-center gap-4">
              <label class="text-xs font-bold text-slate-400 uppercase tracking-wider">Số lượng mua:</label>
              <div class="flex items-center bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                <button onclick="app.updateDetailQty(-1)" class="w-10 h-10 flex items-center justify-center hover:bg-slate-800 text-slate-300 hover:text-cyan-400 transition-colors"><i class="fa-solid fa-minus text-xs"></i></button>
                <span id="detail-qty-val" class="w-12 text-center text-sm font-extrabold text-slate-100">${this.detailedProductQty}</span>
                <button onclick="app.updateDetailQty(1)" class="w-10 h-10 flex items-center justify-center hover:bg-slate-800 text-slate-300 hover:text-cyan-400 transition-colors"><i class="fa-solid fa-plus text-xs"></i></button>
              </div>
            </div>

            <!-- Cart Buttons -->
            <div class="flex gap-4">
              ${product.stock > 0 ? `
                <button onclick="app.handleAddToBag('${product.id}')" class="flex-1 btn-neon-cyan py-3.5 rounded-xl text-[#0f172a] font-bold text-sm tracking-wide shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all">
                  <i class="fa-solid fa-bag-shopping text-sm"></i>
                  <span>Thêm Vào Giỏ Hàng</span>
                </button>
              ` : `
                <button disabled class="flex-1 py-3.5 rounded-xl bg-slate-800 border border-slate-850 text-slate-600 font-bold text-sm cursor-not-allowed flex items-center justify-center gap-2">
                  <i class="fa-solid fa-ban text-sm"></i>
                  <span>Hết Hàng Tạm Thời</span>
                </button>
              `}
              <button onclick="app.handleAddToBag('${product.id}', true)" class="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 hover:border-pink-500 text-slate-400 hover:text-pink-400 flex items-center justify-center transition-all hover:scale-105 active:scale-95 shadow-md">
                <i class="fa-solid fa-heart text-sm"></i>
              </button>
            </div>

          </div>

        </div>

      </div>

      <!-- Specs & Deep Description Tab -->
      <section class="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16">
        
        <!-- Detailed text -->
        <div class="lg:col-span-7 space-y-4">
          <h3 class="text-lg font-bold text-slate-100 font-display pb-2 border-b border-slate-800 flex items-center gap-2"><i class="fa-solid fa-book-open text-cyan-400 text-sm"></i> Chi tiết sản phẩm</h3>
          <p class="text-xs text-slate-400 leading-relaxed font-normal">${product.description}</p>
        </div>

        <!-- Spec Table -->
        <div class="lg:col-span-5 space-y-4">
          <h3 class="text-lg font-bold text-slate-100 font-display pb-2 border-b border-slate-800 flex items-center gap-2"><i class="fa-solid fa-list-check text-cyan-400 text-sm"></i> Thông số kỹ thuật</h3>
          <div class="rounded-xl border border-slate-800 overflow-hidden text-xs">
            ${Object.entries(product.specs).map(([key, val], idx) => `
              <div class="flex items-center py-2.5 px-4 ${idx % 2 === 0 ? 'bg-slate-900/60' : 'bg-slate-950/20'} border-b border-slate-850/80">
                <span class="w-1/3 text-slate-400 font-semibold">${key}</span>
                <span class="w-2/3 text-slate-200 font-bold">${val}</span>
              </div>
            `).join('')}
          </div>
        </div>

      </section>

      <!-- Similar Products Recommendation -->
      ${similarProducts.length > 0 ? `
        <section class="mb-10">
          <h3 class="text-lg font-bold text-slate-100 font-display pb-2 border-b border-slate-800 mb-8 flex items-center gap-2"><i class="fa-solid fa-tags text-cyan-400 text-sm"></i> Sản phẩm tương tự</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            ${similarProducts.map(p => this.renderProductCard(p)).join('')}
          </div>
        </section>
      ` : ''}
    `;
  }

  renderProductCard(product) {
    const finalPrice = product.discount > 0 ? Math.round(product.price * (1 - product.discount / 100)) : product.price;
    const isLowStock = product.stock <= 3 && product.stock > 0;
    
    return `
      <div class="group glass-panel border border-slate-800/80 hover:border-cyan-500/40 rounded-2xl overflow-hidden flex flex-col justify-between hover:scale-[1.02] shadow-md hover:shadow-cyan-500/5 transition-all duration-300 relative">
        
        <!-- Discount ribbon badge -->
        ${product.discount > 0 ? `
          <span class="absolute top-3 left-3 z-10 bg-gradient-to-r from-pink-500 to-rose-500 text-white text-[10px] font-black px-2.5 py-1 rounded shadow-md uppercase">-${product.discount}% OFF</span>
        ` : ''}

        <!-- Product Image -->
        <a href="#" onclick="app.navigate('detail', {id: '${product.id}'}); return false;" class="aspect-video w-full overflow-hidden block relative bg-slate-950">
          <img src="${product.images[0]}" alt="${product.name}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 select-none">
          <div class="absolute inset-0 bg-slate-950 opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
          
          <!-- Bottom quick details -->
          <div class="absolute bottom-2 right-2 z-10 flex gap-1 items-center bg-slate-900/80 backdrop-blur-md px-2 py-0.5 rounded border border-slate-800 text-[10px] font-extrabold text-slate-300">
            <i class="fa-solid fa-star text-cyber-gold mr-0.5"></i> ${product.rating}
          </div>
        </a>

        <!-- Product Body content -->
        <div class="p-5 flex-1 flex flex-col justify-between space-y-4">
          
          <div class="space-y-1.5">
            <span class="text-[9px] font-extrabold uppercase tracking-widest text-slate-500">${product.category}</span>
            <a href="#" onclick="app.navigate('detail', {id: '${product.id}'}); return false;" class="block text-slate-100 hover:text-cyan-400 transition-colors font-extrabold text-sm sm:text-base leading-tight">${product.name}</a>
            <p class="text-[11px] text-slate-400 line-clamp-2 leading-relaxed font-normal">${product.shortDescription}</p>
          </div>

          <!-- Price & Purchase CTA -->
          <div class="flex items-center justify-between pt-2 border-t border-slate-850/60">
            <div>
              <div class="flex items-baseline gap-1.5">
                <span class="text-base font-black text-cyan-400">$${finalPrice}</span>
                ${product.discount > 0 ? `<span class="text-[10px] text-slate-500 line-through font-bold">$${product.price}</span>` : ''}
              </div>
              <p class="text-[9px] text-slate-500 mt-0.5 font-bold">Đã bán ${product.soldCount} chiếc</p>
            </div>

            <!-- Purchase triggers -->
            <div>
              ${product.stock > 0 ? `
                <button onclick="app.handleCardAddToBag(event, '${product.id}')" class="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 hover:bg-cyan-500 hover:border-cyan-400 text-slate-300 hover:text-[#0f172a] hover:scale-105 active:scale-95 flex items-center justify-center transition-all shadow-md">
                  <i class="fa-solid fa-plus text-xs"></i>
                </button>
              ` : `
                <button disabled class="w-9 h-9 rounded-xl bg-slate-900 border border-slate-850 text-slate-600 flex items-center justify-center cursor-not-allowed">
                  <i class="fa-solid fa-xmark text-xs"></i>
                </button>
              `}
            </div>
          </div>

          <!-- Stock alert details (Warning indicator inside cards) -->
          ${isLowStock ? `
            <div class="py-1 px-2.5 rounded bg-amber-500/5 border border-amber-500/20 text-[9px] font-bold text-amber-400 text-center uppercase tracking-wider">
              Chỉ còn ${product.stock} chiếc trong kho!
            </div>
          ` : ''}

        </div>

      </div>
    `;
  }

  // --- MEMBER PROFILE DRAWER ---
  showMemberPanel() {
    if (!this.currentUser) return;
    
    // Simulating showing user history
    const historyList = this.currentUser.history.length > 0 
      ? this.currentUser.history.map(item => `
          <div class="flex items-center justify-between p-3 rounded-lg bg-slate-900 border border-slate-850/80 text-xs">
            <div>
              <p class="font-extrabold text-slate-200">Mã Đơn: #${item.orderId}</p>
              <p class="text-[10px] text-slate-500 mt-0.5">Ngày mua: ${item.date}</p>
            </div>
            <div class="text-right">
              <p class="font-black text-cyan-400">$${item.total}</p>
              <span class="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-400 mt-0.5"><span class="w-1 h-1 rounded-full bg-emerald-400"></span> ${item.status}</span>
            </div>
          </div>
        `).join('')
      : `<div class="p-6 text-center border border-dashed border-slate-850 rounded-xl text-slate-500 text-xs"><i class="fa-solid fa-box-open text-xl mb-2 block"></i> Bạn chưa có lịch sử mua hàng nào.</div>`;

    this.viewport.innerHTML = `
      <div class="max-w-2xl mx-auto glass-panel border border-slate-800 rounded-3xl p-8 relative overflow-hidden animate-fade-in">
        <div class="absolute -top-12 -left-12 w-32 h-32 bg-cyan-500/10 rounded-full blur-3xl"></div>
        
        <div class="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-slate-800">
          <img src="${this.currentUser.avatar}" alt="avatar" class="w-20 h-20 rounded-full border-2 border-cyan-400 bg-slate-850 p-1 shadow-lg">
          <div class="text-center sm:text-left space-y-1">
            <h2 class="text-2xl font-black text-slate-100 font-display">${this.currentUser.name}</h2>
            <div class="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
              <span class="inline-block px-3 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-600 text-[10px] font-extrabold text-[#0f172a] uppercase tracking-wider">${this.currentUser.tier}</span>
              <span class="inline-block px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-[10px] font-extrabold text-cyan-400">${this.currentUser.points} điểm tích lũy</span>
            </div>
          </div>
        </div>

        <div class="space-y-6 pt-6">
          <div class="space-y-3">
            <h3 class="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2"><i class="fa-solid fa-clock-rotate-left text-cyan-400"></i> Lịch Sử Mua Hàng</h3>
            <div class="space-y-2.5">
              ${historyList}
            </div>
          </div>

          <div class="p-4 rounded-xl bg-cyan-500/5 border border-cyan-500/20 space-y-2">
            <h4 class="text-xs font-bold text-cyan-400 flex items-center gap-1.5"><i class="fa-solid fa-circle-check"></i> Quy chế giảm giá hội viên</h4>
            <p class="text-[11px] text-slate-400 leading-normal">Với tư cách là thành viên <span class="font-bold text-slate-200">${this.currentUser.tier}</span>, bạn nhận được chiết khấu trực tiếp <span class="font-bold text-cyan-400">${Math.round(this.currentUser.discountRate * 100)}%</span> trên tổng giá trị hàng hoá cho mọi giao dịch thanh toán.</p>
          </div>
          
          <div class="flex gap-4">
            <button onclick="app.navigate('home')" class="flex-1 px-5 py-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-bold text-slate-300 transition-all text-center">Quay về Trang chủ</button>
            <button onclick="app.handleLogout()" class="px-5 py-3 rounded-xl border border-rose-500/30 hover:border-rose-500/80 bg-rose-950/10 hover:bg-rose-950/30 text-xs font-bold text-rose-400 transition-all">Đăng Xuất</button>
          </div>
        </div>
      </div>
    `;
  }

  showPromoCodes() {
    this.showToast(`Mức chiết khấu ${Math.round(this.currentUser.discountRate * 100)}% đã được kích hoạt trực tiếp trong giỏ hàng!`, "success");
    this.toggleCartDrawer(true);
  }

  // --- FILTER STATE MODIFIERS ---
  updateFilters(key, value) {
    this.filters[key] = value;
    if (this.currentRoute !== 'shop') {
      this.navigate('shop');
    } else {
      // Re-render Shop area instantly
      this.viewport.innerHTML = this.renderShop();
      this.initShopSliders();
    }
  }

  resetFilters() {
    this.filters = {
      query: '',
      category: 'All',
      priceMax: 300,
      switchType: '',
      stockStatus: '',
      sortBy: 'default'
    };
    
    // Clear search values
    const searchInput = document.getElementById('header-search');
    const mobileSearch = document.getElementById('mobile-search');
    if (searchInput) searchInput.value = '';
    if (mobileSearch) mobileSearch.value = '';

    if (this.currentRoute !== 'shop') {
      this.navigate('shop');
    } else {
      this.viewport.innerHTML = this.renderShop();
      this.initShopSliders();
    }
    this.showToast("Đã đặt lại tất cả bộ lọc dữ liệu", "info");
  }

  handleSearchSubmit(e) {
    e.preventDefault();
    const isMobile = e.target.id === 'mobile-search' || e.target.querySelector('#mobile-search') !== null;
    const input = isMobile ? document.getElementById('mobile-search') : document.getElementById('header-search');
    
    if (input) {
      this.filters.query = input.value;
      this.navigate('shop');
      this.showToast(`Tìm kiếm từ khóa: "${input.value}"`, "info");
      
      // Hide mobile search dropdown if open
      document.getElementById('mobile-search-bar').classList.add('hidden');
    }
  }

  // --- SWIPER / SLIDER INITIALIZERS ---
  initHomeSliders() {
    // We don't have large complex banner carousels, but if needed we can setup Swipers here.
    console.log("Home Slider components ready.");
  }

  initShopSliders() {
    // If shop filters use sliders
  }

  initDetailSwiper() {
    // Set up thumbs swiper first
    const thumbsSwiper = new Swiper(".thumbs-slider", {
      spaceBetween: 10,
      slidesPerView: 4,
      freeMode: true,
      watchSlidesProgress: true,
    });

    // Main Swiper gallery
    new Swiper(".mySwiper2", {
      spaceBetween: 10,
      navigation: {
        nextEl: ".swiper-button-next",
        prevEl: ".swiper-button-prev",
      },
      pagination: {
        el: ".swiper-pagination",
        clickable: true,
      },
      thumbs: {
        swiper: thumbsSwiper,
      },
      grabCursor: true,
      effect: "creative",
      creativeEffect: {
        prev: {
          shadow: true,
          translate: ["-20%", 0, -1],
        },
        next: {
          translate: ["100%", 0, 0],
        },
      },
    });
    console.log("Swiper.js initialized for product detail.");
  }

  // --- SOUND TEST GAME ENGINE ---
  initSoundTestKeys() {
    const keys = document.querySelectorAll('.keyboard-key');
    keys.forEach(key => {
      // Mouse Click audio trigger
      key.addEventListener('click', () => {
        const keyChar = key.getAttribute('data-key');
        this.playSwitchSound(keyChar);
        
        // Short pressed styling
        key.classList.add('pressed');
        setTimeout(() => key.classList.remove('pressed'), 80);
      });
    });

    // Physical key listener (SPA single instance)
    if (!this.keypressBound) {
      window.addEventListener('keydown', (e) => {
        if (this.currentRoute !== 'home') return;
        
        // Prevent if in input boxes
        if (document.activeElement.tagName === 'INPUT') return;

        const char = e.key.toLowerCase();
        const visualKey = document.querySelector(`.keyboard-key[data-key="${char}"]`);
        
        if (visualKey) {
          e.preventDefault();
          this.playSwitchSound(char);
          visualKey.classList.add('pressed');
        }
      });

      window.addEventListener('keyup', (e) => {
        if (this.currentRoute !== 'home') return;
        const char = e.key.toLowerCase();
        const visualKey = document.querySelector(`.keyboard-key[data-key="${char}"]`);
        if (visualKey) visualKey.classList.remove('pressed');
      });

      this.keypressBound = true;
    }
    
    this.soundType = 'linear'; // default switch sound
  }

  changeSoundSwitch(type, button) {
    this.soundType = type;
    
    // Toggle active classes
    const buttons = document.querySelectorAll('.sound-tab-btn');
    buttons.forEach(btn => {
      btn.className = "sound-tab-btn px-4 py-2 rounded-lg bg-slate-900 text-slate-400 border border-slate-800 text-xs font-bold flex items-center gap-2 hover:border-slate-700 hover:text-slate-200 transition-all";
    });

    const activeColor = type === 'linear' ? 'bg-pink-400' : (type === 'tactile' ? 'bg-yellow-600' : 'bg-blue-500');
    button.className = `sound-tab-btn active px-4 py-2 rounded-lg bg-cyan-950/30 text-cyan-400 border border-cyan-500/40 text-xs font-bold flex items-center gap-2 transition-all`;
    
    this.showToast(`Chuyển sang giọng switch: ${type.toUpperCase()}`, "info");
  }

  playSwitchSound(keyChar) {
    const audioLinear = document.getElementById('audio-click-linear');
    const audioTactile = document.getElementById('audio-click-tactile');
    const audioClicky = document.getElementById('audio-click-clicky');

    let targetAudio;
    if (this.soundType === 'linear') targetAudio = audioLinear;
    else if (this.soundType === 'tactile') targetAudio = audioTactile;
    else targetAudio = audioClicky;

    if (targetAudio) {
      targetAudio.currentTime = 0;
      targetAudio.play().catch(err => console.log("Audio play blocked by browser settings. Try clicking inside first."));
    }
  }

  // --- PRODUCT QUANTITY TRIGGERS ---
  updateDetailQty(delta) {
    const product = KEEBCRAFT_DATA.products.find(p => p.id === this.selectedProductId);
    if (!product) return;

    const newQty = this.detailedProductQty + delta;
    if (newQty < 1) return;
    if (newQty > product.stock) {
      this.showToast(`Chỉ còn ${product.stock} chiếc sản phẩm này trong kho!`, "warning");
      return;
    }

    this.detailedProductQty = newQty;
    
    // Update live DOM
    const valSpan = document.getElementById('detail-qty-val');
    if (valSpan) valSpan.textContent = this.detailedProductQty;
  }

  selectDetailOption(val) {
    this.selectedDetailOption = val;
    // Re-render details to show updated selected option
    this.viewport.innerHTML = this.renderDetail();
    this.initDetailSwiper();
  }

  // --- CART DRAWER SYSTEM ---
  toggleCartDrawer(isOpen) {
    if (isOpen) {
      this.cartDrawer.classList.remove('hidden');
      this.cartDrawer.classList.remove('pointer-events-none');
      this.renderCart();
    } else {
      this.cartDrawer.classList.add('pointer-events-none');
      
      // Delay full hidden to allow exit animation
      setTimeout(() => {
        this.cartDrawer.classList.add('hidden');
      }, 300);
    }
  }

  updateCartBadge() {
    const totalCount = this.cart.reduce((sum, item) => sum + item.quantity, 0);
    if (totalCount > 0) {
      this.cartCountBadge.textContent = totalCount;
      this.cartCountBadge.classList.remove('scale-0');
      this.cartCountBadge.classList.add('scale-100');
    } else {
      this.cartCountBadge.classList.remove('scale-100');
      this.cartCountBadge.classList.add('scale-0');
    }
  }

  handleCardAddToBag(e, productId) {
    e.stopPropagation();
    e.preventDefault();
    const product = KEEBCRAFT_DATA.products.find(p => p.id === productId);
    if (!product) return;

    const option = product.options ? product.options.values[0] : "Standard";
    this.addToCart(productId, option, 1);
  }

  handleAddToBag(productId, isWishlist = false) {
    const product = KEEBCRAFT_DATA.products.find(p => p.id === productId);
    if (!product) return;

    if (isWishlist) {
      this.showToast(`Đã thêm ${product.name} vào danh sách mong muốn!`, "success");
      return;
    }

    const option = this.selectedDetailOption || (product.options ? product.options.values[0] : "Standard");
    this.addToCart(productId, option, this.detailedProductQty);
    this.toggleCartDrawer(true);
  }

  addToCart(productId, option, quantity) {
    const product = KEEBCRAFT_DATA.products.find(p => p.id === productId);
    if (!product) return;

    // Check existing
    const existingIndex = this.cart.findIndex(item => item.product.id === productId && item.selectedOption === option);
    
    if (existingIndex > -1) {
      const pendingQty = this.cart[existingIndex].quantity + quantity;
      if (pendingQty > product.stock) {
        this.showToast(`Không thể thêm. Tổng số lượng đặt vượt quá hàng tồn kho (${product.stock} chiếc)!`, "warning");
        this.cart[existingIndex].quantity = product.stock;
      } else {
        this.cart[existingIndex].quantity = pendingQty;
        this.showToast(`Cập nhật giỏ hàng: +${quantity} ${product.name}`, "success");
      }
    } else {
      this.cart.push({
        product,
        selectedOption: option,
        quantity: quantity
      });
      this.showToast(`Đã thêm ${product.name} (${option}) vào giỏ hàng`, "success");
    }

    this.saveCart();
    this.updateCartBadge();
    this.renderCart();
  }

  saveCart() {
    localStorage.setItem('keebcraft_cart', JSON.stringify(this.cart));
  }

  updateCartQuantity(idx, delta) {
    const item = this.cart[idx];
    if (!item) return;

    const newQty = item.quantity + delta;
    if (newQty < 1) {
      this.removeFromCart(idx);
      return;
    }

    if (newQty > item.product.stock) {
      this.showToast(`Sản phẩm này chỉ còn tối đa ${item.product.stock} chiếc!`, "warning");
      return;
    }

    item.quantity = newQty;
    this.saveCart();
    this.updateCartBadge();
    this.renderCart();
  }

  removeFromCart(idx) {
    const removedName = this.cart[idx].product.name;
    this.cart.splice(idx, 1);
    this.saveCart();
    this.updateCartBadge();
    this.renderCart();
    this.showToast(`Đã xóa ${removedName} khỏi giỏ hàng`, "info");
  }

  renderCart() {
    const container = document.getElementById('cart-items-container');
    if (!container) return;

    if (this.cart.length === 0) {
      container.innerHTML = `
        <div class="flex flex-col items-center justify-center py-16 text-center space-y-4">
          <i class="fa-solid fa-basket-shopping text-4xl text-slate-600 animate-pulse"></i>
          <div>
            <p class="text-sm font-bold text-slate-300">Giỏ hàng của bạn đang trống</p>
            <p class="text-[11px] text-slate-500 mt-1 max-w-[240px]">Hãy lướt qua cửa hàng của chúng tôi để chọn những sản phẩm bàn phím custom ưng ý nhất.</p>
          </div>
          <button onclick="app.toggleCartDrawer(false); app.navigate('shop');" class="btn-neon-cyan px-5 py-2.5 rounded-lg text-[#0f172a] text-xs font-bold transition-all shadow-md">Mua Sắm Ngay</button>
        </div>
      `;
      document.getElementById('cart-subtotal').textContent = "$0.00";
      document.getElementById('cart-discount-row').classList.add('hidden');
      document.getElementById('cart-total').textContent = "$0.00";
      
      const checkoutBtn = document.getElementById('checkout-btn');
      if (checkoutBtn) {
        checkoutBtn.disabled = true;
        checkoutBtn.className = "w-full py-3.5 rounded-xl bg-slate-800 text-slate-600 font-bold text-sm tracking-wide cursor-not-allowed flex items-center justify-center gap-2";
        checkoutBtn.innerHTML = `<span>Giỏ hàng trống</span>`;
      }
      
      const promoSection = document.getElementById('cart-promo-section');
      if (promoSection) promoSection.innerHTML = "";
      return;
    }

    // Load Cart Items list
    container.innerHTML = this.cart.map((item, idx) => {
      const finalItemPrice = item.product.discount > 0 
        ? Math.round(item.product.price * (1 - item.product.discount / 100)) 
        : item.product.price;
        
      return `
        <div class="flex items-center gap-4 py-4 border-b border-slate-900 animate-fade-in">
          <img src="${item.product.images[0]}" alt="${item.product.name}" class="w-16 h-16 rounded-xl object-cover bg-slate-950 border border-slate-850 shrink-0">
          <div class="flex-1 space-y-1">
            <h4 class="text-xs font-black text-slate-200 line-clamp-1">${item.product.name}</h4>
            <p class="text-[10px] text-slate-400 font-medium">Tùy chọn: <span class="text-cyan-400">${item.selectedOption}</span></p>
            
            <div class="flex items-center justify-between pt-1">
              <!-- Qty controls inside cart -->
              <div class="flex items-center bg-slate-900 border border-slate-850 rounded-lg scale-90 -ml-1">
                <button onclick="app.updateCartQuantity(${idx}, -1)" class="w-6 h-6 flex items-center justify-center hover:bg-slate-800 text-slate-400"><i class="fa-solid fa-minus text-[9px]"></i></button>
                <span class="w-8 text-center text-xs font-extrabold text-slate-200">${item.quantity}</span>
                <button onclick="app.updateCartQuantity(${idx}, 1)" class="w-6 h-6 flex items-center justify-center hover:bg-slate-800 text-slate-400"><i class="fa-solid fa-plus text-[9px]"></i></button>
              </div>
              <span class="text-xs font-black text-cyan-400">$${finalItemPrice * item.quantity}</span>
            </div>
          </div>
          <button onclick="app.removeFromCart(${idx})" class="text-slate-500 hover:text-rose-400 p-1.5 transition-colors"><i class="fa-solid fa-trash-can text-xs"></i></button>
        </div>
      `;
    }).join('');

    // Compute Subtotal
    const subtotal = this.cart.reduce((sum, item) => {
      const finalItemPrice = item.product.discount > 0 
        ? Math.round(item.product.price * (1 - item.product.discount / 100)) 
        : item.product.price;
      return sum + (finalItemPrice * item.quantity);
    }, 0);

    let discountAmt = 0;
    let discountLabel = "";
    
    // Apply Membership discount
    if (this.currentUser) {
      discountAmt = subtotal * this.currentUser.discountRate;
      discountLabel = `Chiết khấu (${this.currentUser.tier} -${Math.round(this.currentUser.discountRate * 100)}%)`;
    } 
    // Or Apply Promo Coupon
    else if (this.activeCoupon) {
      discountAmt = subtotal * this.activeCoupon.discount;
      discountLabel = `Mã giảm giá (${this.activeCoupon.code} -${Math.round(this.activeCoupon.discount * 100)}%)`;
    }

    const finalTotal = subtotal - discountAmt;

    document.getElementById('cart-subtotal').textContent = `$${subtotal.toFixed(2)}`;
    
    const discRow = document.getElementById('cart-discount-row');
    if (discountAmt > 0) {
      document.getElementById('cart-discount-label').textContent = discountLabel;
      document.getElementById('cart-discount-value').textContent = `-$${discountAmt.toFixed(2)}`;
      discRow.classList.remove('hidden');
    } else {
      discRow.classList.add('hidden');
    }

    document.getElementById('cart-total').textContent = `$${finalTotal.toFixed(2)}`;

    // Promo Coupons form markup inside drawer
    const promoSection = document.getElementById('cart-promo-section');
    if (promoSection) {
      if (this.currentUser) {
        promoSection.innerHTML = `
          <div class="flex items-center justify-between p-2.5 rounded bg-cyan-950/20 border border-cyan-500/30 text-[10px] font-bold text-cyan-400">
            <span><i class="fa-solid fa-crown text-cyber-gold mr-1"></i> Ưu đãi tự động ${Math.round(this.currentUser.discountRate * 100)}% thành viên đang bật</span>
          </div>
        `;
      } else {
        promoSection.innerHTML = `
          <form onsubmit="app.handleApplyCoupon(event)" class="flex gap-2">
            <input type="text" id="coupon-input" placeholder="Nhập mã giảm giá..." value="${this.activeCoupon ? this.activeCoupon.code : ''}" class="bg-slate-900 border border-slate-800 text-xs px-3 py-2 rounded focus:outline-none flex-1">
            <button type="submit" class="bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 rounded text-[11px] font-bold border border-slate-700 transition-colors">Áp dụng</button>
          </form>
          ${this.activeCoupon ? `
            <div class="flex items-center justify-between text-[9px] text-pink-400 font-bold px-1">
              <span>Đã kích hoạt mã: ${this.activeCoupon.code} (-${Math.round(this.activeCoupon.discount*100)}%)</span>
              <button onclick="app.removeCoupon()" class="text-slate-500 hover:text-rose-400 font-extrabold uppercase">Hủy</button>
            </div>
          ` : `
            <div class="text-[9px] text-slate-500 leading-normal px-1">
              Nhập mã <span class="text-slate-300 font-bold">WELCOME10</span> để nhận 10% giảm giá đơn đầu tiên!
            </div>
          `}
        `;
      }
    }

    // Checkout CTA config
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
      checkoutBtn.disabled = false;
      checkoutBtn.className = "w-full btn-neon-cyan py-3.5 rounded-xl text-[#0f172a] font-bold tracking-wide flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all";
      checkoutBtn.innerHTML = `
        <i class="fa-solid fa-credit-card"></i>
        <span>${this.currentUser ? 'Thanh Toán Ngay' : 'Đăng Ký Thành Viên & Mua Hàng'}</span>
      `;
    }
  }

  handleApplyCoupon(e) {
    e.preventDefault();
    const input = document.getElementById('coupon-input');
    if (!input) return;

    const code = input.value.trim().toUpperCase();
    const match = KEEBCRAFT_DATA.promotions.find(p => p.code === code);

    if (match) {
      this.activeCoupon = match;
      this.renderCart();
      this.showToast(`Áp dụng mã ${code} giảm giá ${match.discount * 100}% thành công!`, "success");
    } else {
      this.showToast("Mã giảm giá không hợp lệ hoặc đã hết hạn!", "warning");
    }
  }

  removeCoupon() {
    this.activeCoupon = null;
    this.renderCart();
    this.showToast("Đã hủy bỏ mã giảm giá", "info");
  }

  handleCheckout() {
    if (!this.currentUser) {
      this.toggleCartDrawer(false);
      this.openLoginModal();
      this.showToast("Vui lòng đăng nhập hoặc đăng ký thành viên để tiến hành thanh toán và tích điểm!", "warning");
      return;
    }

    // Process Purchase simulation
    this.showLoading(true);

    setTimeout(() => {
      // 1. Deduct Product stocks, count totals
      let subtotal = 0;
      this.cart.forEach(item => {
        const prod = KEEBCRAFT_DATA.products.find(p => p.id === item.product.id);
        if (prod) {
          prod.stock = Math.max(0, prod.stock - item.quantity);
          prod.soldCount += item.quantity;
          
          const finalItemPrice = prod.discount > 0 
            ? Math.round(prod.price * (1 - prod.discount / 100)) 
            : prod.price;
          subtotal += finalItemPrice * item.quantity;
        }
      });

      const totalPaid = subtotal * (1 - this.currentUser.discountRate);
      
      // 2. Add loyalty points: $1 spent = 1 point!
      const pointsEarned = Math.round(totalPaid);
      this.currentUser.points += pointsEarned;

      // 3. Save Order in user history
      const orderId = `KB-${Math.floor(1000 + Math.random() * 9000)}`;
      const today = new Date().toISOString().split('T')[0];
      this.currentUser.history.unshift({
        orderId,
        date: today,
        total: Math.round(totalPaid),
        status: "Completed"
      });

      // Update Database user state & session storage
      const userIdx = KEEBCRAFT_DATA.users.findIndex(u => u.email === this.currentUser.email);
      if (userIdx > -1) {
        KEEBCRAFT_DATA.users[userIdx] = this.currentUser;
      }
      localStorage.setItem('keebcraft_user', JSON.stringify(this.currentUser));

      // 4. Reset Cart
      this.cart = [];
      this.saveCart();
      this.updateCartBadge();
      this.toggleCartDrawer(false);
      this.showLoading(false);

      // 5. Open Success panel
      this.showReceiptNotification(orderId, pointsEarned, Math.round(totalPaid));
      this.renderNavbar();
      
      if (this.currentRoute === 'home') {
        this.navigate('home');
      } else if (this.currentRoute === 'shop') {
        this.viewport.innerHTML = this.renderShop();
      } else if (this.currentRoute === 'detail') {
        this.viewport.innerHTML = this.renderDetail();
        this.initDetailSwiper();
      }
    }, 1500);
  }

  showReceiptNotification(orderId, points, total) {
    this.viewport.innerHTML = `
      <div class="max-w-md mx-auto glass-panel border border-cyan-500/30 rounded-3xl p-8 text-center space-y-6 relative overflow-hidden animate-fade-in">
        <div class="absolute -top-12 -left-12 w-28 h-28 bg-emerald-500/10 rounded-full blur-2xl"></div>
        
        <div class="w-16 h-16 rounded-full bg-emerald-950/20 border border-emerald-400 flex items-center justify-center text-3xl mx-auto shadow-lg text-emerald-400">
          <i class="fa-solid fa-circle-check"></i>
        </div>

        <div class="space-y-2">
          <h2 class="text-xl font-black text-slate-100 font-display">Thanh Toán Thành Công!</h2>
          <p class="text-xs text-slate-400">Cảm ơn bạn đã tin tưởng lựa chọn KeebCraft.</p>
        </div>

        <!-- Receipt Box -->
        <div class="p-5 rounded-2xl bg-slate-900/60 border border-slate-850 text-left space-y-3 text-xs">
          <div class="flex justify-between border-b border-slate-800 pb-2">
            <span class="text-slate-500 font-bold">Mã Đơn Hàng</span>
            <span class="text-slate-200 font-black">#${orderId}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-500 font-bold">Hình thức</span>
            <span class="text-slate-200 font-bold">Tài khoản thành viên</span>
          </div>
          <div class="flex justify-between border-b border-slate-800 pb-2">
            <span class="text-slate-500 font-bold">Tích luỹ hội viên</span>
            <span class="text-emerald-400 font-extrabold">+${points} Điểm P</span>
          </div>
          <div class="flex justify-between pt-1">
            <span class="text-slate-400 font-bold text-sm">Tổng cộng thanh toán</span>
            <span class="text-cyan-400 font-black text-sm">$${total}</span>
          </div>
        </div>

        <div class="flex flex-col gap-2 pt-2">
          <button onclick="app.showMemberPanel()" class="w-full btn-neon-cyan py-3 rounded-xl text-[#0f172a] font-bold text-xs">Kiểm tra Lịch sử mua hàng</button>
          <button onclick="app.navigate('home')" class="w-full py-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-bold text-slate-400 transition-colors">Quay về Trang chủ</button>
        </div>
      </div>
    `;
  }

  // --- USER AUTHENTICATION MODALS ---
  openLoginModal() {
    this.loginModal.classList.remove('hidden');
    this.switchAuthTab('login');
  }

  closeLoginModal() {
    this.loginModal.classList.add('hidden');
  }

  switchAuthTab(tab) {
    const loginForm = document.getElementById('login-form');
    const regForm = document.getElementById('register-form');
    const tabLogin = document.getElementById('tab-login-btn');
    const tabReg = document.getElementById('tab-register-btn');
    const title = document.getElementById('modal-title');

    if (tab === 'login') {
      loginForm.classList.remove('hidden');
      regForm.classList.add('hidden');
      tabLogin.className = "flex-1 py-3 text-sm font-semibold text-cyan-400 border-b-2 border-cyan-400 transition-colors";
      tabReg.className = "flex-1 py-3 text-sm font-semibold text-slate-400 border-b-2 border-transparent hover:text-slate-200 transition-colors";
      title.textContent = "Đăng Nhập Thành Viên";
    } else {
      loginForm.classList.add('hidden');
      regForm.classList.remove('hidden');
      tabReg.className = "flex-1 py-3 text-sm font-semibold text-pink-400 border-b-2 border-pink-400 transition-colors";
      tabLogin.className = "flex-1 py-3 text-sm font-semibold text-slate-400 border-b-2 border-transparent hover:text-slate-200 transition-colors";
      title.textContent = "Đăng Ký Thành Viên";
    }
  }

  handleLoginSubmit(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const pass = document.getElementById('login-password').value.trim();

    const match = KEEBCRAFT_DATA.users.find(u => u.email === email && u.password === pass);

    if (match) {
      this.currentUser = match;
      localStorage.setItem('keebcraft_user', JSON.stringify(this.currentUser));
      this.closeLoginModal();
      this.renderNavbar();
      this.showToast(`Chào mừng ${match.name} quay lại! Hạng: ${match.tier}`, "success");
      
      // Reset forms
      e.target.reset();

      // Refresh view to apply member privileges
      this.navigate(this.currentRoute, { id: this.selectedProductId }, false);
    } else {
      this.showToast("Email hoặc Mật khẩu không chính xác!", "warning");
    }
  }

  handleRegisterSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const pass = document.getElementById('reg-password').value.trim();
    const confirm = document.getElementById('reg-confirm').value.trim();

    if (pass.length < 6) {
      this.showToast("Mật khẩu phải tối thiểu 6 ký tự!", "warning");
      return;
    }

    if (pass !== confirm) {
      this.showToast("Mật khẩu nhập lại không trùng khớp!", "warning");
      return;
    }

    // Check duplicate
    const duplicate = KEEBCRAFT_DATA.users.some(u => u.email === email);
    if (duplicate) {
      this.showToast("Email này đã được đăng ký trên hệ thống!", "warning");
      return;
    }

    // Create member user profile
    const newUser = {
      email,
      password: pass,
      name,
      avatar: `https://api.dicebear.com/7.x/pixel-art/svg?seed=${name.replace(/\s+/g, '')}`,
      tier: "Bronze Member", // start at bronze
      points: 50, // welcome bonus points
      discountRate: 0.03, // 3% bronze discount
      history: []
    };

    KEEBCRAFT_DATA.users.push(newUser);
    this.currentUser = newUser;
    localStorage.setItem('keebcraft_user', JSON.stringify(newUser));
    
    this.closeLoginModal();
    this.renderNavbar();
    this.showToast(`Đăng ký thành viên thành công! Tặng bạn 50 điểm chào mừng.`, "success");
    e.target.reset();

    // Re-route or refresh view
    this.navigate(this.currentRoute, { id: this.selectedProductId }, false);
  }

  handleLogout() {
    this.currentUser = null;
    localStorage.removeItem('keebcraft_user');
    this.renderNavbar();
    this.showToast("Đã đăng xuất khỏi tài khoản", "info");
    this.navigate('home');
  }

  // --- MOBILE MENUS ---
  toggleMobileSearch() {
    const bar = document.getElementById('mobile-search-bar');
    bar.classList.toggle('hidden');
    if (!bar.classList.contains('hidden')) {
      document.getElementById('mobile-search').focus();
    }
  }

  toggleMobileMenu() {
    const drawer = document.getElementById('mobile-nav-drawer');
    drawer.classList.toggle('hidden');
  }

  toggleMobileFilters() {
    const sidebar = document.getElementById('filter-sidebar');
    sidebar.classList.toggle('hidden-mobile');
  }

  // --- TOAST SYSTEMS ---
  showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    const titleEl = document.getElementById('toast-title');
    const msgEl = document.getElementById('toast-message');
    const iconEl = document.getElementById('toast-icon');

    // Colors mapping
    let iconHTML = '';
    let borderClass = '';
    let shadowGlow = '';

    if (type === 'success') {
      titleEl.textContent = 'Thành công';
      iconHTML = '<i class="fa-solid fa-circle-check text-emerald-400"></i>';
      borderClass = 'border-emerald-500/40 bg-slate-900/90';
      shadowGlow = 'rgba(16, 185, 129, 0.2)';
    } else if (type === 'warning') {
      titleEl.textContent = 'Cảnh báo';
      iconHTML = '<i class="fa-solid fa-triangle-exclamation text-amber-400"></i>';
      borderClass = 'border-amber-500/40 bg-slate-900/90';
      shadowGlow = 'rgba(245, 158, 11, 0.2)';
    } else {
      titleEl.textContent = 'Thông báo';
      iconHTML = '<i class="fa-solid fa-circle-info text-cyan-400"></i>';
      borderClass = 'border-cyan-500/40 bg-slate-900/90';
      shadowGlow = 'rgba(6, 182, 212, 0.2)';
    }

    toast.className = `toast-notification fixed bottom-6 left-6 z-50 flex items-center gap-3.5 px-5 py-3.5 rounded-xl border glass-panel shadow-2xl max-w-sm pointer-events-none show ${borderClass}`;
    toast.style.boxShadow = `0 10px 30px -5px rgba(0, 0, 0, 0.5), 0 0 20px 0 ${shadowGlow}`;
    iconEl.innerHTML = iconHTML;
    msgEl.textContent = message;

    // Slide out after 3 seconds
    if (this.toastTimeout) clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }
}

// Instantiate global app runner
window.addEventListener('DOMContentLoaded', () => {
  window.app = new KeebCraftApp();
});
